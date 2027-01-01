// The WTARG public feeds expose the WTA and ITF calendars and tournament snapshots.
const tennisApi = 'https://tennis-wta-api.schiter-tomas.workers.dev'
const bundledData = globalThis.savedTournaments || { itf: [], wta: [], feeds: {}, names: {} }
const wtaNames = new Map(Object.entries(bundledData.names))
const countryFlags = {
  AFG: 'af', ALB: 'al', ALG: 'dz', AND: 'ad', ANG: 'ao', ARG: 'ar', ARM: 'am', ASA: 'as',
  AUS: 'au', AUT: 'at', AZE: 'az', BAH: 'bs', BAR: 'bb', BDI: 'bi', BEL: 'be', BEN: 'bj',
  BIH: 'ba', BLR: 'by', BOL: 'bo', BOT: 'bw', BRA: 'br', BUL: 'bg', CAL: 'nc', CAM: 'kh',
  CAN: 'ca', CHE: 'ch', CHI: 'cl', CHL: 'cl', CHN: 'cn', CIV: 'ci', CMR: 'cm', COD: 'cd',
  COL: 'co', CRC: 'cr', CRO: 'hr', CUB: 'cu', CUW: 'cw', CYP: 'cy', CZE: 'cz', CZS: 'cz',
  DEN: 'dk', DOM: 'do', DZA: 'dz', ECU: 'ec', EGY: 'eg', ERI: 'er', ESA: 'sv', ESP: 'es',
  EST: 'ee', FIJ: 'fj', FIN: 'fi', FRA: 'fr', FRG: 'de', GAB: 'ga', GBR: 'gb', GEO: 'ge',
  GER: 'de', GHA: 'gh', GLP: 'gp', GRB: 'gb', GRE: 'gr', GRC: 'gr', GUA: 'gt', GUF: 'gf',
  HAI: 'ht', HKG: 'hk', HON: 'hn', HRV: 'hr', HUN: 'hu', INA: 'id', IND: 'in', IRI: 'ir',
  IRL: 'ie', IRN: 'ir', ISR: 'il', ITA: 'it', JAM: 'jm', JOR: 'jo', JPN: 'jp', KAZ: 'kz',
  KEN: 'ke', KGZ: 'kg', KHM: 'kh', KOR: 'kr', KOS: 'xk', KSA: 'sa', LAO: 'la', LAT: 'lv',
  LIE: 'li', LTU: 'lt', LUX: 'lu', MAD: 'mg', MAR: 'ma', MAS: 'my', MDA: 'md', MEX: 'mx',
  MGL: 'mn', MKD: 'mk', MLI: 'ml', MLT: 'mt', MNE: 'me', MON: 'mc', MRI: 'mu', MTQ: 'mq',
  MOZ: 'mz', NAM: 'na', NCA: 'ni', NCD: 'nc', NED: 'nl', NEP: 'np', NET: 'nl', NGA: 'ng',
  NGR: 'ng', NOR: 'no', NZL: 'nz', OMA: 'om', OMN: 'om', PAK: 'pk', PAN: 'pa', PAR: 'py',
  PER: 'pe', PHI: 'ph', PLE: 'ps', PNG: 'pg', POL: 'pl', POR: 'pt', PRT: 'pt', PRY: 'py',
  PUR: 'pr', PYF: 'pf', QAT: 'qa', ROC: 'ru', ROM: 'ro', ROU: 'ro', RSA: 'za', RUS: 'ru',
  SAF: 'za', SAM: 'ws', SEN: 'sn', SGP: 'sg', SIN: 'sg', SLO: 'si', SMR: 'sm', SRB: 'rs',
  SRI: 'lk', SUI: 'ch', SVK: 'sk', SWE: 'se', SYR: 'sy', TCH: 'cz', THA: 'th', TKM: 'tm',
  TOG: 'tg', TPE: 'tw', TRI: 'tt', TTO: 'tt', TUN: 'tn', TUR: 'tr', UAE: 'ae', UKR: 'ua',
  URU: 'uy', USA: 'us', UZB: 'uz', VEN: 've', VIE: 'vn', XKX: 'xk', ZAM: 'zm', ZIM: 'zw',
}

const iso = date => date.toISOString().slice(0, 10)
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function addDays(date, count) {
  const day = new Date(date)
  day.setUTCDate(day.getUTCDate() + count)
  return iso(day)
}

function mondayOf(date) {
  return addDays(date, -(new Date(date).getUTCDay() + 6) % 7)
}

function tournamentCalendar(itf, wta, date) {
  const monday = mondayOf(date)
  const next = addDays(monday, 7)
  const end = addDays(monday, 13)
  const events = new Map()
  for (const item of [...itf, ...wta]) {
    const { startDate: start, endDate: finish, country, level } = item
    if (item.cancelled || !datePattern.test(start) || !datePattern.test(finish) || start > end || finish < monday) continue
    const flag = countryFlags[country] || ''
    const week = start >= next || (start === addDays(next, -1) && finish >= next) ? 1 : 0
    const common = { start, end: finish, flag, grades: level, week }
    if (item.tournamentGroup) {
      const id = item.tournamentGroup.id
      const year = item.year
      if (!Number.isInteger(id) || id < 1 || !Number.isInteger(year) || !item.city) continue
      const key = 'wta-' + id + '-' + year
      const city = id === 2084 ? 'United Cup' : item.city.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
      const pdf = 'https://wtafiles.wtatennis.com/pdf/draws/' + year + '/' + id + '/'
      events.set(key, { ...common, key, city, year, id, source: pdf + 'OP.pdf', drawSource: pdf + 'MDS.pdf' })
    } else {
      const key = item.key?.replace(/^itf:/, '')
      if (!/^w-itf-[a-z]{3}-\d{4}-\d{1,6}$/.test(key) || !item.name) continue
      const path = item.tournamentLink
      if (!/^\/en\/tournament\/[\w-]+\/[a-z]{3}\/\d{4}\/[\w-]+\/$/.test(path) || !path.endsWith('/' + key + '/')) continue
      const city = item.name.replace(/^W\d+\s+/, '')
      const base = 'https://www.world.tennis' + path
      events.set(key, { ...common, key, city, year: Number(key.split('-')[3]),
        source: base + 'order-of-play/', drawSource: base + 'draws-and-results/' })
    }
  }
  const priority = event => Number(event.grades?.match(/\d+/)?.[0] || 0)
  return [...events.values()].sort((a, b) => a.week - b.week || priority(b) - priority(a) ||
    a.city.localeCompare(b.city, 'en') || a.start.localeCompare(b.start))
}

// A Monday start can have qualifying on the preceding Sunday, or earlier on a published sheet.
function tournamentDates(event, days) {
  const start = new Date(event.start).getUTCDay() === 1 ? addDays(event.start, -1) : event.start
  const first = days[0]?.date < start ? days[0].date : start
  const last = days.at(-1)?.date > event.end ? days.at(-1).date : event.end
  const dates = []
  for (let date = first; date <= last; date = addDays(date, 1)) dates.push(new Date(date))
  return dates
}

async function readTennisFeed(path) {
  const response = await fetch(tennisApi + path, { cache: 'no-store', signal: AbortSignal.timeout(12000) })
  if (!response.ok) throw new Error('Tournament feed HTTP ' + response.status)
  const { snapshot } = await response.json()
  return snapshot
}

function localPreview() {
  return globalThis.location?.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(globalThis.location?.hostname)
}

async function loadCalendar(date) {
  const { itf, wta } = bundledData
  if (localPreview()) return tournamentCalendar(itf, wta, date)
  const [liveItf, liveWta] = await Promise.allSettled([
    readTennisFeed('/wtarg/v1/itf-calendar'), readTennisFeed('/data/wta-calendar'),
  ])
  const itfItems = liveItf.value?.items
  const wtaItems = liveWta.value?.items
  return tournamentCalendar(itfItems?.length ? itfItems : itf, wtaItems?.length ? wtaItems : wta, date)
}

function scheduleDays(event, sheets) {
  const timing = { '': 'start', before: 'before', followed: 'next', after: 'restTba', after_before: 'rest',
    after_tba: 'restTba', tba: 'start' }
  return sheets.filter(sheet => datePattern.test(sheet.date) && sheet.date >= addDays(event.start, -3) &&
    sheet.date <= event.end).map(sheet => ({
    ...sheet,
    courts: sheet.courts.map(court => ({
      name: { 'Centre Court': 'Center Court', 'Court to be announced': 'TBA' }[court.name] || court.name,
      matches: court.matches.filter(match => ['WS', 'WD', 'WSQ'].includes(match.event) && match.teams?.length === 2)
        .map(match => ({
          ...match,
          round: match.round.replace(/^R(?=\d)/, '').replace(/^F$/, 'FR'),
          timing: timing[match.timing] || 'next',
          teams: match.teams.map(team => team.length ? team.map(p => ({
            ...p, flag: p.flag || countryFlags[p.country], name: p.name || 'TBA',
          })) : [{ name: 'TBA' }]),
        })),
    })).filter(court => court.matches.length),
  })).filter(sheet => sheet.courts.length).sort((a, b) => a.date.localeCompare(b.date))
}

function readScore(score) {
  const sets = []
  let status = ''
  for (const token of score.trim().split(/\s+/)) {
    const set = /^(\d{1,2})-(\d{1,2})$/.exec(token) || /^(\d)(\d)(?:\((\d+)\))?$/.exec(token)
    if (set) sets.push(set.slice(1).filter(value => value != null).map(Number))
    else if (/^(RET|DEF|WO|W\/O)$/i.test(token)) status = token.toUpperCase()
  }
  return { sets, status }
}

function nameKey(name) {
  return name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function drawPlayer(raw, roster) {
  const [family, given] = raw.name.split(', ')
  const name = given ? given + ' ' + family : raw.name
  const flag = countryFlags[raw.country]
  const key = nameKey(name)
  const known = roster.find(p => nameKey(p.name) === key || nameKey(p.name) === nameKey(raw.name))
  const candidates = roster.filter(p => p.flag === flag && nameKey(p.name).endsWith(nameKey(family)) &&
    (!given || nameKey(p.name).startsWith(nameKey(given)[0])))
  const displayName = wtaNames.get(String(raw.wta_id)) || known?.name ||
    (given?.length > 2 ? name : candidates[0]?.name) || name
  return { name: displayName, family, flag, id: raw.itf_id || raw.wta_id || raw.id, tag: raw.seed || raw.entry }
}

function alignRoster(roster, entries) {
  const players = entries.flatMap(entry => entry.team)
  for (const player of roster) {
    const key = nameKey(player.name)
    if (players.some(p => nameKey(p.name) === key)) continue
    const candidates = players.filter(p => p.flag === player.flag && (
      nameKey(p.family + ' ' + p.name.slice(0, -p.family.length)) === key ||
      key.endsWith(nameKey(p.family)) && key[0] === nameKey(p.name)[0]
    ))
    if (candidates.length === 1) player.name = candidates[0].name
  }
}

function drawStage(type, size, index) {
  if (type === 'QS') return 'QR' + (index + 1)
  const remaining = size / (2 ** index)
  return { 8: 'QF', 4: 'SF', 2: 'FR' }[remaining] || 'R' + remaining
}

function teamKey(team) {
  return team.map(p => nameKey(p.name)).sort().join('/')
}

function drawMatchKey(match) {
  const names = match.teams.map(teamKey).sort()
  return [match.event, match.round, ...names].join(':')
}

// Keep published court order separate from the bracket's positional order.
function projectDraw(type, snapshot, scheduled, draws, matches) {
  const { draw } = snapshot
  const mode = { MDS: 'S', MDD: 'D', QS: 'Q' }[type]
  const event = 'W' + (mode === 'Q' ? 'SQ' : mode)
  const roster = scheduled.filter(match => match.event === event).flatMap(match => match.teams.flat())
  const { draw_size: size, num_rounds: count } = draw
  if (!Number.isInteger(size) || size < 2 || size > 256 || !Number.isInteger(count) || count > 8) return
  const results = new Map()
  for (const item of snapshot.matches || []) results.set(item.round + ':' + item.slot, item)
  for (const item of draw.matches || []) results.set(item.round + ':' + item.match_num, item)
  const entries = Array.from({ length: size }, (_, i) => {
    const pos = i + 1
    const placeholder = draw.byes?.includes(pos) ? 'BYE' : draw.qualifiers?.includes(pos) ? 'Q' : 'TBD'
    return { pos, team: [{ name: placeholder, family: placeholder }] }
  })
  for (const player of draw.players) {
    if (!entries[player.pos - 1]) continue
    const team = (player.members || [player]).map(p => drawPlayer(p, roster))
    team[0].tag = player.seed || player.entry
    entries[player.pos - 1].team = team
  }
  alignRoster(roster, entries)
  const byPair = new Map(scheduled.map(match => [drawMatchKey(match), match]))
  let slots = entries
  for (let index = 0; index < count; index++) {
    const stage = drawStage(type, size, index)
    const round = stage.replace(/^R(?=\d)/, '')
    const pairs = []
    const advancing = []
    for (let slot = 0; slot < slots.length / 2; slot++) {
      const sides = slots.slice(2 * slot, 2 * slot + 2)
      const teams = sides.map(side => side.team)
      pairs.push(teams)
      const game = { event, round, teams, key: type + '/' + stage + '/' + slot }
      const result = results.get((index + 1) + ':' + slot)
      const winner = result && sides.findIndex(side =>
        result.winner_pos ? side.pos === result.winner_pos : side.team[0].id === result.winner)
      const bye = teams.findIndex(team => team[0].name === 'BYE')
      if (winner >= 0) {
        const { sets, status } = readScore(result.score)
        if (sets.length || status) {
          game.result = { winner, sets }
          game.status = status
        }
      }
      const known = teams.every(team => !['BYE', 'Q', 'TBD'].includes(team[0].name))
      if (known) {
        const key = drawMatchKey(game)
        const existing = byPair.get(key)
        if (existing) {
          existing.key = game.key
          if (game.result) {
            const side = teamKey(teams[0]) === teamKey(existing.teams[0]) ? winner : 1 - winner
            existing.result = { winner: side, sets: game.result.sets }
            existing.status = game.status
          }
        } else matches.push(game)
      }
      const next = winner >= 0 ? sides[winner] : bye >= 0 ? sides[1 - bye] : null
      advancing.push(next || { team: [{ name: 'TBD', family: 'TBD' }] })
    }
    if (pairs.some(pair => pair.some(team => team[0].name !== 'TBD'))) {
      draws[stage] ??= {}
      draws[stage][mode] = pairs
    }
    slots = advancing
  }
}

function tournamentData(event, feeds) {
  const days = scheduleDays(event, feeds.days || [])
  const scheduled = days.flatMap(day => day.courts.flatMap(court => court.matches))
  const matches = [...scheduled]
  const draws = {}
  for (const type of ['QS', 'MDS', 'MDD']) {
    const snapshot = feeds[type]
    if (snapshot?.draw?.players?.length) projectDraw(type, snapshot, scheduled, draws, matches)
  }
  // ITF publishes doubles pairings on the daily sheets even when a bracket is unavailable.
  if (!feeds.MDD?.draw) {
    for (const match of scheduled.filter(match => match.event === 'WD')) {
      const stage = /^\d+$/.test(match.round) ? 'R' + match.round : match.round
      draws[stage] ??= {}
      draws[stage].D ??= []
      draws[stage].D.push(match.teams.map(team => team.map(p => ({ ...p, family: p.name.split(' ').at(-1) }))))
    }
  }
  const group = feeds.MDS?.draw
  if (group?.extra) {
    const players = new Map(group.players.map(player => [player.pos, drawPlayer(player, [])]))
    for (const [round, a, b, score, live] of group.extra) {
      if (!players.has(a) || !players.has(b)) continue
      const match = { event: 'WS', round, teams: [[players.get(a)], [players.get(b)]] }
      if (!live && score) {
        const { sets, status } = readScore(score)
        match.result = { winner: 0, sets }
        match.status = status
      }
      matches.push(match)
    }
  }
  return { days, draws, matches, scheduledDoubles: !feeds.MDD?.draw }
}

async function loadTournament(event, previous = {}, readSchedule = readTournamentSchedule) {
  const base = '/wtarg/v1/'
  const path = event.id ? 'wta/' + event.id + '/' + event.year : 'itf/' + event.key
  const requests = {
    days: readSchedule(event),
    MDS: readTennisFeed(base + 'draw-results/' + path + '/MDS'),
    QS: readTennisFeed(base + 'draw-results/' + path + '/QS'),
  }
  if (event.id) requests.MDD = readTennisFeed(base + 'draw-results/' + path + '/MDD')
  const responses = await Promise.allSettled(Object.values(requests))
  const feeds = { ...previous }
  Object.keys(requests).forEach((key, index) => {
    const value = responses[index].value
    if (key === 'days' && value?.length) {
      const byDate = new Map([...(previous.days || []), ...value].map(day => [day.date, day]))
      feeds.days = [...byDate.values()]
    } else if (value?.draw?.players?.length) feeds[key] = value
  })
  // WTA brackets often contain only initials. Use the singles ranking's player IDs to expand them.
  const singles = [...(feeds.MDS?.draw?.players || []), ...(feeds.QS?.draw?.players || [])]
  if (event.id && singles.some(p => p.wta_id && !wtaNames.has(String(p.wta_id)))) {
    const rankings = await readTennisFeed('/data/rankings').catch(() => null)
    for (const player of rankings?.rows || []) wtaNames.set(String(player.id), player.name)
  }
  const failed = responses.filter(result => result.status === 'rejected').length
  return { feeds, failed, ...tournamentData(event, feeds) }
}

async function readTournamentSchedule(event) {
  if (!event.id) return (await readTennisFeed('/wtarg/v1/order-of-play/' + event.key))?.days
  // The WTA publishes qualifying sheets before some main draw editions open.
  const path = '/wta/' + event.id + '/' + event.year + '/order-of-play'
  const response = await fetch(practiceApi + path, { cache: 'no-store', signal: AbortSignal.timeout(10000) }).catch(() => null)
  if (response?.ok) {
    const data = await response.json()
    if (data.days?.length) return data.days
  }
  const catalogue = await readTennisFeed('/wtarg/v1/order-of-play')
  const key = Object.keys(catalogue || {}).find(k =>
    k.startsWith('https://www.wtatennis.com/tournaments/' + event.id + '/') && k.endsWith('/' + event.year + '/player-list'))
  return catalogue?.[key]?.days
}

if (typeof module !== 'undefined') module.exports = { readTennisFeed, tournamentCalendar, loadTournament, wtaNames, today }
