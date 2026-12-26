function tournamentPlayers(venue, draws) {
  const players = new Map()
  function add(player) {
    const name = player.fullName || player.name
    const key = name.toLowerCase()
    const family = player.family || name.split(' ').at(-1)
    if (!players.has(key) || player.family) players.set(key, { ...player, name, family })
  }

  for (const sheet of venue.days) {
    for (const court of sheet.courts) {
      for (const match of court.matches) match.teams.flat().forEach(add)
    }
  }
  for (const round of Object.values(draws)) {
    for (const matches of Object.values(round)) matches.flat(3).forEach(add)
  }
  return new Map([...players].sort(([a], [b]) => a.localeCompare(b, 'es')))
}

function playerEditor(card, matchups, dayNumber) {
  const storageKey = card.key + '/edits'
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || {}
  } catch {
    // Editing still works when storage is disabled.
  }

  const fields = []
  if (dayNumber) {
    fields.push({
      key: 'day', original: dayNumber,
      value: Number.isInteger(saved.day) && saved.day >= 1 && saved.day <= 9 ? saved.day : dayNumber,
      x: 410, y: 242, width: 260, height: 83,
    })
  }
  const slots = matchups.map((match, index) => match.map((team, side) => team.map((player, partner) => {
    const key = [index, side, partner, player.name].join('/')
    const field = { key, original: player, value: roster.get(saved[key]) || player }
    fields.push(field)
    return field
  })))

  function currentTeams() {
    return slots.map(match => match.map(team => team.map(field => field.value)))
  }

  function save() {
    const changes = {}
    for (const field of fields) {
      if (field.value !== field.original) {
        changes[field.key] = field.key === 'day' ? field.value : field.value.name.toLowerCase()
      }
    }
    try {
      if (Object.keys(changes).length) localStorage.setItem(storageKey, JSON.stringify(changes))
      else localStorage.removeItem(storageKey)
    } catch {
      // The current image is still available for download.
    }
  }

  return { fields, slots, currentTeams, save }
}

function orderEditor(card, court, dayNumber) {
  const editor = playerEditor(card, court.matches.map(match => match.teams), dayNumber)
  const day = editor.fields[0]
  const rows = rowPositions(court.matches.length, dayNumber)
  editor.slots.forEach((match, index) => {
    const { top, height } = rows[index]
    match.forEach((team, side) => {
      const size = height / team.length
      team.forEach((field, partner) => {
        Object.assign(field, { x: side ? 610 : 30, y: top + partner * size, width: 435, height: size })
      })
    })
  })

  function currentCourt() {
    const teams = editor.currentTeams()
    return { ...court, matches: court.matches.map((match, index) => ({ ...match, teams: teams[index] })) }
  }

  return {
    ...editor,
    createImage: () => makePoster(currentCourt(), dayNumber, day.value),
    describe: () => description(currentCourt(), card.date, day.value),
  }
}

function drawEditor(card, matches, template, heading) {
  const editor = playerEditor(card, matches)
  return {
    ...editor,
    createImage: () => template ? makeDrawPoster(template, editor.slots) : makeOpeningDraw(editor.slots),
    describe: () => [heading, ...editor.currentTeams().map(describePairing)].join('. '),
  }
}

function showPlayerPicker(field, change) {
  const labels = copy[lang]
  const dialog = byId('order-picker')
  const choices = byId('picker-choices')
  const search = byId('player-search')
  const isDay = field.key === 'day'
  byId('picker-title').textContent = isDay ? labels.changeDay : labels.changePlayer
  byId('picker-close').setAttribute('aria-label', labels.close)
  byId('picker-close').onclick = () => dialog.close()
  byId('picker-reset').textContent = labels.reset
  byId('picker-reset').disabled = field.value === field.original
  search.hidden = isDay
  search.value = ''
  search.placeholder = labels.searchPlayer
  search.setAttribute('aria-label', labels.searchPlayer)
  choices.classList.toggle('day-choices', isDay)

  function select(value) {
    dialog.close()
    if (!isDay && value.name === (field.original.fullName || field.original.name)) value = field.original
    if (value !== field.value) change(field, value)
  }
  byId('picker-reset').onclick = () => select(field.original)
  const values = isDay ? Array.from({ length: 9 }, (_, i) => i + 1) : [...roster.values()]
  const options = values.map(value => {
    const selected = isDay ? value === field.value :
      value.name === (field.value.fullName || field.value.name)
    const button = element('button', 'picker-choice', isDay ? String(value) : value.name)
    button.type = 'button'
    button.setAttribute('aria-pressed', selected)
    button.onclick = () => select(value)
    if (!isDay) {
      const source = flagSource(value.flag)
      const flag = element(source ? 'img' : 'span', 'picker-flag')
      if (source) {
        flag.src = source
        flag.alt = ''
      }
      button.prepend(flag)
    }
    return button
  })
  const empty = element('p', 'picker-empty', labels.noPlayers)
  empty.hidden = true
  choices.replaceChildren(...options, empty)
  search.oninput = () => {
    const query = search.value.trim().toLowerCase()
    for (const button of options) button.hidden = !button.textContent.toLowerCase().includes(query)
    empty.hidden = options.some(button => !button.hidden)
    choices.scrollTop = 0
  }
  dialog.showModal()
  choices.scrollTop = 0
}

function showPlayerFields(frame, card, change) {
  const buttons = frame.querySelectorAll('.order-field')
  if (!card.editor) {
    buttons.forEach(button => button.remove())
    return
  }
  const labels = copy[lang]
  card.editor.fields.forEach((field, index) => {
    const button = buttons[index] || element('button', 'order-field')
    const label = field.key === 'day'
      ? labels.changeDay + ' · ' + field.value
      : labels.changePlayer + ' · ' + field.value.name
    button.type = 'button'
    button.title = label
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-haspopup', 'dialog')
    button.style.left = field.x / 1080 * 100 + '%'
    button.style.top = field.y / 1350 * 100 + '%'
    button.style.width = field.width / 1080 * 100 + '%'
    button.style.height = field.height / 1350 * 100 + '%'
    button.onclick = () => showPlayerPicker(field, change)
    if (!buttons[index]) frame.append(button)
  })
}
