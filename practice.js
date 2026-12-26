// The last round is available in the schedule even when it has no draw image.
function practiceMatchGroups(venue, draws, date) {
  const stages = ['R32', 'R16', 'QF', 'SF', 'FR']
  const groups = []
  const teamName = team => team.map(player => player.fullName || player.name).join(' / ')
  for (const mode of ['S', 'D']) {
    const scheduled = venue.days.flatMap(sheet => sheet.courts.flatMap(court => court.matches
      .filter(match => match.event === 'W' + mode)
      .map(match => ({
        date: sheet.date, stage: /^\d+$/.test(match.round) ? 'R' + match.round : match.round,
        teams: match.teams,
      }))))
    const active = scheduled.findLast(match => match.date <= date) || scheduled[0]
    const stage = active?.stage || stages.findLast(key => draws[key]?.[mode])
    if (!stage) continue
    const matchesFor = key => draws[key]?.[mode] || scheduled
      .filter(match => match.stage === key).map(match => match.teams)
    const current = matchesFor(stage)
    groups.push({ mode, stage, matches: current.map(match => match.map(teamName)) })

    const next = stages[stages.indexOf(stage) + 1]
    if (!next) continue
    const confirmed = matchesFor(next)
    const isKnown = team => team?.length && team.every(player => player?.name)
    if (confirmed.length === current.length / 2 && confirmed.every(match => match.length === 2 && match.every(isKnown))) {
      groups.push({ mode, stage: next, matches: confirmed.map(match => match.map(teamName)) })
      continue
    }
    const possible = []
    // Consecutive matches feed the two sides of the next bracket position.
    for (let i = 0; i + 1 < current.length; i += 2) {
      const match = confirmed[i / 2]
      possible.push([0, 1].map(side => {
        const team = match?.[side]
        if (isKnown(team)) return teamName(team)
        return current[i + side].map(teamName).join(' OR ')
      }))
    }
    if (possible.length) groups.push({ mode, stage: next, matches: possible })
  }
  return groups
}

const practiceStart = 7 * 60
const practiceEnd = 22 * 60
const practiceStep = 30
const matchLimit = 3 * 60

function practiceTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0')
  return hours + (minutes % 60 ? ':30' : ':00')
}

function practiceInterval(start, duration) {
  return practiceTime(start) + ' – ' + practiceTime(start + duration)
}

function availableMatchMinutes(court, start) {
  const limit = Math.min(matchLimit, practiceEnd - start)
  let duration = practiceStep
  while (duration < limit && !court.slots[start + duration]) duration += practiceStep
  return duration
}

function practiceMatchLabel(teams) {
  const label = element('span', 'practice-match')
  label.append(element('span', '', teams[0]), element('span', 'versus', ' vs '), element('span', '', teams[1]))
  return label
}

function choosePracticeMatch(groups, select) {
  const labels = copy[lang]
  const choices = []
  for (const { mode, stage, matches } of groups) {
    const event = mode === 'S' ? 'Singles' : labels.doubles
    const roundName = stage === 'FR' ? labels.rounds.FR : labels.drawRounds[stage]
    choices.push(element('h3', 'practice-round', event + ' · ' + roundName))
    for (const teams of matches) {
      const button = pickerChoice('', () => select(teams))
      button.append(practiceMatchLabel(teams))
      choices.push(button)
    }
  }
  showPicker(labels.match, choices)
}

function chooseMatchDuration(court, start, teams, select, back) {
  const labels = copy[lang]
  const available = availableMatchMinutes(court, start)
  const options = [practiceMatchLabel(teams)]
  for (let duration = practiceStep; duration <= matchLimit; duration += practiceStep) {
    const hours = Math.floor(duration / 60)
    const length = [hours ? hours + ' h' : '', duration % 60 ? '30 min' : ''].filter(Boolean).join(' ')
    const button = pickerChoice(length, () => select({ type: 'match', teams, duration }))
    button.setAttribute('aria-label', length + ' · ' + practiceInterval(start, duration))
    button.classList.add('duration-choice')
    button.append(element('span', '', practiceInterval(start, duration)))
    button.disabled = duration > available
    if (court.slots[start]?.type === 'match') {
      button.setAttribute('aria-pressed', (court.slots[start].duration || practiceStep) === duration)
    }
    options.push(button)
  }
  if (available < matchLimit) {
    options.push(element('p', 'duration-limit', labels.availableUntil + ' ' + practiceTime(start + available)))
  }
  showPicker(labels.matchDuration, options, { action: back })
}

const trainingCoaches = ['COACH 1', 'COACH 2']
const trainingLimit = 4

function trainingParticipants(players) {
  // Earlier entries used four fixed positions and the same COACH label for both coaches.
  let coach = 0
  return players.filter(Boolean).map(key => key === 'COACH' ? trainingCoaches[coach++] : key).filter(Boolean)
}

function chooseTraining(initial, select, changeActivity) {
  const labels = copy[lang]
  const selected = new Set(initial)
  const options = []
  const count = element('span', 'training-count')
  count.setAttribute('role', 'status')

  function update() {
    const excess = selected.size - trainingLimit
    count.textContent = selected.size + '/' + trainingLimit + ' ' + labels.participants
    const apply = byId('picker-apply')
    apply.disabled = !selected.size || excess > 0
    apply.textContent = excess > 0 ? labels.reduceGroup(excess) : labels.apply
    for (const button of options) {
      const key = button.dataset.participant
      button.setAttribute('aria-pressed', selected.has(key))
      button.disabled = selected.size >= trainingLimit && !selected.has(key)
    }
  }

  function addOption(key, player) {
    const button = element('button', 'picker-choice training-option', player?.name || key)
    button.type = 'button'
    button.dataset.participant = key
    if (player) button.prepend(playerFlag(player.flag))
    button.onclick = () => {
      if (selected.has(key)) selected.delete(key)
      else selected.add(key)
      update()
    }
    options.push(button)
  }

  for (const coach of trainingCoaches) addOption(coach)
  // Keep the current group at the top when reopening a training session.
  for (const key of selected) {
    if (roster.has(key)) addOption(key, roster.get(key))
  }
  for (const [key, player] of roster) {
    if (!selected.has(key)) addOption(key, player)
  }
  showPicker(labels.training, options, {
    searchable: true,
    action: changeActivity && { label: labels.changeActivity, run: changeActivity },
    apply: () => select({ type: 'training', players: [...selected] }),
  })
  byId('picker-title').append(count)
  update()
}

function trainingLabel(players) {
  const list = element('span', 'training-list')
  for (const key of players) {
    const player = roster.get(key)
    const person = element('span', 'training-person', player?.name || key)
    if (player) person.prepend(playerFlag(player.flag))
    list.append(person)
  }
  return list
}

function practiceCell(court, courtIndex, start, groups, save, redraw) {
  const labels = copy[lang]
  const cell = element('td')
  const stored = () => court.slots[start]
  const title = () => (court.name || labels.court + ' ' + (courtIndex + 1)) +
    ' · ' + practiceInterval(start, stored()?.duration || practiceStep)

  function commit(value) {
    const previousDuration = stored()?.duration || practiceStep
    if (value) court.slots[start] = value
    else delete court.slots[start]
    save()
    if (previousDuration !== (value?.duration || practiceStep)) redraw()
    else render(value)
  }

  function pickMatch() {
    choosePracticeMatch(groups, teams => {
      chooseMatchDuration(court, start, teams, commit, { label: labels.backToMatches, run: pickMatch })
    })
  }

  function editTraining() {
    const entry = stored()
    const players = entry?.type === 'training' ? entry.players : []
    chooseTraining(players, commit, entry ? chooseActivity : null)
  }

  function chooseActivity() {
    const options = [
      pickerChoice(labels.match, pickMatch),
      pickerChoice(labels.training, editTraining),
      pickerChoice(labels.maintenance, () => commit({ type: 'maintenance' })),
    ]
    const action = stored() ? { label: labels.clearCell, run: () => commit(null) } : null
    showPicker(title(), options, { action })
  }

  function open() {
    const entry = stored()
    if (entry?.type === 'training') editTraining()
    else if (entry?.type === 'match') {
      chooseMatchDuration(court, start, entry.teams, commit, { label: labels.changeActivity, run: chooseActivity })
    } else chooseActivity()
  }

  function render(value) {
    const button = element('button', 'practice-slot')
    button.onclick = open
    if (value?.type === 'maintenance') {
      button.classList.add('maintenance')
      button.textContent = labels.maintenance
    } else if (value?.type === 'match') {
      if (value.duration > practiceStep) {
        button.append(element('span', 'match-time', practiceInterval(start, value.duration)))
      }
      button.append(practiceMatchLabel(value.teams))
    } else if (value?.type === 'training') {
      button.classList.add('training')
      button.append(element('span', 'training-title', labels.training), trainingLabel(value.players))
    }
    const contents = value?.type === 'training'
      ? [labels.training, ...value.players.map(key => roster.get(key)?.name || key)]
      : [button.textContent]
    button.setAttribute('aria-label', [title(), ...contents].filter(Boolean).join(' · '))
    cell.replaceChildren(button)
  }
  cell.onclick = event => {
    if (event.target === cell) open()
  }
  if (stored()?.duration > practiceStep) cell.rowSpan = stored().duration / practiceStep
  render(stored())
  return cell
}

function createPractice(venue, draws, legacyDate) {
  const key = ['pergaopen', venue.source, 'practice'].join('/')
  const schedules = new Map()
  function newCourt(name = '', slots = {}) {
    for (const [start, slot] of Object.entries(slots)) {
      if (slot.type === 'training') slot.players = trainingParticipants(slot.players)
      if (slot.type === 'match') {
        // Older matches occupied one slot. Keep adjacent activities visible on reload.
        const duration = slot.duration || practiceStep
        slot.duration = Number.isInteger(duration) && duration > 0 && duration % practiceStep === 0
          ? Math.min(duration, availableMatchMinutes({ slots }, Number(start))) : practiceStep
      }
    }
    return { name, slots }
  }
  function courtsFor(date) {
    if (schedules.has(date)) return schedules.get(date)
    let courts = [newCourt()]
    try {
      const data = localStorage.getItem(key + '/' + date)
      // The original undated schedule belongs to the last published day only.
      const saved = JSON.parse(data ?? (date === legacyDate ? localStorage.getItem(key) : null))
      if (Array.isArray(saved) && saved.every(court =>
        typeof court === 'string' || (typeof court?.name === 'string' && court.slots && typeof court.slots === 'object'))) {
        courts = saved.map(court => typeof court === 'string' ? newCourt(court) : newCourt(court.name, court.slots))
      }
    } catch {
      // The practice table still works when storage is disabled.
    }
    schedules.set(date, courts)
    return courts
  }

  function render(date) {
    const courts = courtsFor(date)
    const labels = copy[lang]
    const redraw = () => render(date)
    function save() {
      try {
        localStorage.setItem(key + '/' + date, JSON.stringify(courts))
      } catch {
        // Keep the current table in memory.
      }
    }

    byId('add-court').onclick = () => {
      courts.push(newCourt())
      save()
      redraw()
      const input = byId('practice').querySelector('th:last-child input')
      input.focus()
      input.scrollIntoView({ block: 'nearest', inline: 'end' })
    }
    byId('add-court').textContent = '+ ' + labels.addCourt
    byId('practice').hidden = !courts.length
    byId('empty').hidden = courts.length > 0
    byId('empty').textContent = courts.length ? '' : labels.noCourts
    const table = byId('practice').querySelector('table')
    if (!courts.length) {
      table.tHead.rows[0].replaceChildren()
      table.tBodies[0].replaceChildren()
      return
    }

    const groups = practiceMatchGroups(venue, draws, date)
    table.style.setProperty('--court-count', courts.length)
    const time = element('th', '', labels.time)
    time.scope = 'col'
    const headers = courts.map((court, index) => {
      const header = element('th')
      header.scope = 'col'
      const input = element('input')
      input.type = 'text'
      input.placeholder = labels.court + ' ' + (index + 1)
      input.setAttribute('aria-label', labels.courtName + ' ' + (index + 1))
      input.value = court.name
      const remove = element('button', 'delete-court')
      remove.type = 'button'
      remove.append(element('span', '', labels.deleteLabel))
      const name = () => court.name.trim() || input.placeholder
      function labelRemove() {
        remove.title = labels.deleteCourt + ' · ' + name()
        remove.setAttribute('aria-label', remove.title)
      }
      labelRemove()
      input.oninput = () => {
        court.name = input.value
        labelRemove()
        save()
      }
      remove.onclick = () => {
        const occupied = Object.keys(court.slots).length
        if (occupied && !window.confirm(labels.confirmDeleteCourt(name()))) return
        courts.splice(index, 1)
        save()
        redraw()
        const remaining = table.querySelectorAll('.delete-court')
        const next = remaining[Math.min(index, courts.length - 1)] || byId('add-court')
        next.focus({ preventScroll: true })
      }
      const controls = element('div', 'court-controls')
      controls.append(input, remove)
      header.append(controls)
      return header
    })
    table.tHead.rows[0].replaceChildren(time, ...headers)

    const rows = []
    const coveredUntil = courts.map(() => practiceStart)
    for (let start = practiceStart; start < practiceEnd; start += practiceStep) {
      const row = element('tr')
      const interval = element('th', '', practiceInterval(start, practiceStep))
      interval.scope = 'row'
      row.append(interval)
      courts.forEach((court, index) => {
        if (start < coveredUntil[index]) return
        const cell = practiceCell(court, index, start, groups, save, redraw)
        coveredUntil[index] = start + cell.rowSpan * practiceStep
        row.append(cell)
      })
      rows.push(row)
    }
    table.tBodies[0].replaceChildren(...rows)
  }

  return render
}
