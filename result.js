// Results stay in the published tournament data. Gallery files live only in this tab.
const resultPhotos = new Map()
const resultPhoto = { x: 88, y: 90, width: 914, height: 710 }
const resultFooter = { result: [1262, 94] }

function resultTeams(match) {
  const winner = match.result?.winner ?? 0
  return [match.teams[winner], match.teams[1 - winner]]
}

function resultRound(match) {
  const labels = copy[lang]
  const event = { WS: 'Singles', WD: labels.doubles, WSQ: labels.qualifying }[match.event]
  const round = match.round.startsWith('QR') ? 'R' + match.round.slice(2) : labels.rounds[match.round]
  return [event, round, match.status].filter(Boolean).join(' · ')
}

function resultScore(match) {
  if (!match.result) return copy[lang].resultPending
  return match.result.sets.map(([a, b, tie]) => a + '–' + b + (tie == null ? '' : '(' + tie + ')')).join(' ')
}

function createResultSelector(venue, selected, update) {
  const matches = venue.days.flatMap(day => day.courts.flatMap(court => court.matches))
  const selector = byId('result-choice')
  let number = Number(selected)
  if (!Number.isInteger(number) || number < 1 || number > matches.length) number = matches.length

  function choose() {
    const labels = copy[lang]
    const buttons = matches.map((match, index) => {
      const button = pickerChoice('', () => {
        number = index + 1
        update()
      })
      button.classList.add('result-option')
      button.setAttribute('aria-pressed', index + 1 === number)
      button.append(element('span', '', describePairing(resultTeams(match))),
        element('small', '', resultRound(match) + ' · ' + resultScore(match)))
      return button
    }).reverse()
    showPicker(labels.chooseMatch, buttons, {
      searchable: true, searchLabel: labels.findMatch, emptyLabel: labels.noMatches,
    })
  }

  selector.onclick = choose
  return {
    get number() { return number },
    cards() {
      const match = matches[number - 1]
      selector.disabled = !match
      if (!match) return []
      const title = describePairing(resultTeams(match))
      selector.textContent = title
      selector.setAttribute('aria-label', copy[lang].chooseMatch + ' · ' + title)
      return [{
        title, match, layout: 'result', sponsors: { result: [] },
        key: ['pergaopen', venue.source, 'result'].join('/'),
        filename: [brand, venue.city, 'result', number].join('-').toLowerCase().replaceAll(' ', '-') + '.png',
        alt: [venue.city, resultRound(match), title, resultScore(match)].join(' · '),
        createImage: () => makeResultPoster(match, resultPhotos.get(match)),
      }]
    },
  }
}

async function loadResultPhoto(file) {
  const url = URL.createObjectURL(file)
  const image = new Image()
  try {
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Keep the crop in original image pixels so the editor and export use the same rectangle.
function resultCrop(image, zoom = 1, centerX = image.naturalWidth / 2, centerY = image.naturalHeight / 2) {
  const scale = zoom * Math.max(resultPhoto.width / image.naturalWidth, resultPhoto.height / image.naturalHeight)
  const width = resultPhoto.width / scale
  const height = resultPhoto.height / scale
  return {
    zoom, width, height,
    x: Math.max(0, Math.min(centerX - width / 2, image.naturalWidth - width)),
    y: Math.max(0, Math.min(centerY - height / 2, image.naturalHeight - height)),
  }
}

function drawResultPhoto(ctx, image, crop, x, y) {
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, x, y, resultPhoto.width, resultPhoto.height)
  ctx.restore()
}

function editResultPhoto(image, initial, apply) {
  const labels = copy[lang]
  const dialog = byId('photo-editor')
  const canvas = byId('photo-crop')
  const zoom = byId('photo-zoom')
  canvas.width = resultPhoto.width
  canvas.height = resultPhoto.height
  const ctx = canvas.getContext('2d')
  let crop = initial

  function show(next) {
    crop = next
    zoom.value = crop.zoom
    drawResultPhoto(ctx, image, crop, 0, 0)
  }

  function move(dx, dy, factor = 1) {
    const bounds = canvas.getBoundingClientRect()
    const level = Math.max(Number(zoom.min), Math.min(Number(zoom.max), crop.zoom * factor))
    const centerX = crop.x + crop.width * (0.5 - dx / bounds.width)
    const centerY = crop.y + crop.height * (0.5 - dy / bounds.height)
    show(resultCrop(image, level, centerX, centerY))
  }

  // Pointer capture keeps a drag active even when the pointer leaves the frame.
  const pointers = new Map()
  canvas.onpointerdown = event => {
    if (event.button !== 0 || pointers.size >= 2) return
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, event)
  }
  canvas.onlostpointercapture = event => pointers.delete(event.pointerId)
  canvas.onpointermove = event => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    pointers.set(event.pointerId, event)
    const dx = event.clientX - previous.clientX
    const dy = event.clientY - previous.clientY
    if (pointers.size === 1) {
      move(dx, dy)
      return
    }
    const other = [...pointers.values()].find(point => point !== event)
    const start = Math.hypot(previous.clientX - other.clientX, previous.clientY - other.clientY)
    const distance = Math.hypot(event.clientX - other.clientX, event.clientY - other.clientY)
    move(dx / 2, dy / 2, start ? distance / start : 1)
  }

  canvas.onkeydown = event => {
    const steps = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
    if (!steps[event.key]) return
    event.preventDefault()
    move(...steps[event.key])
  }
  zoom.oninput = () => move(0, 0, Number(zoom.value) / crop.zoom)
  byId('photo-title').textContent = labels.adjustPhoto
  byId('photo-help').textContent = labels.photoHelp
  canvas.setAttribute('aria-label', labels.adjustPhoto)
  byId('photo-close').setAttribute('aria-label', labels.close)
  byId('photo-close').onclick = () => dialog.close()
  byId('photo-reset').textContent = labels.reset
  byId('photo-reset').onclick = () => show(resultCrop(image))
  byId('photo-apply').textContent = labels.apply
  byId('photo-apply').onclick = async () => {
    dialog.inert = true
    try {
      await apply(crop)
      dialog.close()
    } catch {
      window.alert(labels.photoError)
    } finally {
      dialog.inert = false
    }
  }
  dialog.onclose = () => {
    if (dialog.open) return
    canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = canvas.onkeydown = null
    zoom.oninput = byId('photo-reset').onclick = byId('photo-apply').onclick = null
    dialog.onclose = null
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  show(crop)
  dialog.showModal()
}

function drawResultFlag(ctx, flag, x, y, w, h) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 5)
  ctx.clip()
  ctx.imageSmoothingQuality = 'high'
  paintFlag(ctx, flag, x, y, w, h)
  ctx.restore()
  ctx.strokeStyle = '#0000001f'
  ctx.lineWidth = 1
  ctx.stroke()
}

function drawResultTeam(ctx, team, flags, match, row, colors) {
  const y = 966 + row * 120
  const winner = row === 0 && Boolean(match.result)
  ctx.fillStyle = winner ? colors.tint : '#ffffff'
  ctx.fillRect(62, y, 956, 94)
  ctx.strokeStyle = colors.line
  ctx.lineWidth = 3
  ctx.strokeRect(62, y, 956, 94)
  const doubles = team.length === 2
  const font = winner ? 800 : 500
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  team.forEach((player, index) => {
    const center = y + (doubles ? 26 + index * 42 : 47)
    const w = doubles ? 39 : 58
    const h = doubles ? 26 : 38
    drawResultFlag(ctx, flags.get(player.flag), 88, center - h / 2, w, h)
    const name = player.name.toUpperCase()
    const x = 88 + w + 16
    const width = 752 - x
    const size = doubles ? 34 : 54
    ctx.font = 'italic ' + font + ' ' + size + 'px "Roboto Condensed"'
    const fitted = Math.min(size, size * width / ctx.measureText(name).width)
    ctx.font = 'italic ' + font + ' ' + fitted + 'px "Roboto Condensed"'
    ctx.fillStyle = colors.ink
    ctx.fillText(name, x, center + 2, width)
  })

  ctx.textAlign = 'center'
  for (let i = 0; i < 3; i++) {
    const x = 774 + i * 80
    ctx.fillStyle = colors.line
    ctx.fillRect(x, y + 18, 2, 58)
    const set = match.result?.sets[i]
    const tie = set && set[row] < set[1 - row] ? set[2] : null
    ctx.fillStyle = colors.ink
    ctx.font = 'italic ' + font + ' 54px "Roboto Condensed"'
    ctx.fillText(set?.[row] ?? '–', x + (tie == null ? 40 : 30), y + 49, 64)
    if (tie != null) {
      ctx.font = 'italic 600 23px "Roboto Condensed"'
      ctx.fillText(tie, x + 57, y + 29, 32)
    }
  }
}

async function makeResultPoster(match, photo) {
  const wtarg = brand === 'wtarg'
  const colors = wtarg
    ? { ink: '#0a3366', line: '#75aadb', tint: '#c4ddf4', paper: '#f8fafc' }
    : { ink: '#075332', line: '#65a27d', tint: '#c8e7d4', paper: '#f5f8f4' }
  const [flags, logo] = await Promise.all([
    playerFlags(match.teams.flat()), loadImage(brandOptions[brand].logo),
    document.fonts.load('italic 800 54px "Roboto Condensed"'),
    document.fonts.load('italic 500 54px "Roboto Condensed"'),
  ])
  const ctx = posterCanvas()
  ctx.fillStyle = colors.paper
  ctx.fillRect(0, 0, 1080, 1350)
  // The tennis ball seams sit behind the frame and the scores.
  ctx.save()
  ctx.strokeStyle = colors.line
  ctx.globalAlpha = 0.13
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(540, 562, 718, 0, 2 * Math.PI)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(145, -30)
  ctx.bezierCurveTo(145, 460, 1100, 455, 1060, 1120)
  ctx.moveTo(20, 40)
  ctx.bezierCurveTo(-20, 690, 935, 665, 935, 1200)
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = colors.line
  ctx.lineWidth = 2
  ctx.strokeRect(62, 64, 956, 762)
  if (photo) {
    drawResultPhoto(ctx, await loadResultPhoto(photo.file), photo.crop, resultPhoto.x, resultPhoto.y)
  } else {
    ctx.fillStyle = colors.tint
    ctx.fillRect(resultPhoto.x, resultPhoto.y, resultPhoto.width, resultPhoto.height)
  }

  ctx.fillStyle = colors.ink
  ctx.font = 'italic 700 34px "Roboto Condensed"'
  ctx.textBaseline = 'middle'
  const country = venue.source.split('/').at(-5).toUpperCase()
  const heading = venue.grades + ' ' + venue.city + ' (' + country + ') · ' + resultRound(match)
  ctx.fillText(heading.toUpperCase(), 62, 898, 840)
  const size = 94
  ctx.save()
  ctx.beginPath()
  ctx.arc(971, 898, size / 2, 0, Math.PI * 2)
  ctx.clip()
  if (wtarg) ctx.drawImage(logo, 40, 42, 240, 240, 924, 851, size, size)
  else ctx.drawImage(logo, 924, 851, size, size)
  ctx.restore()
  resultTeams(match).forEach((team, row) => drawResultTeam(ctx, team, flags, match, row, colors))
  return ctx
}

function addResultPhotoPicker(frame, actions, card, update) {
  const labels = copy[lang]
  const file = element('input', 'result-file')
  file.type = 'file'
  file.accept = 'image/*'
  file.hidden = true
  const area = element('button', 'result-photo')
  const change = element('button', 'result-photo-button', labels.changePhoto)
  const adjust = element('button', 'result-photo-button', labels.adjustPhoto)
  const { x, y, width, height } = resultPhoto
  area.style.left = x / 1080 * 100 + '%'
  area.style.top = y / 1350 * 100 + '%'
  area.style.width = width / 1080 * 100 + '%'
  area.style.height = height / 1350 * 100 + '%'

  function label() {
    const hasPhoto = resultPhotos.has(card.match)
    change.hidden = adjust.hidden = !hasPhoto
    area.setAttribute('aria-label', hasPhoto ? labels.adjustPhoto : labels.addPhoto)
    area.textContent = hasPhoto ? '' : '+ ' + labels.addPhoto
  }

  async function edit(photo) {
    try {
      const image = await loadResultPhoto(photo.file)
      if (!frame.isConnected || byId('photo-editor').open) return
      editResultPhoto(image, photo.crop || resultCrop(image), async crop => {
        const previous = resultPhotos.get(card.match)
        resultPhotos.set(card.match, { file: photo.file, crop })
        try {
          await update()
          label()
        } catch (error) {
          if (previous) resultPhotos.set(card.match, previous)
          else resultPhotos.delete(card.match)
          throw error
        }
      })
    } catch {
      window.alert(labels.photoError)
    }
  }

  change.onclick = () => file.click()
  adjust.onclick = () => edit(resultPhotos.get(card.match))
  area.onclick = () => resultPhotos.has(card.match) ? adjust.click() : change.click()
  file.onchange = () => {
    const selected = file.files[0]
    if (!selected) return
    file.value = ''
    edit({ file: selected })
  }
  label()
  frame.append(area, file)
  actions.prepend(change, adjust)
}
