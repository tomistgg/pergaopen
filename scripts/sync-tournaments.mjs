import { readFile, writeFile } from 'node:fs/promises'
import { wtaOrderOfPlay } from '../practice-api/wta.mjs'
import tournaments from '../tournaments.js'

const { readTennisFeed, tournamentCalendar, loadTournament, wtaNames, today } = tournaments
const file = 'assets/tournament-data.js'
const prefix = 'globalThis.savedTournaments = '
const published = 'https://tomistgg.github.io/pergaopen/' + file
const encode = data => prefix + JSON.stringify(data) + '\n'

async function savedData() {
  let text = await readFile(file, 'utf8').catch(() => '')
  if (process.env.GITHUB_ACTIONS) {
    const response = await fetch(published, { cache: 'no-cache', signal: AbortSignal.timeout(12000) }).catch(() => null)
    if (response?.ok) text = await response.text()
  }
  return text.startsWith(prefix) ? JSON.parse(text.slice(prefix.length)) : { itf: [], wta: [], feeds: {}, names: {} }
}

async function calendar(path, previous, fields) {
  const data = await readTennisFeed(path).catch(() => null)
  if (!data?.items?.length) return previous
  return data.items.filter(item => !item.cancelled).map(item => {
    const event = { startDate: item.startDate, endDate: item.endDate, country: item.country, level: item.level }
    for (const field of fields) event[field] = item[field]
    return event
  })
}

async function schedule(event) {
  if (event.id) return wtaOrderOfPlay(String(event.id), String(event.year))
  return (await readTennisFeed('/wtarg/v1/order-of-play/' + event.key))?.days
}

export async function syncTournaments(force = false) {
  const previous = await savedData()
  const [itf, wta] = await Promise.all([
    calendar('/wtarg/v1/itf-calendar', previous.itf, ['key', 'name', 'tournamentLink']),
    calendar('/data/wta-calendar', previous.wta, ['tournamentGroup', 'year', 'city']),
  ])
  // Refresh the saved sheets once a day. Live updates still read the selected edition directly.
  if (!force && previous.date === today && JSON.stringify([itf, wta]) === JSON.stringify([previous.itf, previous.wta])) {
    return { changed: false, text: encode(previous) }
  }
  const events = tournamentCalendar(itf, wta, today)
  const feeds = {}
  const names = {}
  for (const [id, name] of Object.entries(previous.names)) wtaNames.set(id, name)
  for (const event of events) {
    if (event.start > today && !previous.feeds[event.key] && Date.parse(event.start) - Date.parse(today) > 3 * 86400000) continue
    const saved = previous.feeds[event.key] || {}
    const data = await loadTournament(event, saved, schedule).catch(() => ({ feeds: saved }))
    if (!Object.keys(data.feeds).length) continue
    feeds[event.key] = data.feeds
    for (const type of ['MDS', 'QS']) {
      for (const player of data.feeds[type]?.draw?.players || []) {
        if (wtaNames.has(player.wta_id)) names[player.wta_id] = wtaNames.get(player.wta_id)
      }
    }
  }
  const text = encode({ date: today, itf, wta, feeds, names })
  return { changed: text !== encode(previous), text }
}

if (process.argv.includes('--write')) {
  const { text } = await syncTournaments(true)
  await writeFile(file, text)
}
