import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { wtaDays } from '../practice-api/wta.mjs'

const source = readFileSync(new URL('../tournaments.js', import.meta.url), 'utf8')
const context = { AbortSignal, savedTournaments: { itf: [], wta: [], feeds: {}, names: {} } }
const { tournamentCalendar, tournamentDates, tournamentData, loadTournament, loadCalendar } = runInNewContext(
  source + '\n;({ tournamentCalendar, tournamentDates, tournamentData, loadTournament, loadCalendar })', context,
)

const itf = {
  key: 'itf:w-itf-ind-2026-020', country: 'IND', level: 'W35', name: 'W35 Pune',
  startDate: '2026-12-28', endDate: '2027-01-03',
  tournamentLink: '/en/tournament/w35-pune/ind/2026/w-itf-ind-2026-020/',
}
const wta = {
  tournamentGroup: { id: 800 }, year: 2027, country: 'AUS', level: 'WTA 500',
  city: 'BRISBANE', startDate: '2027-01-03', endDate: '2027-01-10',
}

test('a failed live calendar falls back independently of the other tour', async () => {
  context.savedTournaments.itf = [itf]
  context.savedTournaments.wta = [wta]
  context.fetch = async url => {
    if (url.endsWith('itf-calendar')) throw new Error('ITF unavailable')
    return Response.json({ snapshot: { items: [{ ...wta, city: 'LIVE CITY' }] } })
  }
  const events = await loadCalendar('2027-01-03')
  assert.deepEqual(Array.from(events, event => event.city), ['Pune', 'Live City'])
  context.location = { protocol: 'file:' }
  context.fetch = () => assert.fail('A local file must use its saved calendar')
  const local = await loadCalendar('2027-01-03')
  assert.deepEqual(Array.from(local, event => event.city), ['Pune', 'Brisbane'])
  delete context.location
})

test('Sunday includes both editions across the year boundary and the next qualifying window', () => {
  const events = tournamentCalendar([itf, { ...itf, cancelled: true }], [wta, {
    ...wta, tournamentGroup: { id: 1050 }, startDate: '2027-01-11', endDate: '2027-01-17',
  }], '2027-01-03')
  assert.deepEqual(Array.from(events, event => event.key), ['w-itf-ind-2026-020', 'wta-800-2027'])
  assert.equal(events[0].year, 2026)
  assert.equal(events[1].week, 1)
  assert.equal(tournamentDates(events[0], [])[0].toISOString().slice(0, 10), '2026-12-27')
  assert.equal(tournamentDates(events[1], [{ date: '2027-01-01' }])[0].toISOString().slice(0, 10), '2027-01-01')
})

test('WTA qualifying sheets accept singleton courts and reject a different edition', () => {
  const schedule = { WtaEventCode: 800, Day: { ISODate: '2027-01-01', Court: {
    CourtName: 'Centre Court', Matches: { Match: {
      MatchId: 'RS001', RoundId: 11, NotBefore: 'Not before 10:30 AM', NotBeforeISOTime: '10:30+1000',
      Players: [{ plyrTeam: 1, Player: { FirstName: 'Alice', SurName: 'A', Country: 'AUS' } },
        { plyrTeam: 2, Player: { FirstName: 'Beth', SurName: 'B', Country: 'GBR' } }],
    } },
  } } }
  const payload = { tournament: wta, orderOfPlay: [JSON.stringify({ OOP: { Schedule: schedule } })] }
  const days = wtaDays(payload, '800', '2027')
  const data = tournamentData(tournamentCalendar([], [wta], '2027-01-01')[0], { days })
  assert.equal(data.matches[0].event, 'WSQ')
  assert.equal(data.matches[0].round, 'QR1')
  assert.equal(data.matches[0].time, '10:30')
  assert.equal(data.matches[0].teams[1][0].flag, 'gb')
  assert.throws(() => wtaDays(payload, '800', '2026'))
})

test('ITF scores follow the winner even when the schedule reverses the order of the players', () => {
  const event = tournamentCalendar([itf], [], '2027-01-01')[0]
  const MDS = {
    draw: { draw_size: 4, num_rounds: 2, byes: [4], players: [
      { pos: 1, name: 'One, Alice', country: 'AUS', itf_id: '1' },
      { pos: 2, name: 'Two, Beth', country: 'GBR', itf_id: '2' },
      { pos: 3, name: 'Three, Carol', country: 'FRA', itf_id: '3' },
    ] },
    matches: [{ round: 1, slot: 0, winner: '1', loser: '2', score: '76(4) 36 10-7' }],
  }
  const days = [{ date: '2026-12-29', courts: [{ name: 'Court 1', matches: [
    { event: 'WS', round: 'SF', timing: '', teams: [[{ name: 'Beth Two' }], [{ name: 'Alice One' }]] },
    { event: 'MS', round: 'SF' },
  ] }] }]
  const data = tournamentData(event, { days, MDS })
  assert.equal(data.days[0].courts[0].matches.length, 1)
  assert.equal(data.matches[0].result.winner, 1)
  assert.equal(JSON.stringify(data.matches[0].result.sets), '[[7,6,4],[3,6],[10,7]]')
  assert.equal(data.draws.FR.S[0][0][0].name, 'Alice One')
  assert.equal(data.draws.FR.S[0][1][0].name, 'Carol Three')
})

test('a partial refresh keeps the previous draw and older published sheets for that edition', async () => {
  const event = tournamentCalendar([itf], [], '2027-01-01')[0]
  const sheet = date => ({ date, courts: [{ name: 'Court 1', matches: [
    { event: 'WS', round: 'SF', timing: '', teams: [[{ name: 'Alice One' }], [{ name: 'Beth Two' }]] },
  ] }] })
  const previous = { days: [sheet('2026-12-29')], MDS: { draw: { draw_size: 4, num_rounds: 2, players: [
    { pos: 1, name: 'One, Alice', country: 'AUS', itf_id: '1' },
    { pos: 2, name: 'Two, Beth', country: 'GBR', itf_id: '2' },
  ] } } }
  const paths = []
  context.fetch = async url => {
    paths.push(new URL(url).pathname)
    if (url.includes('/order-of-play/')) return Response.json({ snapshot: { days: [sheet('2026-12-30')] } })
    if (url.endsWith('MDS')) return new Response(null, { status: 503 })
    return Response.json({ snapshot: null })
  }
  const data = await loadTournament(event, previous)
  assert.equal(data.failed, 1)
  assert.equal(data.days.length, 2)
  assert.equal(data.draws.SF.S[0][0][0].name, 'Alice One')
  assert.equal(paths.length, 3)
  assert(paths.every(path => path.includes(event.key)))
})
