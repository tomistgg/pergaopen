const copy = {
  es: {
    title: 'Orden de juego', dates: 'Día de juego', venues: 'Torneo',
    localTime: 'Horario local', official: 'Programa oficial',
    pending: 'Orden de juego pendiente',
    missing: 'El orden de juego de este día está pendiente. Consultá el programa oficial de la ITF.',
    court: 'Cancha', center: 'Cancha central', unassigned: 'Cancha por confirmar',
    previous: 'Cancha anterior', next: 'Cancha siguiente',
    save: 'Guardar imagen', close: 'Cerrar', loading: 'Preparando imagen…',
    help: 'En el teléfono, elegí Guardar imagen o mantené presionada la foto.',
    error: 'No se pudo generar la imagen. Volvé a cargar la página.',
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

  },
  en: {
    title: 'Order of play', dates: 'Day of play', venues: 'Tournament',
    localTime: 'Local time', official: 'Official schedule',
    pending: 'Order of play pending',
    missing: 'This day’s order of play is pending. Check the official ITF schedule.',
    court: 'Court', center: 'Centre Court', unassigned: 'Court to be confirmed',
    previous: 'Previous court', next: 'Next court',
    save: 'Save image', close: 'Close', loading: 'Preparing image…',
    help: 'On your phone, choose Save Image or press and hold the photo.',
    error: 'The image could not be generated. Reload the page.',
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

  },
}

const byId = id => document.getElementById(id)
const start = new Date(schedule[0].days[0].date)
const week = Array.from({ length: 8 }, (_, offset) => new Date(Date.UTC(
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

function sheetFor(date) {
  return venue.days.find(sheet => sheet.date === iso(date) && sheet.courts.some(court => court.matches.length))
}

function formatDate(date, options) {
  return date.toLocaleDateString(document.documentElement.lang, { ...options, timeZone: 'UTC' })
}

function courtName(name) {
  if (name === 'Center Court') return copy[lang].center
  if (name === 'TBA') return copy[lang].unassigned
  return name.replace('Court', copy[lang].court)
}

function description(court) {
  const labels = copy[lang]
  const matches = court.matches.map(match => {
    const timing = [labels.timing[match.timing], match.time].filter(Boolean).join(' ')
    const teams = match.teams.map(team => team.map(player => player.name).join(' / '))
    const round = match.round.startsWith('QR') ? 'R' + match.round.slice(2) : labels.rounds[match.round]
    return [timing, labels.events[match.event], round, teams.join(' vs '), match.status].filter(Boolean).join(', ')
  })
  return [venue.city, byId('date').textContent, courtName(court.name), ...matches].join('. ')
}

const cardUrls = new Set()

function saveLink(link, file, url) {
  link.href = url
  link.download = file.name
  link.textContent = copy[lang].save
  link.onclick = async event => {
    const data = { files: [file] }
    if (!navigator.share || !navigator.canShare?.(data)) return
    event.preventDefault()
    try {
      await navigator.share(data)
    } catch (error) {
      if (error.name !== 'AbortError') {
        const download = document.createElement('a')
        download.href = url
        download.download = file.name
        download.click()
      }
    }
  }
}

function showPreview(image, file) {
  const preview = byId('preview')
  const full = byId('full-card')
  full.src = image.src
  full.alt = image.alt
  saveLink(byId('save-preview'), file, image.src)
  byId('save-help').textContent = copy[lang].help
  byId('close-preview').setAttribute('aria-label', copy[lang].close)
  preview.showModal()
}

function renderCourt(court) {
  const section = element('section', 'court')
  const image = element('img', 'poster')
  image.alt = description(court)
  image.width = 1080
  image.height = 1350
  const preview = element('button', 'open-card')
  preview.disabled = true
  preview.setAttribute('aria-label', courtName(court.name))
  preview.append(image)
  const save = element('a', 'save', copy[lang].loading)
  section.append(preview, save)

  const dayNumber = week.indexOf(day) + 1
  const filename = ['pergaopen', iso(day), venue.city, courtName(court.name)]
    .join('-').toLowerCase().replaceAll(' ', '-') + '.png'
  makePoster(court, dayNumber).then(blob => {
    if (!section.isConnected) return
    const file = new File([blob], filename, { type: blob.type })
    const url = URL.createObjectURL(file)
    cardUrls.add(url)
    image.src = url
    preview.disabled = false
    preview.onclick = () => showPreview(image, file)
    saveLink(save, file, url)
  }).catch(() => {
    save.textContent = copy[lang].error
  })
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
  const sheet = sheetFor(day)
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
  for (const url of cardUrls) URL.revokeObjectURL(url)
  cardUrls.clear()
  deck.replaceChildren(...courts.map(renderCourt))
  if (courts.length) selectCourt(courtIndex)
}

function render() {
  const labels = copy[lang]
  document.documentElement.lang = lang === 'es' ? 'es-AR' : 'en-GB'
  document.title = labels.title + ' · Pergamino Open'
  document.querySelector('main').setAttribute('aria-label', labels.title)

  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.lang === lang)
  }
  byId('dates').setAttribute('aria-label', labels.dates)
  byId('dates').replaceChildren(...week.map(date => {
    const button = element('button')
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
  byId('venues').replaceChildren(...schedule.map(item => new Option(item.city + ' · ' + item.grades, item.city)))
  updateSelection()
}

function updateSelection() {
  const labels = copy[lang]
  const availableDates = week.filter(sheetFor)
  if (!availableDates.includes(day)) day = availableDates.at(-1) || day
  byId('venues').value = venue.city
  byId('venue-flag').src = 'assets/flags/' + venue.flag + '.png'
  Array.from(byId('dates').children).forEach((button, index) => {
    const date = week[index]
    const available = availableDates.includes(date)
    button.disabled = !available
    button.title = available ? '' : labels.pending
    button.setAttribute('aria-pressed', available && date === day)
    const label = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
    button.setAttribute('aria-label', available ? label : label + ' · ' + labels.pending)
  })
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
byId('venues').onchange = event => {
  venue = schedule[event.target.selectedIndex]
  courtIndex = 0
  updateSelection()
}
byId('close-preview').onclick = () => byId('preview').close()
byId('preview').onclick = event => {
  if (event.target === byId('preview')) byId('preview').close()
}
byId('preview').onclose = () => {
  byId('full-card').removeAttribute('src')
  byId('save-preview').onclick = null
  byId('save-preview').removeAttribute('href')
}
byId('previous').onclick = () => selectCourt(courtIndex - 1)
byId('next').onclick = () => selectCourt(courtIndex + 1)
byId('court-choice').onchange = event => selectCourt(event.target.selectedIndex)
render()
