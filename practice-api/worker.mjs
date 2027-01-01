import { wtaOrderOfPlay } from './wta.mjs'

const site = 'https://tomistgg.github.io'
const encode = value => new TextEncoder().encode(value)
const sessionLifetime = 8 * 60 * 60 * 1000
const maxBody = 128 * 1024

function response(status, data = null) {
  const headers = {
    'Access-Control-Allow-Origin': site,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Cache-Control': 'no-store',
  }
  return data === null ? new Response(null, { status, headers }) : Response.json(data, { status, headers })
}

async function body(request, limit) {
  if (Number(request.headers.get('Content-Length')) > limit) return null
  try {
    const text = await request.text()
    return text.length <= limit ? JSON.parse(text) : null
  } catch {
    return null
  }
}

async function sessionKey(env) {
  return crypto.subtle.importKey('raw', encode(env.SESSION_KEY), { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign', 'verify'])
}

async function unlock(request, env) {
  const key = request.headers.get('CF-Connecting-IP') || 'local'
  if (!(await env.LOGIN_LIMIT.limit({ key })).success) return response(429)
  if (!env.PRACTICE_EDITOR_CODE || !env.SESSION_KEY) return response(503)
  const data = await body(request, 512)
  if (typeof data?.code !== 'string') return response(401)
  const digest = value => crypto.subtle.digest('SHA-256', encode(value))
  const valid = crypto.subtle.timingSafeEqual(await digest(data.code), await digest(env.PRACTICE_EDITOR_CODE))
  if (!valid) return response(401)

  const expires = Date.now() + sessionLifetime
  const signature = await crypto.subtle.sign('HMAC', await sessionKey(env), encode(String(expires)))
  return response(200, { token: expires + '.' + btoa(String.fromCharCode(...new Uint8Array(signature))), expires })
}

async function authorized(request, env) {
  const header = request.headers.get('Authorization') || ''
  const match = /^Bearer (\d{13})\.([A-Za-z0-9+/]{43}=)$/.exec(header)
  if (!env.SESSION_KEY || !match || Number(match[1]) <= Date.now()) return false
  const signature = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0))
  return crypto.subtle.verify('HMAC', await sessionKey(env), signature, encode(match[1]))
}

function validCourt(court) {
  const text = value => typeof value === 'string' && value.trim() && value.length <= 512
  if (typeof court?.name !== 'string' || court.name.length > 80) return false
  if (!court.slots || typeof court.slots !== 'object' || Array.isArray(court.slots)) return false
  let end = 7 * 60
  for (const [key, entry] of Object.entries(court.slots)) {
    const start = Number(key)
    if (String(start) !== key || start % 30 || start < end || start >= 22 * 60) return false
    end = start + 30
    if (entry?.type === 'match') {
      const { duration, teams } = entry
      if (!Number.isInteger(duration) || duration % 30 || duration < 30 || duration > 180) return false
      if (!Array.isArray(teams) || teams.length !== 2 || !teams.every(text)) return false
      end = start + duration
      if (end > 22 * 60) return false
    } else if (entry?.type === 'training') {
      const { players } = entry
      if (!Array.isArray(players) || !players.length || players.length > 4 || !players.every(text)) return false
      if (new Set(players).size !== players.length) return false
    } else if (entry?.type !== 'maintenance') return false
  }
  return true
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (origin && origin !== site) return response(403)
    const { pathname } = new URL(request.url)
    if (request.method === 'OPTIONS') return response(204)
    if (pathname === '/unlock' && request.method === 'POST') return unlock(request, env)
    const wta = /^\/wta\/([1-9]\d{0,9})\/(20\d{2})\/order-of-play$/.exec(pathname)
    if (wta) {
      if (request.method !== 'GET') return response(405)
      try {
        return response(200, { days: await wtaOrderOfPlay(wta[1], wta[2]) })
      } catch {
        return response(502)
      }
    }
    if (!/^\/practice\/[a-z0-9-]{1,80}\/\d{4}-\d\d-\d\d$/.test(pathname)) return response(404)
    if (request.method === 'PUT') {
      if (!await authorized(request, env)) return response(401)
    } else if (request.method !== 'GET') return response(405)
    return env.PRACTICE.getByName(pathname).fetch(request)
  },
}

// Each tournament day has one writer and its own read-only audience.
export class PracticeSchedule {
  constructor(ctx) {
    this.ctx = ctx
  }

  current() {
    return this.ctx.storage.kv.get('schedule') || { revision: 0, courts: [{ name: '', slots: {} }] }
  }

  async fetch(request) {
    if (request.method === 'GET') {
      if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return response(200, this.current())
      const [client, server] = Object.values(new WebSocketPair())
      this.ctx.acceptWebSocket(server)
      server.send(JSON.stringify(this.current()))
      return new Response(null, { status: 101, webSocket: client })
    }

    const data = await body(request, maxBody)
    if (!Array.isArray(data?.courts) || data.courts.length > 40 || !data.courts.every(validCourt)) {
      return response(400)
    }

    // No await between the revision check and the synchronous SQLite write.
    const current = this.current()
    if (data.revision !== current.revision) return response(409, current)
    const next = { revision: current.revision + 1, courts: data.courts }
    this.ctx.storage.kv.put('schedule', next)
    const message = JSON.stringify(next)
    for (const socket of this.ctx.getWebSockets()) {
      if (socket.readyState === WebSocket.OPEN) socket.send(message)
    }
    return response(200, next)
  }
}
