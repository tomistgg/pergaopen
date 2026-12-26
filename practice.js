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

function practiceTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0')
  return hours + (minutes % 60 ? ':30' : ':00')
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
      const button = pickerChoice('', () => select({ type: 'match', teams }))
      button.append(practiceMatchLabel(teams))
      choices.push(button)
    }
  }
  showPicker(labels.match, choices)
}

function chooseParticipant(players, index, anchor, select) {
  const labels = copy[lang]
  const options = [pickerChoice('COACH', () => select('COACH'))]
  options[0].setAttribute('aria-pressed', players[index] === 'COACH')
  for (const [key, player] of roster) {
    const button = pickerChoice(player.name, () => select(key))
    button.prepend(playerFlag(player.flag))
    button.setAttribute('aria-pressed', players[index] === key)
    button.disabled = players.includes(key) && players[index] !== key
    options.push(button)
  }
  const count = players.filter(Boolean).length
  const action = players[index] && count > 2 ? { label: labels.remove, run: () => select(null) } : null
  showPicker(labels.training, options, { searchable: true, action, anchor })
}

function practiceCell(court, courtIndex, start, interval, groups, save) {
  const labels = copy[lang]
  const cell = element('td')
  const title = () => (court.name || labels.court + ' ' + (courtIndex + 1)) + ' · ' + interval
  const stored = () => court.slots[start]

  function commit(value) {
    delete court.drafts[start]
    if (value) court.slots[start] = value
    else delete court.slots[start]
    save()
    render(value)
  }

  function chooseActivity() {
    const options = [
      pickerChoice(labels.match, () => choosePracticeMatch(groups, commit)),
      pickerChoice(labels.training, () => {
        if (stored()?.type === 'training' || court.drafts[start]) return
        court.drafts[start] = { type: 'training', players: Array(4).fill(null) }
        render(court.drafts[start])
      }),
      pickerChoice(labels.maintenance, () => commit({ type: 'maintenance' })),
    ]
    const action = stored() ? { label: labels.clearCell, run: () => commit(null) } : null
    showPicker(title(), options, { action })
  }

  function renderTraining(players) {
    const count = players.filter(Boolean).length
    const bar = element('div', 'training-bar')
    const activity = element('button', '', labels.training)
    activity.onclick = chooseActivity
    bar.append(activity)
    if (count < 2) {
      bar.append(element('span', '', '2–4'))
      const cancel = element('button', '', labels.cancel)
      cancel.onclick = () => {
        delete court.drafts[start]
        render(stored())
      }
      bar.append(cancel)
    }
    const grid = element('div', 'training-grid')
    players.forEach((key, index) => {
      const player = roster.get(key)
      const button = element('button', 'training-position', player?.name || key || '+')
      if (player) button.prepend(playerFlag(player.flag))
      button.setAttribute('aria-label', title() + ' · ' + (index + 1) + ' · ' + (player?.name || key || labels.training))
      button.onclick = () => chooseParticipant(players, index, button, value => {
        const next = players.slice()
        next[index] = value
        const training = { type: 'training', players: next }
        if (next.filter(Boolean).length >= 2) commit(training)
        else {
          court.drafts[start] = training
          render(training)
        }
      })
      grid.append(button)
    })
    cell.replaceChildren(bar, grid)
  }

  function render(value) {
    if (value?.type === 'training') {
      renderTraining(value.players)
      return
    }
    const button = element('button', 'practice-slot')
    button.onclick = chooseActivity
    if (value?.type === 'maintenance') {
      button.classList.add('maintenance')
      button.textContent = labels.maintenance
    } else if (value?.type === 'match') {
      button.append(practiceMatchLabel(value.teams))
    }
    button.setAttribute('aria-label', [title(), button.textContent].filter(Boolean).join(' · '))
    cell.replaceChildren(button)
  }
  cell.onclick = event => {
    if (event.target === cell) chooseActivity()
  }
  render(court.drafts[start] || stored())
  return cell
}

function createPractice(venue, draws) {
  const key = ['pergaopen', venue.source, 'practice'].join('/')
  const newCourt = (name = '', slots = {}) => ({ name, slots, drafts: {} })
  let courts = [newCourt()]
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved) && saved.every(court =>
      typeof court === 'string' || (typeof court?.name === 'string' && court.slots && typeof court.slots === 'object'))) {
      // The first version stored only the court names.
      courts = saved.map(court => typeof court === 'string' ? newCourt(court) : newCourt(court.name, court.slots))
    }
  } catch {
    // The practice table still works when storage is disabled.
  }

  function save() {
    try {
      const data = courts.map(({ name, slots }) => ({ name, slots }))
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      // Keep the current table in memory.
    }
  }

  function render() {
    const labels = copy[lang]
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

    const groups = practiceMatchGroups(venue, draws, iso(day))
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
        const occupied = Object.keys(court.slots).length || Object.keys(court.drafts).length
        if (occupied && !window.confirm(labels.confirmDeleteCourt(name()))) return
        courts.splice(index, 1)
        save()
        render()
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
    for (let start = 7 * 60; start < 22 * 60; start += 30) {
      const row = element('tr')
      const interval = element('th', '', practiceTime(start) + ' – ' + practiceTime(start + 30))
      interval.scope = 'row'
      const cells = courts.map((court, index) => practiceCell(court, index, start, interval.textContent, groups, save))
      row.append(interval, ...cells)
      rows.push(row)
    }
    table.tBodies[0].replaceChildren(...rows)
  }

  byId('add-court').onclick = () => {
    courts.push(newCourt())
    save()
    render()
    const input = byId('practice').querySelector('th:last-child input')
    input.focus()
    input.scrollIntoView({ block: 'nearest', inline: 'end' })
  }
  return render
}
