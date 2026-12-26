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
  function teamLabel(team) {
    const side = element('span', 'practice-team')
    for (const part of team.split(/( \/ | OR )/)) {
      const player = roster.get(part.toLowerCase())
      if (player) {
        const name = element('span', 'match-player', part)
        name.prepend(playerFlag(player.flag))
        side.append(name)
      } else if (part === ' OR ') {
        side.append(element('span', 'match-or', part))
      } else {
        side.append(part)
      }
    }
    return side
  }
  label.append(teamLabel(teams[0]), element('span', 'versus', ' vs '), teamLabel(teams[1]))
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
    const button = element(save ? 'button' : 'div', 'practice-slot')
    if (save) {
      button.type = 'button'
      button.onclick = open
    }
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
    if (save && value) {
      const clear = practiceRemove('clear-slot', labels.clearCell + ' · ' + title(), () => commit(null))
      cell.append(clear)
    }
  }
  if (stored()?.duration > practiceStep) cell.rowSpan = stored().duration / practiceStep
  render(stored())
  return cell
}

const practiceApi = 'https://pergaopen-practice.schiter-tomas.workers.dev'

function practiceRemove(className, title, action) {
  const button = element('button', className, '×')
  button.type = 'button'
  button.title = title
  button.setAttribute('aria-label', title)
  button.onclick = action
  return button
}

function watchPractice(url, receive, disconnected) {
  let socket
  let stopped = false
  let connected = false

  async function refresh() {
    try {
      const result = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
      if (!result.ok) throw new Error()
      const snapshot = await result.json()
      if (!stopped) receive(snapshot)
    } catch {
      if (!stopped && !connected) disconnected()
    }
  }

  function connect() {
    socket = new WebSocket(url.replace(/^http/, 'ws'))
    socket.onmessage = event => {
      if (stopped) return
      connected = true
      receive(JSON.parse(event.data))
    }
    socket.onclose = () => { connected = false }
  }

  connect()
  refresh()
  // Keep the table current on networks that block WebSockets.
  const retry = setInterval(() => {
    if (connected) return
    if (socket.readyState === WebSocket.CLOSED) connect()
    refresh()
  }, 5000)

  return () => {
    stopped = true
    clearInterval(retry)
    socket.close()
  }
}

function createPractice(venue, draws, legacyDate) {
  const key = ['pergaopen', venue.source, 'practice'].join('/')
  const tournament = venue.source.split('/').at(-3)
  const days = new Map()
  const login = byId('practice-login')
  const code = byId('practice-code')
  const logout = byId('practice-logout')
  const importButton = byId('import-practice')
  const add = byId('add-court')
  const practice = byId('practice')
  const status = byId('practice-status')
  let day
  let stopWatching
  let token
  let sessionTimer
  let loginError

  function localSchedule(date) {
    try {
      const data = localStorage.getItem(key + '/' + date)
      const saved = JSON.parse(data ?? (date === legacyDate ? localStorage.getItem(key) : null))
      if (!Array.isArray(saved) || !saved.length) return null
      return saved.map(court => {
        if (typeof court === 'string') return { name: court, slots: {} }
        for (const [start, slot] of Object.entries(court.slots)) {
          if (slot.type === 'training') {
            slot.players = trainingParticipants(slot.players)
            if (!slot.players.length) delete court.slots[start]
          }
          if (slot.type === 'match') {
            const duration = slot.duration || practiceStep
            slot.duration = Number.isInteger(duration) && duration > 0 && duration % practiceStep === 0
              ? Math.min(duration, availableMatchMinutes(court, Number(start))) : practiceStep
          }
        }
        return court
      })
    } catch {
      return null
    }
  }

  function showStatus() {
    const labels = copy[lang]
    const problem = loginError || day.error
    let state = token ? 'editing' : 'readOnly'
    if (day.saving) state = 'saving'
    else if (!day.courts) state = 'loading'
    else if (token && day.revision) state = 'saved'
    if (problem) state = problem
    status.textContent = labels[state]
    status.classList.toggle('error', Boolean(problem))
    status.hidden = state === 'editing'
    logout.disabled = day.saving
  }

  function lock(error) {
    clearTimeout(sessionTimer)
    token = null
    loginError = error
    if (day) redraw()
  }

  login.onsubmit = async event => {
    event.preventDefault()
    const submit = login.querySelector('button')
    submit.disabled = true
    loginError = null
    showStatus()
    try {
      const result = await fetch(practiceApi + '/unlock', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.value }), signal: AbortSignal.timeout(10000),
      })
      if (result.ok) {
        const session = await result.json()
        token = session.token
        sessionTimer = setTimeout(() => lock('expired'), session.expires - Date.now())
      } else {
        loginError = result.status === 401 ? 'invalidCode' : result.status === 429 ? 'tooManyAttempts' : 'disconnected'
      }
    } catch {
      loginError = 'disconnected'
    } finally {
      code.value = ''
      submit.disabled = false
      if (day) redraw()
    }
  }
  logout.onclick = () => lock()
  code.oninput = () => {
    loginError = null
    showStatus()
  }

  function receive(target, snapshot) {
    if (snapshot.revision <= target.revision) return
    if (target.saving) {
      // A broadcast can arrive before the HTTP response for our own edit.
      if (!target.incoming || snapshot.revision > target.incoming.revision) target.incoming = snapshot
      return
    }
    target.revision = snapshot.revision
    target.courts = snapshot.courts
    if (target === day) redraw()
  }

  async function save(target) {
    target.error = null
    target.changed = true
    importButton.hidden = true
    if (target.saving) return
    target.saving = true
    showStatus()
    // Send rapid edits in sequence, using the revision confirmed by the previous write.
    try {
      while (target.changed) {
        target.changed = false
        const result = await fetch(target.url, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ revision: target.revision, courts: target.courts }),
          signal: AbortSignal.timeout(10000),
        })
        if (result.status === 401) lock('expired')
        if (result.status === 409) {
          target.error = 'conflict'
          target.incoming = await result.json()
          break
        }
        if (!result.ok) throw new Error()
        target.revision = (await result.json()).revision
      }
    } catch {
      target.error = 'failedSave'
    }
    target.saving = false
    const incoming = target.incoming
    target.incoming = null
    if (target.error) {
      target.revision = -1
      target.courts = null
      if (target === day) watch()
    }
    if (incoming) receive(target, incoming)
    if (target === day) showStatus()
  }

  function watch() {
    stopWatching?.()
    const target = day
    stopWatching = watchPractice(target.url, snapshot => {
      if (target.error === 'disconnected') {
        target.error = null
        showStatus()
      }
      receive(target, snapshot)
    }, () => {
      target.error = 'disconnected'
      showStatus()
    })
    redraw()
  }

  add.onclick = () => {
    if (!token || !day?.courts) return
    day.courts.push({ name: '', slots: {} })
    save(day)
    redraw()
    const input = practice.querySelector('th:last-child input')
    input.focus({ preventScroll: true })
    input.scrollIntoView({ block: 'nearest', inline: 'end' })
  }

  function redraw() {
    const labels = copy[lang]
    const target = day
    const courts = target.courts
    const editing = Boolean(token && courts)
    const saveDay = editing ? () => save(target) : null
    const table = practice.querySelector('table')
    if (byId('order-picker').open) byId('order-picker').close()
    login.hidden = Boolean(token)
    code.placeholder = labels.editCode
    code.setAttribute('aria-label', labels.editCode)
    logout.hidden = !token
    logout.textContent = labels.logout
    add.hidden = !editing
    add.textContent = '+ ' + labels.addCourt
    const local = editing && target.revision === 0 && !target.saving && localSchedule(target.date)
    importButton.hidden = !local
    importButton.textContent = labels.importPractice
    importButton.onclick = () => {
      if (!local || !window.confirm(labels.confirmImport(target.date))) return
      target.courts = local
      saveDay()
      redraw()
    }
    showStatus()
    practice.hidden = !courts?.length
    byId('empty').hidden = courts?.length !== 0
    byId('empty').textContent = editing ? labels.noCourts : labels.noSchedule
    if (!courts?.length) {
      table.tHead.rows[0].replaceChildren()
      table.tBodies[0].replaceChildren()
      return
    }

    const groups = editing ? practiceMatchGroups(venue, draws, target.date) : []
    table.style.setProperty('--court-count', courts.length)
    const time = element('th', '', labels.time)
    time.scope = 'col'
    if (courts.length > 1) {
      // On phones the sticky time column stays visible while courts scroll horizontally.
      const arrow = (text, label, direction) => {
        const button = element('button', 'court-arrow', text)
        button.type = 'button'
        button.setAttribute('aria-label', label)
        button.onclick = () => {
          const width = table.tHead.rows[0].cells[1].getBoundingClientRect().width
          const index = Math.round(practice.scrollLeft / width)
          const next = (index + direction + courts.length) % courts.length
          practice.scrollTo({ left: next * width, behavior: 'smooth' })
        }
        return button
      }
      time.prepend(arrow('‹', labels.previous, -1))
      time.append(arrow('›', labels.next, 1))
    }
    const headers = courts.map((court, index) => {
      const header = element('th')
      header.scope = 'col'
      const placeholder = labels.court + ' ' + (index + 1)
      const name = () => court.name.trim() || placeholder
      if (!editing) {
        header.append(element('span', 'court-name', name()))
        return header
      }
      const input = element('input')
      input.type = 'text'
      input.maxLength = 80
      input.placeholder = placeholder
      input.setAttribute('aria-label', labels.courtName + ' ' + (index + 1))
      input.value = court.name
      const remove = practiceRemove('delete-court', labels.deleteCourt + ' · ' + name(), () => {
        if (Object.keys(court.slots).length && !window.confirm(labels.confirmDeleteCourt(name()))) return
        courts.splice(index, 1)
        saveDay()
        redraw()
        const remaining = table.querySelectorAll('.delete-court')
        const next = remaining[Math.min(index, courts.length - 1)] || add
        next.focus({ preventScroll: true })
      })
      input.onkeydown = event => {
        if (event.key === 'Enter') input.blur()
      }
      input.onchange = () => {
        court.name = input.value
        remove.title = labels.deleteCourt + ' · ' + name()
        remove.setAttribute('aria-label', remove.title)
        saveDay()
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
        const cell = practiceCell(court, index, start, groups, saveDay, redraw)
        coveredUntil[index] = start + cell.rowSpan * practiceStep
        row.append(cell)
      })
      rows.push(row)
    }
    table.tBodies[0].replaceChildren(...rows)
  }

  return date => {
    if (day?.date === date) {
      if (day) redraw()
      return
    }
    day = null
    if (!date) {
      stopWatching?.()
      stopWatching = null
      code.value = ''
      for (const node of [login, logout, importButton, add, status, practice]) node.hidden = true
      return
    }
    if (!days.has(date)) {
      days.set(date, { date, url: practiceApi + '/practice/' + tournament + '/' + date, revision: -1 })
    }
    day = days.get(date)
    watch()
  }
}
