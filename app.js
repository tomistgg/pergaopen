const copy = {
  es: {
    brand: 'Marca', title: 'Orden de juego', dates: 'Día de juego', postType: 'Tipo de publicación',
    resultTitle: 'Resultado', chooseMatch: 'Elegir partido', findMatch: 'Buscar por jugadora o ronda',
    noMatches: 'No se encontraron partidos.', qualifying: 'Qualy', resultPending: 'Pendiente',
    addPhoto: 'Agregar foto', changePhoto: 'Cambiar foto', adjustPhoto: 'Ajustar foto',
    photoHelp: 'Arrastrá la foto para encuadrarla. Usá el zoom para acercarla.',
    photoError: 'No se pudo abrir la foto. Probá con un JPG o PNG.',
    resultHelp: 'Tocá la fila inferior para elegir sponsors. Mantené presionada la imagen para guardarla.',
    roadTitle: 'Camino a la final',
    roadHelp: 'Tocá la parte superior derecha para elegir sponsors. Mantené presionada la imagen para guardarla.',
    roadBye: 'Libre', roadQualifier: 'Qualy',
    drawTitle: 'Cuadros', round: 'Ronda', discipline: 'Modalidad', doubles: 'Dobles',
    drawRounds: { R32: 'Ronda de 32', R16: 'Octavos', QF: 'Cuartos', SF: 'Semifinales' },
    fullDraw: 'Cuadro completo', slides: ['Portada', 'Mitad superior', 'Mitad inferior'],
    slide: 'Imagen', prevSlide: 'Imagen anterior', nextSlide: 'Imagen siguiente',
    noDraw: 'El cuadro está pendiente. Consultá el programa oficial de la ITF.',
    readOnly: 'Solo lectura', editCode: 'Código', logout: 'Salir',
    editing: 'Edición activa', saving: 'Guardando…', saved: 'Guardado', loading: 'Cargando horarios…',
    invalidCode: 'Código incorrecto.', tooManyAttempts: 'Esperá un minuto antes de volver a intentar.',
    disconnected: 'Sin conexión. Reconectando…', expired: 'La sesión venció. Volvé a ingresar el código.',
    conflict: 'Otra persona modificó este día. Se cargó la última versión. Volvé a hacer tu cambio.',
    failedSave: 'No se pudo confirmar el cambio. Revisá el horario actualizado.',
    importPractice: 'Importar horario', confirmImport: date => '¿Publicar el horario guardado en este dispositivo para el ' + date + '? Todos podrán verlo.',
    noSchedule: 'No hay canchas programadas para este día.',
    time: 'Hora', addCourt: 'Agregar cancha', courtName: 'Nombre de la cancha',
    deleteCourt: 'Eliminar cancha', noCourts: 'Agregá una cancha para empezar.',
    confirmDeleteCourt: name => '¿Eliminar la cancha “' + name + '” y todas sus actividades?',
    match: 'PARTIDO', training: 'ENTRENAMIENTO', maintenance: 'MANTENIMIENTO',
    matchDuration: 'Duración del partido', backToMatches: 'Volver a partidos',
    availableUntil: 'Disponible hasta las',
    clearCell: 'Vaciar celda', changeActivity: 'Cambiar actividad', participants: 'personas',
    reduceGroup: n => n === 1 ? 'Quitá 1 persona' : 'Quitá ' + n + ' personas',
    official: 'Programa oficial',
    pending: 'Orden de juego pendiente',
    missing: 'El orden de juego de este día está pendiente. Consultá el programa oficial de la ITF.',
    court: 'Cancha', center: 'Cancha central', unassigned: 'Cancha por confirmar',
    previous: 'Cancha anterior', next: 'Cancha siguiente',
    noSponsors: 'No hay logos disponibles.',
    changeDay: 'Cambiar día', changePlayer: 'Cambiar jugadora',
    resetOrder: 'Restablecer jugadoras y día', resetDraw: 'Restablecer jugadoras',
    drawHelp: 'Tocá un nombre para editar. Mantené presionada la foto para guardarla.',
    coverHelp: 'Tocá una fila de logos para editar. Mantené presionada la foto para guardarla.',
    searchPlayer: 'Buscar jugadora', noPlayers: 'No se encontraron jugadoras.',
    editHelp: 'Tocá un nombre o el día para editar. Mantené presionada la foto para guardarla.',
    sponsors: 'Sponsors', reset: 'Restablecer', apply: 'Aplicar', all: 'Todos', none: 'Ninguno',
    sponsorRows: {
      result: 'Sponsors', road: 'Sponsors superiores',
      top: 'Negro superior · Fila 1', header: 'Negro superior · Fila 2',
      pergaopen: { upper: 'Verde superior', lower: 'Verde inferior' },
      wtarg: { upper: 'Azul superior', lower: 'Azul inferior' },
      palocuki: { upper: 'Violeta superior', lower: 'Violeta inferior' },
      footer: 'Negro inferior · Fila 1', bottom: 'Negro inferior · Fila 2',
    },
    save: 'Guardar imagen', close: 'Cerrar', loading: 'Preparando imagen…',
    help: 'En el teléfono, elegí Guardar imagen o mantené presionada la foto.',
    error: 'No se pudo generar la imagen. Volvé a cargar la página.',
    events: {
      WS: 'Singles femenino', WD: 'Dobles femenino', WSQ: 'Qualy femenina',
    },
    rounds: { '32': '1° ronda', '16': 'Octavos de final', QF: 'Cuartos de final', SF: 'Semifinal', FR: 'Final' },
    timing: {
      start: '', before: 'No antes de', rest: 'Tras descanso, no antes de',
      next: 'A continuación', restTba: 'Tras descanso, hora por confirmar',
    },
  },
  en: {
    brand: 'Brand', title: 'Order of play', dates: 'Day of play', postType: 'Post type',
    resultTitle: 'Result', chooseMatch: 'Choose a match', findMatch: 'Search by player or round',
    noMatches: 'No matches found.', qualifying: 'Qualifying', resultPending: 'Pending',
    addPhoto: 'Add photo', changePhoto: 'Change photo', adjustPhoto: 'Adjust photo',
    photoHelp: 'Drag the photo to position it. Use the zoom to get closer.',
    photoError: 'Could not open this photo. Try a JPG or PNG.',
    resultHelp: 'Tap the bottom row to choose sponsors. Press and hold the image to save it.',
    roadTitle: 'Road to the Final',
    roadHelp: 'Tap the top right to choose sponsors. Press and hold the image to save it.',
    roadBye: 'Bye', roadQualifier: 'Qualifier',
    drawTitle: 'Draws', round: 'Round', discipline: 'Event', doubles: 'Doubles',
    drawRounds: { R32: 'Round of 32', R16: 'Round of 16', QF: 'Quarterfinals', SF: 'Semifinals' },
    fullDraw: 'Full draw', slides: ['Cover', 'Top half', 'Bottom half'],
    slide: 'Image', prevSlide: 'Previous image', nextSlide: 'Next image',
    noDraw: 'The draw is pending. Check the official ITF schedule.',
    readOnly: 'View only', editCode: 'Edit code', logout: 'Exit editing',
    editing: 'Editing enabled', saving: 'Saving…', saved: 'Saved', loading: 'Loading schedule…',
    invalidCode: 'Incorrect code.', tooManyAttempts: 'Wait a minute before trying again.',
    disconnected: 'Offline. Reconnecting…', expired: 'Session expired. Enter the code again.',
    conflict: 'Someone else edited this day. The latest schedule is shown. Please repeat your change.',
    failedSave: 'Could not confirm your change. Check the updated schedule.',
    importPractice: 'Import schedule', confirmImport: date => 'Publish the schedule saved on this device for ' + date + '? Everyone will be able to see it.',
    noSchedule: 'There are no courts scheduled for this day.',
    time: 'Time', addCourt: 'Add court', courtName: 'Court name',
    deleteCourt: 'Delete court', noCourts: 'Add a court to get started.',
    confirmDeleteCourt: name => 'Delete “' + name + '” and all its activities?',
    match: 'MATCH', training: 'TRAINING', maintenance: 'MAINTENANCE',
    matchDuration: 'Match duration', backToMatches: 'Back to matches',
    availableUntil: 'Available until',
    clearCell: 'Clear cell', changeActivity: 'Change activity', participants: 'people',
    reduceGroup: n => n === 1 ? 'Remove 1 person' : 'Remove ' + n + ' people',
    official: 'Official schedule',
    pending: 'Order of play pending',
    missing: 'This day’s order of play is pending. Check the official ITF schedule.',
    court: 'Court', center: 'Centre Court', unassigned: 'Court to be confirmed',
    previous: 'Previous court', next: 'Next court',
    noSponsors: 'No logos available.',
    changeDay: 'Change day', changePlayer: 'Change player',
    resetOrder: 'Reset players and day', resetDraw: 'Reset players',
    drawHelp: 'Tap a name to edit. Press and hold the image to save it.',
    coverHelp: 'Tap a row of logos to edit. Press and hold the image to save it.',
    searchPlayer: 'Find a player', noPlayers: 'No players found.',
    editHelp: 'Tap a name or the day to edit. Press and hold the image to save it.',
    sponsors: 'Sponsors', reset: 'Reset', apply: 'Apply', all: 'All', none: 'None',
    sponsorRows: {
      result: 'Sponsors', road: 'Top sponsors',
      top: 'Top black · Row 1', header: 'Top black · Row 2',
      pergaopen: { upper: 'Upper green', lower: 'Lower green' },
      wtarg: { upper: 'Upper blue', lower: 'Lower blue' },
      palocuki: { upper: 'Upper purple', lower: 'Lower purple' },
      footer: 'Bottom black · Row 1', bottom: 'Bottom black · Row 2',
    },
    save: 'Save image', close: 'Close', loading: 'Preparing image…',
    help: 'On your phone, choose Save Image or press and hold the photo.',
    error: 'The image could not be generated. Reload the page.',
    events: {
      WS: 'Women’s singles', WD: 'Women’s doubles', WSQ: 'Women’s qualifying',
    },
    rounds: { '32': '1st round', '16': 'Round of 16', QF: 'Quarterfinal', SF: 'Semifinal', FR: 'Final' },
    timing: {
      start: '', before: 'Not before', rest: 'After rest, not before',
      next: 'Followed by', restTba: 'After rest, time TBA',
    },
  },
}

const byId = id => document.getElementById(id)
// A tournament's category determines priority, with city name breaking ties.
function weeklyTournament(events) {
  const candidates = events.filter(item => item.grades.startsWith('W'))
  const category = item => parseInt(item.grades.slice(1), 10)
  candidates.sort((a, b) => category(b) - category(a) || a.city.localeCompare(b.city, 'en'))
  const item = candidates[0]
  return {
    ...item,
    grades: item.grades.split(' · ')[0],
    days: item.days.map(sheet => ({
      ...sheet,
      courts: sheet.courts.map(court => ({
        ...court,
        matches: court.matches.filter(match => match.event.startsWith('W')),
      })).filter(court => court.matches.length),
    })),
  }
}

const venue = weeklyTournament(schedule)
const rounds = ['R32', 'R16', 'QF', 'SF']
const draws = drawData[venue.source.split('/').at(-3)] || {}
const roster = tournamentPlayers(venue, draws)
const start = new Date(venue.days[0].date)
const week = Array.from({ length: 8 }, (_, offset) => new Date(Date.UTC(
  start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + offset,
)))
const monday = week.find(date => date.getUTCDay() === 1)
const practiceDays = Array.from({ length: 9 }, (_, index) => new Date(Date.UTC(
  monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate() - 2 + index,
)))
const iso = date => date.toISOString().slice(0, 10)
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date())
const params = new URLSearchParams(location.search)
let lang = params.get('lang') === 'en' ? 'en' : 'es'
const brandPicker = byId('brand')
const brandOptions = {
  pergaopen: {
    title: 'Pergamino Open', logo: 'assets/pergamino-open.jpg',
    colors: { ink: '#075332', accent: '#086232', line: '#65a27d', tint: '#c8e7d4', paper: '#f5f8f4' },
  },
  wtarg: {
    title: 'WTARG', logo: 'assets/wtarg-app-icon.png', logoCrop: [40, 42, 240, 240],
    colors: {
      ink: '#0a3366', accent: '#245f91', line: '#75aadb', tint: '#c4ddf4',
      paper: '#f8fafc', gradient: ['#eaf3fb', '#b9d8f4'],
    },
  },
  palocuki: {
    title: 'PaloCuki', logo: 'assets/palocuki.png',
    colors: {
      ink: '#3e016d', accent: '#60218b', line: '#a772cd', tint: '#e5d1f6',
      paper: '#fcfaff', gradient: ['#f3ebfb', '#d7b8ee'],
    },
  },
}
let brand = params.get('brand')
if (!brand) {
  try {
    brand = localStorage.getItem('pergaopen/brand')
  } catch {
    // The URL also carries the selected brand when browser storage is disabled.
  }
}
if (!Object.hasOwn(brandOptions, brand)) brand = 'pergaopen'
const postType = byId('post-type')
postType.value = params.get('type')
let type = postType.value || 'order'
let discipline = params.get('discipline') === 'D' ? 'D' : 'S'
let round = rounds.includes(params.get('round')) ? params.get('round') : rounds.findLast(key => draws[key]?.[discipline])
let day = week.find(date => iso(date) === params.get('date')) ||
  week.find(date => iso(date) === today) || week.at(-1)
const latestSheet = week.filter(sheetFor).at(-1)
const defaultPracticeDay = practiceDays.find(date => iso(date) === today) || latestSheet || practiceDays.at(-1)
let practiceDay = practiceDays.find(date => iso(date) === params.get('date')) || defaultPracticeDay
let courtIndex = 0

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function sheetFor(date) {
  return venue.days.find(sheet => sheet.date === iso(date) && sheet.courts.length)
}

function formatDate(date, options) {
  return date.toLocaleDateString(document.documentElement.lang, { ...options, timeZone: 'UTC' })
}

function courtName(name) {
  if (name === 'Center Court') return copy[lang].center
  if (name === 'TBA') return copy[lang].unassigned
  return name.replace('Court', copy[lang].court)
}

function matchRoundName(round) {
  if (!round.startsWith('QR')) return copy[lang].rounds[round]
  const number = round.slice(2)
  return lang === 'es' ? number + 'ª ronda' : 'R' + number
}

function description(court, date, printedDay) {
  const labels = copy[lang]
  const matches = court.matches.map(match => {
    const timing = [labels.timing[match.timing], match.time].filter(Boolean).join(' ')
    const teams = match.teams.map(team => team.map(player => player.name).join(' / '))
    const round = matchRoundName(match.round)
    return [timing, labels.events[match.event], round, teams.join(' vs '), match.status].filter(Boolean).join(', ')
  })
  const label = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
  return [venue.city, label, 'DÍA ' + printedDay, courtName(court.name), ...matches].join('. ')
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

function setImageReset(button, card, change) {
  button.hidden = !card.editor
  if (!card.editor) return
  button.textContent = copy[lang].reset
  button.title = card.layout === 'court' ? copy[lang].resetOrder : copy[lang].resetDraw
  button.setAttribute('aria-label', button.title + ' · ' + card.title)
  button.disabled = card.editor.fields.every(field => field.value === field.original)
  button.onclick = () => change()
}

function showCoverRows(frame, card, selection, openSponsors) {
  frame.querySelectorAll('.cover-row').forEach(button => button.remove())
  const rows = { result: resultFooter, road: roadHeader, cover: coverRows }[card.layout]
  if (!rows) return
  for (const [key, [center, height]] of Object.entries(rows)) {
    if (card.layout === 'cover' && !selection[key].length) continue
    const button = element('button', 'cover-row')
    button.type = 'button'
    button.dataset.row = key
    if (key === 'road' && !selection.road.length && !frame.closest('dialog')) {
      button.textContent = '+ ' + copy[lang].sponsors
    }
    button.title = key === 'result' || key === 'road'
      ? copy[lang].sponsors : copy[lang].sponsors + ' · ' + sponsorRowLabel(key)
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-haspopup', 'dialog')
    button.style.top = (center - height / 2) / 1350 * 100 + '%'
    button.style.height = height / 1350 * 100 + '%'
    button.onclick = () => openSponsors(key)
    frame.append(button)
  }
}

function showPreview(image, file, card, selection, change, openSponsors) {
  const preview = byId('preview')
  const full = byId('full-card')
  full.src = image.src
  full.alt = image.alt
  saveLink(byId('save-preview'), file, image.src)
  showPlayerFields(full.parentElement, card, change)
  showCoverRows(full.parentElement, card, selection, openSponsors)
  setImageReset(byId('reset-preview'), card, change)
  const sponsors = byId('preview-sponsors')
  sponsors.hidden = card.layout === 'court'
  sponsors.textContent = copy[lang].sponsors
  sponsors.onclick = () => openSponsors()
  const help = { court: 'editHelp', cover: 'coverHelp', result: 'resultHelp', road: 'roadHelp' }[card.layout] || 'drawHelp'
  byId('save-help').textContent = copy[lang][help]
  byId('close-preview').setAttribute('aria-label', copy[lang].close)
  if (!preview.open) preview.showModal()
}

const sponsorSelections = new Map()

function sponsorRowLabel(key) {
  const rows = copy[lang].sponsorRows
  return rows[brand][key] ?? rows[key]
}

function readSponsorSelection(card) {
  if (sponsorSelections.has(card.key)) return sponsorSelections.get(card.key)
  try {
    // The first WTARG version stored its own selection. Reuse it if it was the only one saved.
    const saved = JSON.parse(localStorage.getItem(card.key) ?? localStorage.getItem(card.key + '/wtarg'))
    // Earlier covers had only the four black rows.
    const rows = card.layout === 'cover' ? { upper: [], lower: [], ...saved } : saved
    if (rows && Object.keys(card.sponsors).every(key => Array.isArray(rows[key]))) return rows
  } catch {
    // The editor also works when the browser blocks storage.
  }
  return card.sponsors
}

function saveSponsorSelection(card, selection) {
  const reset = Object.keys(card.sponsors).every(key => sameSponsors(card.sponsors[key], selection[key]))
  sponsorSelections.set(card.key, reset ? card.sponsors : selection)
  try {
    if (reset) {
      localStorage.removeItem(card.key)
    } else {
      localStorage.setItem(card.key, JSON.stringify(selection))
    }
    localStorage.removeItem(card.key + '/wtarg')
  } catch {
    // Keep the new image available for download in this session.
  }
}

function sponsorField(key, selected, refresh, thumbnails) {
  const labels = copy[lang]
  const field = element('fieldset', 'sponsor-field')
  field.setAttribute('aria-label', sponsorRowLabel(key))
  const actions = element('div', 'row-actions')
  const options = element('div', 'sponsor-options')
  for (const [label, checked] of [[labels.all, true], [labels.none, false]]) {
    const button = element('button', '', label)
    button.type = 'button'
    button.onclick = () => {
      for (const input of options.querySelectorAll('input')) input.checked = checked
      refresh()
    }
    actions.append(button)
  }
  for (const name of sponsorNames(key)) {
    const label = element('label', 'sponsor-option')
    const checkbox = element('input')
    checkbox.type = 'checkbox'
    checkbox.value = name
    checkbox.checked = selected.includes(name)
    checkbox.onchange = refresh
    const logo = element('img')
    const mark = logoForRow(key, name)
    if (!thumbnails.has(mark)) thumbnails.set(mark, mark.toDataURL())
    logo.src = thumbnails.get(mark)
    logo.alt = ''
    const title = mark === brandOptions[brand].badge ? brandOptions[brand].title : name
    label.append(checkbox, logo, element('span', '', title))
    options.append(label)
  }
  field.dataset.row = key
  field.append(actions, options)
  return field
}

async function editSponsors(card, selection, apply, initialRow = Object.keys(selection)[0]) {
  const labels = copy[lang]
  const dialog = byId('sponsor-editor')
  const fields = byId('sponsor-rows')
  const preview = byId('sponsor-preview').getContext('2d')
  const base = await card.createImage()
  const rows = Object.keys(selection)
  const hasLogos = uploadedSponsors.size > 0
  const picker = element('div', 'sponsor-row-picker')
  const thumbnails = new Map()
  const draft = { ...selection }

  function refresh() {
    for (const field of fields.querySelectorAll('fieldset')) {
      const key = field.dataset.row
      draft[key] = Array.from(field.querySelectorAll('input:checked'), input => input.value)
      picker.querySelector('[data-target="' + key + '"] span').textContent = draft[key].length
    }
    preview.drawImage(base.canvas, 0, 0)
    paintSponsors(preview, card, draft)
  }
  if (hasLogos) {
    fields.replaceChildren(picker)
    picker.hidden = rows.length === 1
    for (const key of rows) {
      const field = sponsorField(key, selection[key], refresh, thumbnails)
      const button = element('button', '', sponsorRowLabel(key))
      button.type = 'button'
      button.dataset.target = key
      button.append(element('span'))
      button.onclick = () => {
        for (const item of picker.children) item.setAttribute('aria-pressed', item === button)
        for (const group of fields.querySelectorAll('fieldset')) group.hidden = group !== field
      }
      picker.append(button)
      fields.append(field)
    }
    picker.querySelector('[data-target="' + initialRow + '"]').click()
  } else {
    fields.replaceChildren(element('p', '', labels.noSponsors))
  }
  byId('sponsor-title').textContent = labels.sponsors + ' · ' + card.title
  byId('sponsor-close').setAttribute('aria-label', labels.close)
  byId('sponsor-close').onclick = () => dialog.close()
  byId('sponsor-reset').textContent = labels.reset
  byId('sponsor-reset').disabled = !hasLogos
  byId('sponsor-reset').onclick = () => {
    for (const field of fields.querySelectorAll('fieldset')) {
      for (const input of field.querySelectorAll('input')) input.checked = card.sponsors[field.dataset.row].includes(input.value)
    }
    refresh()
  }
  byId('sponsor-apply').textContent = labels.apply
  byId('sponsor-apply').disabled = !hasLogos
  byId('sponsor-apply').onclick = async () => {
    dialog.inert = true
    try {
      const blob = await exportPoster(preview)
      apply(draft, blob)
      dialog.close()
    } finally {
      dialog.inert = false
    }
  }
  dialog.onclose = () => {
    // A queued close event can arrive after the next image opens the same dialog.
    if (dialog.open) return
    fields.replaceChildren()
    byId('sponsor-apply').onclick = null
    byId('sponsor-reset').onclick = null
    dialog.onclose = null
  }
  refresh()
  dialog.showModal()
}

function renderCard(card) {
  const { title, filename } = card
  const section = element('section', 'court')
  const image = element('img', 'poster')
  image.alt = card.alt
  image.width = 1080
  image.height = 1350
  const preview = element('button', 'open-card')
  preview.disabled = true
  preview.setAttribute('aria-label', title)
  preview.append(image)
  const frame = element('div', 'poster-frame')
  frame.append(preview)
  const actions = element('div', 'card-actions')
  const edit = element('button', 'edit-sponsors', copy[lang].sponsors)
  edit.disabled = true
  edit.setAttribute('aria-label', copy[lang].sponsors + ' · ' + title)
  const save = element('a', 'save', copy[lang].loading)
  const reset = element('button', 'reset-order', copy[lang].reset)
  reset.disabled = true
  actions.append(edit)
  if (card.editor) actions.append(reset)
  actions.append(save)
  section.append(frame, actions)

  let selection
  function display(blob) {
    if (!section.isConnected) return
    const showing = byId('preview').open && byId('full-card').src === image.src
    const file = new File([blob], filename, { type: blob.type })
    const url = URL.createObjectURL(file)
    if (cardUrls.delete(image.src)) URL.revokeObjectURL(image.src)
    cardUrls.add(url)
    image.src = url
    preview.disabled = false
    if (card.photo && !frame.querySelector('.result-file')) {
      addPhotoPicker(frame, actions, card, async () => {
        section.inert = true
        try {
          display(await refreshImage())
        } finally {
          section.inert = false
        }
      })
    }
    preview.onclick = () => showPreview(image, file, card, selection, change, openSponsors)
    showPlayerFields(frame, card, change)
    showCoverRows(frame, card, selection, openSponsors)
    setImageReset(reset, card, change)
    if (showing) preview.onclick()
    saveLink(save, file, url)
    edit.disabled = false
  }

  async function refreshImage() {
    const ctx = await card.createImage()
    paintSponsors(ctx, card, selection)
    return exportPoster(ctx)
  }

  async function change(field, value) {
    const fields = field ? [field] : card.editor.fields
    const previous = fields.map(item => item.value)
    for (const item of fields) item.value = field ? value : item.original
    const showing = byId('preview').open && byId('full-card').src === image.src
    section.inert = true
    if (showing) byId('preview').inert = true
    try {
      const blob = await refreshImage()
      image.alt = card.editor.describe()
      card.editor.save()
      display(blob)
    } catch {
      fields.forEach((item, index) => { item.value = previous[index] })
      window.alert(copy[lang].error)
    } finally {
      section.inert = false
      if (showing) byId('preview').inert = false
    }
  }

  async function openSponsors(initialRow) {
    if (edit.disabled || byId('sponsor-editor').open) return
    edit.disabled = true
    try {
      await editSponsors(card, selection, (next, blob) => {
        selection = next
        saveSponsorSelection(card, selection)
        display(blob)
      }, initialRow)
    } finally {
      edit.disabled = false
    }
  }
  edit.onclick = () => openSponsors()
  Promise.all([card.createImage(), loadSponsorLogos()]).then(async ([ctx]) => {
    const rows = Object.keys(card.sponsors)
    for (const key of rows) {
      card.sponsors[key] = card.sponsors[key].filter(name => uploadedSponsors.has(name))
    }
    const saved = readSponsorSelection(card)
    selection = Object.fromEntries(rows.map(key => [
      key, sponsorNames(key).filter(name => saved[key].includes(name)),
    ]))
    paintSponsors(ctx, card, selection)
    display(await exportPoster(ctx))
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

function orderCards() {
  const sheet = sheetFor(day)
  byId('official').href = sheet?.pdf || venue.source
  return (sheet?.courts || []).map(court => {
    const title = courtName(court.name)
    const filename = [brand, iso(day), venue.city, title].join('-').toLowerCase().replaceAll(' ', '-') + '.png'
    const dayNumber = week.indexOf(day) + 1
    const rows = rowPositions(court.matches.length, dayNumber)
    const last = rows.at(-1)
    const card = {
      title, date: day, filename, layout: 'court',
      key: ['pergaopen', venue.source, sheet.date, court.name].join('/'),
      sponsors: courtSponsors(dayNumber, courtSponsorLayout(court, dayNumber)),
      end: last.top + last.height,
    }
    card.editor = orderEditor(card, court, dayNumber)
    card.createImage = card.editor.createImage
    card.alt = card.editor.describe()
    return card
  })
}

function describePairing(match) {
  return match.map(team => team.map(player => player.name).join(' / ')).join(' vs ')
}

function drawCards() {
  const labels = copy[lang]
  const matches = draws[round]?.[discipline]
  byId('official').href = venue.source.replace('order-of-play/', 'draws-and-results/')
  if (!matches) return []
  const event = discipline === 'S' ? 'Singles' : labels.doubles
  const roundName = labels.drawRounds[round]
  const heading = [venue.city, event, roundName].join(' · ')
  const filename = [brand, venue.city, round, discipline].join('-').toLowerCase()
  const templates = drawArt[round + '-' + discipline]
  const key = ['pergaopen', venue.source, round, discipline].join('/')
  if (!templates) {
    const card = {
      title: labels.fullDraw, filename: filename + '.png',
      key, layout: 'opening', sponsors: drawSponsors('opening'),
    }
    card.editor = drawEditor(card, matches, null, heading)
    card.createImage = card.editor.createImage
    card.alt = card.editor.describe()
    return [card]
  }
  const half = matches.length / 2
  const pages = [[], matches.slice(0, half), matches.slice(half)]
  return templates.map((template, index) => {
    const title = labels.slides[index]
    const layout = ['cover', 'left', 'right'][index]
    const card = {
      title, filename: filename + '-' + (index + 1) + '.png',
      key: key + '/' + layout, layout, sponsors: drawSponsors(layout), emblem: template.emblem,
    }
    if (layout === 'cover') {
      card.alt = heading + '. ' + title
      card.createImage = () => makeDrawPoster(template, [], roundName, event)
    } else {
      card.editor = drawEditor(card, pages[index], template, heading + '. ' + title)
      card.createImage = card.editor.createImage
      card.alt = card.editor.describe()
    }
    return card
  })
}

const results = createResultSelector(venue, params.get('match'), updateSelection)
const roads = createRoadSelector(venue, draws, params.get('player'), updateSelection)
const renderPractice = createPractice(venue, draws, iso(latestSheet || defaultPracticeDay))

function renderCards(cards, emptyMessage) {
  const labels = copy[lang]
  const isDraw = type === 'draws'
  byId('official').textContent = labels.official
  byId('empty').hidden = cards.length > 0 || !emptyMessage
  byId('empty').textContent = emptyMessage || ''
  byId('pager').hidden = cards.length < 2
  byId('previous').setAttribute('aria-label', isDraw ? labels.prevSlide : labels.previous)
  byId('next').setAttribute('aria-label', isDraw ? labels.nextSlide : labels.next)
  byId('court-choice').setAttribute('aria-label', isDraw ? labels.slide : labels.court)
  byId('court-choice').replaceChildren(...cards.map(card => new Option(card.title)))
  const deck = byId('courts')
  deck.classList.toggle('draws', isDraw)
  deck.classList.toggle('photo-card', type === 'result' || type === 'road')
  for (const url of cardUrls) URL.revokeObjectURL(url)
  cardUrls.clear()
  deck.replaceChildren(...cards.map(renderCard))
  if (cards.length) selectCourt(courtIndex)
}

function render() {
  const labels = copy[lang]
  document.documentElement.lang = lang === 'es' ? 'es-AR' : 'en-GB'
  brandPicker.setAttribute('aria-label', labels.brand)
  postType.setAttribute('aria-label', labels.postType)
  const roadOption = postType.querySelector('option[value="road"]')
  roadOption.textContent = labels.roadTitle
  roadOption.lang = lang
  byId('tournament-flag').src = posterArt.flags[venue.flag] || 'assets/flags/' + venue.flag + '.png'
  byId('tournament').querySelector('span').textContent = venue.city + ' · ' + venue.grades
  byId('discipline').setAttribute('aria-label', labels.discipline)
  byId('discipline').lastElementChild.textContent = labels.doubles

  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.lang === lang)
  }
  renderDates()
  byId('rounds').setAttribute('aria-label', labels.round)
  renderRounds()
  updateSelection()
}

function renderDates() {
  const labels = copy[lang]
  const dates = type === 'practice' ? practiceDays : week
  const picker = byId('dates')
  picker.classList.toggle('practice-dates', type === 'practice')
  picker.setAttribute('aria-label', labels.dates)
  picker.replaceChildren(...dates.map(date => {
    const button = element('button')
    const weekday = formatDate(date, { weekday: 'short' }).replace('.', '')
    button.append(element('span', '', weekday), element('strong', '', String(date.getUTCDate())))
    button.onclick = () => {
      if (type === 'practice') practiceDay = date
      else day = date
      courtIndex = 0
      updateSelection()
    }
    return button
  }))
}

function renderRounds() {
  const available = rounds.filter(key => draws[key]?.[discipline])
  if (!available.includes(round)) round = available[0]
  byId('rounds').replaceChildren(...available.map(key => {
    const button = element('button', '', copy[lang].drawRounds[key])
    button.dataset.round = key
    button.onclick = () => {
      round = key
      courtIndex = 0
      updateSelection()
    }
    return button
  }))
}

function updateSelection() {
  const labels = copy[lang]
  const isDraw = type === 'draws'
  const isPractice = type === 'practice'
  const isResult = type === 'result'
  const isRoad = type === 'road'
  postType.value = type
  byId('official').hidden = isPractice || isResult || isRoad
  byId('result-choice').hidden = !isResult
  byId('road-choice').hidden = !isRoad
  byId('dates').hidden = isDraw || isResult || isRoad
  byId('rounds').hidden = !isDraw
  byId('discipline').hidden = !isDraw
  if (!sheetFor(day) && latestSheet) day = latestSheet
  const dates = isPractice ? practiceDays : week
  const selectedDate = isPractice ? practiceDay : day
  for (const button of byId('rounds').children) {
    button.setAttribute('aria-pressed', button.dataset.round === round)
  }
  for (const button of byId('discipline').children) {
    button.disabled = !rounds.some(key => draws[key]?.[button.dataset.discipline])
    button.setAttribute('aria-pressed', button.dataset.discipline === discipline)
  }
  Array.from(byId('dates').children).forEach((button, index) => {
    const date = dates[index]
    const available = isPractice || Boolean(sheetFor(date))
    button.disabled = !available
    button.title = available ? '' : labels.pending
    button.setAttribute('aria-pressed', available && date === selectedDate)
    const label = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
    button.setAttribute('aria-label', available ? label : label + ' · ' + labels.pending)
  })
  const pages = {
    order: { title: labels.title, empty: labels.missing, cards: orderCards, params: { date: iso(day) } },
    draws: { title: labels.drawTitle, empty: labels.noDraw, cards: drawCards, params: { round, discipline } },
    result: { title: labels.resultTitle, empty: labels.noMatches, cards: results.cards, params: { match: results.number } },
    road: { title: labels.roadTitle, empty: labels.noDraw, cards: roads.cards, params: { player: roads.player } },
    practice: { title: 'Practice', cards: () => [], params: { date: iso(practiceDay) } },
  }
  const page = pages[type]
  document.title = page.title + ' · ' + brandOptions[brand].title
  document.querySelector('main').setAttribute('aria-label', page.title)
  const query = new URLSearchParams({ type, ...page.params, lang, brand })
  if (location.protocol !== 'file:') history.replaceState(null, '', '?' + query)
  renderCards(page.cards(), page.empty)
  renderPractice(isPractice ? iso(practiceDay) : null)
}

function applyBrand() {
  const { title, logo } = brandOptions[brand]
  document.documentElement.dataset.brand = brand
  brandPicker.value = brand
  const image = document.querySelector('.logo')
  image.src = logo
  image.alt = title
  document.querySelector('link[rel="icon"]').href = logo
}

brandPicker.onchange = () => {
  brand = brandPicker.value
  try {
    localStorage.setItem('pergaopen/brand', brand)
  } catch {
    // The current selection still applies to this page.
  }
  applyBrand()
  updateSelection()
}

for (const button of document.querySelectorAll('[data-lang]')) {
  button.onclick = () => {
    lang = button.dataset.lang
    render()
  }
}
postType.onchange = event => {
  type = event.target.value
  courtIndex = 0
  renderDates()
  updateSelection()
}
for (const button of byId('discipline').children) {
  button.onclick = () => {
    discipline = button.dataset.discipline
    courtIndex = 0
    renderRounds()
    updateSelection()
  }
}
byId('close-preview').onclick = () => byId('preview').close()
byId('preview').onclick = event => {
  if (event.target === byId('preview')) byId('preview').close()
}
byId('preview').onclose = () => {
  if (byId('preview').open) return
  byId('full-card').removeAttribute('src')
  byId('preview').querySelectorAll('.order-field, .cover-row').forEach(button => button.remove())
  byId('preview-sponsors').onclick = null
  byId('reset-preview').onclick = null
  byId('save-preview').onclick = null
  byId('save-preview').removeAttribute('href')
}
byId('previous').onclick = () => selectCourt(courtIndex - 1)
byId('next').onclick = () => selectCourt(courtIndex + 1)
byId('court-choice').onchange = event => selectCourt(event.target.selectedIndex)
applyBrand()
render()
