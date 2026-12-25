const copy = {
  es: {
    title: 'Orden de juego', dates: 'Día de juego', venues: 'Torneo',
    localTime: 'Horario local', official: 'Programa oficial',
    missing: 'El orden de juego de este día está pendiente. Consultá el programa oficial de la ITF.',
    court: 'Cancha', center: 'Cancha central', unassigned: 'Cancha por confirmar',
    previous: 'Cancha anterior', next: 'Cancha siguiente',
    events: {
      WS: 'Singles femenino', MS: 'Singles masculino',
      WD: 'Dobles femenino', MD: 'Dobles masculino',
      WSQ: 'Qualy femenina', MSQ: 'Qualy masculina',
    },
    rounds: { '32': '1ª ronda', '16': 'Octavos', QF: 'Cuartos', SF: 'Semifinal', FR: 'Final' },
    timing: {
      start: '', before: 'No antes de', rest: 'Tras descanso, no antes de',
      next: 'A continuación', restTba: 'Tras descanso, hora por confirmar',
    },
    status: { RET: 'Retiro', WO: 'Walkover' },
  },
  en: {
    title: 'Order of play', dates: 'Day of play', venues: 'Tournament',
    localTime: 'Local time', official: 'Official schedule',
    missing: 'This day’s order of play is pending. Check the official ITF schedule.',
    court: 'Court', center: 'Centre Court', unassigned: 'Court to be confirmed',
    previous: 'Previous court', next: 'Next court',
    events: {
      WS: 'Women’s singles', MS: 'Men’s singles',
      WD: 'Women’s doubles', MD: 'Men’s doubles',
      WSQ: 'Women’s qualifying', MSQ: 'Men’s qualifying',
    },
    rounds: { '32': '1st round', '16': 'Round of 16', QF: 'Quarterfinal', SF: 'Semifinal', FR: 'Final' },
    timing: {
      start: '', before: 'Not before', rest: 'After rest, not before',
      next: 'Followed by', restTba: 'After rest, time TBA',
    },
    status: { RET: 'Retired', WO: 'Walkover' },
  },
}

const byId = id => document.getElementById(id)
const start = new Date(schedule[0].days[0].date)
const week = Array.from({ length: 7 }, (_, offset) => new Date(Date.UTC(
  start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + offset,
)))
const iso = date => date.toISOString().slice(0, 10)
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
const params = new URLSearchParams(location.search)
let lang = params.get('lang') === 'en' ? 'en' : 'es'
let venue = schedule.find(item => item.city === params.get('venue')) || schedule[0]
let day = week.find(date => iso(date) === params.get('date')) ||
  week.find(date => iso(date) === today) || week.at(-1)
let courtIndex = 0

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function flag(code) {
  const img = element('img', 'flag')
  img.src = 'assets/flags/' + code + '.png'
  img.alt = code.toUpperCase()
  return img
}

function formatDate(date, options) {
  return date.toLocaleDateString(document.documentElement.lang, { ...options, timeZone: 'UTC' })
}

function courtName(name) {
  if (name === 'Center Court') return copy[lang].center
  if (name === 'TBA') return copy[lang].unassigned
  return name.replace('Court', copy[lang].court)
}

function renderPlayer(player) {
  const row = element('span', 'player')
  const name = element('span', 'name', player.name)
  name.translate = false
  if (player.seed) name.append(' ', element('span', 'seed', '[' + player.seed + ']'))
  if (player.rank) name.append(' ', element('span', 'rank', '(#' + player.rank + ')'))
  row.append(flag(player.flag), name)
  return row
}

function renderMatch(match) {
  const labels = copy[lang]
  const item = element('li', 'match')
  const header = element('div', 'match-info')
  const timing = element('span', 'timing', labels.timing[match.timing])
  if (match.time) {
    const time = element('time', '', match.time)
    time.dateTime = match.time
    timing.append(' ', time)
  }
  const round = match.round.startsWith('QR') ? 'R' + match.round.slice(2) : labels.rounds[match.round]
  const event = element('span', 'event', labels.events[match.event] + ' · ' + round)
  header.append(timing, event)
  item.append(header)

  const pairing = element('div', 'pairing')
  match.teams.forEach((players, index) => {
    if (index) pairing.append(element('span', 'versus', 'vs'))
    const team = element('div', 'team')
    team.append(...players.map(renderPlayer))
    pairing.append(team)
  })
  item.append(pairing)
  if (match.status) item.append(element('span', 'status', labels.status[match.status]))
  return item
}

function renderCourt(court) {
  const section = element('section', 'court')
  const list = element('ol', 'matches')
  list.append(...court.matches.map(renderMatch))
  section.append(element('h3', '', courtName(court.name)), list)
  return section
}

function selectCourt(index) {
  const deck = byId('courts')
  courtIndex = (index + deck.children.length) % deck.children.length
  byId('court-choice').selectedIndex = courtIndex
  Array.from(deck.children).forEach((court, i) => court.classList.toggle('selected', i === courtIndex))
}

function renderSchedule() {
  const labels = copy[lang]
  const sheet = venue.days.find(item => item.date === iso(day))
  const courts = sheet?.courts || []
  byId('date').textContent = formatDate(day, { weekday: 'long', day: 'numeric', month: 'long' })
  byId('local-time').textContent = labels.localTime
  byId('local-time').hidden = !sheet
  byId('official').href = sheet?.pdf || venue.source
  byId('official').textContent = labels.official
  byId('empty').hidden = Boolean(sheet)
  byId('empty').textContent = labels.missing
  byId('pager').hidden = courts.length < 2
  byId('previous').setAttribute('aria-label', labels.previous)
  byId('next').setAttribute('aria-label', labels.next)
  byId('court-choice').setAttribute('aria-label', labels.court)
  byId('court-choice').replaceChildren(...courts.map(court => new Option(courtName(court.name))))
  const deck = byId('courts')
  deck.replaceChildren(...courts.map(renderCourt))
  if (courts.length) selectCourt(courtIndex)
}

function render() {
  const labels = copy[lang]
  document.documentElement.lang = lang === 'es' ? 'es-AR' : 'en-GB'
  document.title = labels.title + ' · Pergamino Open'
  byId('title').textContent = labels.title
  byId('week').textContent = new Intl.DateTimeFormat(document.documentElement.lang, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).formatRange(week[0], week.at(-1))

  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.lang === lang)
  }
  byId('dates').setAttribute('aria-label', labels.dates)
  byId('dates').replaceChildren(...week.map(date => {
    const button = element('button')
    button.setAttribute('aria-label', formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }))
    const weekday = formatDate(date, { weekday: 'short' }).replace('.', '')
    button.append(element('span', '', weekday), element('strong', '', String(date.getUTCDate())))
    button.onclick = () => {
      day = date
      courtIndex = 0
      updateSelection()
    }
    return button
  }))

  byId('venues').setAttribute('aria-label', labels.venues)
  byId('venues').replaceChildren(...schedule.map(item => {
    const button = element('button')
    const details = element('span')
    details.append(element('strong', '', item.city), element('small', '', item.grades))
    button.append(flag(item.flag), details)
    button.onclick = () => {
      venue = item
      courtIndex = 0
      updateSelection()
    }
    return button
  }))

  updateSelection()
}

function updateSelection() {
  for (const [id, index] of [['dates', week.indexOf(day)], ['venues', schedule.indexOf(venue)]]) {
    Array.from(byId(id).children).forEach((button, i) => button.setAttribute('aria-pressed', index === i))
  }
  const query = new URLSearchParams({ date: iso(day), venue: venue.city, lang })
  if (location.protocol !== 'file:') history.replaceState(null, '', '?' + query)
  renderSchedule()
}

for (const button of document.querySelectorAll('[data-lang]')) {
  button.onclick = () => {
    lang = button.dataset.lang
    render()
  }
}
byId('previous').onclick = () => selectCourt(courtIndex - 1)
byId('next').onclick = () => selectCourt(courtIndex + 1)
byId('court-choice').onchange = event => selectCourt(event.target.selectedIndex)
render()
