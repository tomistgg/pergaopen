const asList = value => Array.isArray(value) ? value : value ? [value] : []
const rounds = { 1: 'FR', 2: 'SF', 3: 'QF', 4: 'R16', 5: 'R32', 6: 'R64', 7: 'R128',
  11: 'QR1', 12: 'QR2', 13: 'QR3' }

function matchTiming(match) {
  const text = match.NotBefore || ''
  const time = match.NotBeforeISOTime?.match(/^\d{2}:\d{2}/)?.[0] || ''
  const rest = /after rest/i.test(text)
  const before = /not before/i.test(text)
  if (rest) return { timing: before ? 'after_before' : 'after', time }
  if (before) return { timing: 'before', time }
  return { timing: time ? '' : 'followed', time }
}

function projectMatch(match) {
  const event = { RS: 'WSQ', LS: 'WS', LD: 'WD' }[match.MatchId?.slice(0, 2)]
  if (!event) return null
  const teams = [1, 2].map(side => asList(match.Players)
    .filter(team => Number(team.plyrTeam) === side)
    .flatMap(team => asList(team.Player).map(player => ({
      name: [player.FirstName, player.SurName].filter(Boolean).join(' ') || 'TBA',
      country: player.Country, tag: team.EntryType || team.Seed || '',
    }))))
  return { event, round: rounds[match.RoundId] || '', teams, ...matchTiming(match) }
}

export function wtaDays(payload, id, year) {
  if (String(payload.tournament?.tournamentGroup?.id) !== id || String(payload.tournament?.year) !== year ||
    !Array.isArray(payload.orderOfPlay)) throw new Error('Invalid WTA edition')
  const days = new Map()
  for (const data of payload.orderOfPlay) {
    const sheet = typeof data === 'string' ? JSON.parse(data) : data
    const schedule = sheet.OOP?.Schedule
    if (String(schedule?.WtaEventCode) !== id) throw new Error('Invalid WTA sheet')
    for (const day of asList(schedule.Day)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day.ISODate)) continue
      const courts = asList(day.Court).map(court => ({
        name: court.CourtName || 'TBA',
        matches: asList(court.Matches?.Match).map(projectMatch).filter(Boolean),
      })).filter(court => court.matches.length)
      if (courts.length) days.set(day.ISODate, { date: day.ISODate, courts })
    }
  }
  return [...days.values()]
}

// The WTA endpoint accepts server requests but rejects browser cross-origin requests.
export async function wtaOrderOfPlay(id, year) {
  const url = 'https://api.wtatennis.com/tennis/tournaments/' + id + '/' + year + '/oop'
  const result = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
    cf: { cacheEverything: true, cacheTtl: 60 },
  })
  if (!result.ok) throw new Error('WTA order of play unavailable')
  return wtaDays(await result.json(), id, year)
}
