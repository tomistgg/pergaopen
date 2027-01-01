// Gallery files live only in this tab, keyed by the match or the singles player.
const posterPhotos = new Map()
const resultPhoto = { x: 88, y: 90, width: 914, height: 710 }
const resultFooter = { result: [1262, 94] }

function resultTeams(match) {
  const winner = match.result?.winner ?? 0
  return [match.teams[winner], match.teams[1 - winner]]
}

function resultRound(match) {
  const labels = copy[lang]
  const event = { WS: 'Singles', WD: labels.doubles, WSQ: labels.qualifying }[match.event]
  const round = matchRoundName(match.round)
  return [event, round, match.status].filter(Boolean).join(' · ')
}

function resultScore(match, player = match.result?.winner) {
  if (!match.result) return copy[lang].resultPending
  return (match.result.sets || []).map(([a, b, tie]) => {
    const score = player === match.result.winner ? a + '–' + b : b + '–' + a
    return score + (tie == null ? '' : '(' + tie + ')')
  }).join(' ')
}

function createResultSelector(venue, selected, update) {
  const matches = venue.matches
  const selector = byId('result-choice')
  const keys = matches.map(match => match.key || drawMatchKey(match))
  let number = keys.indexOf(selected) + 1 || Number(selected)
  if (!Number.isInteger(number) || number < 1 || number > matches.length) {
    number = matches.findLastIndex(match => match.result) + 1 || matches.length
  }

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
    get selected() { return keys[number - 1] },
    cards() {
      const match = matches[number - 1]
      selector.disabled = !match
      if (!match) {
        selector.hidden = true
        return []
      }
      const title = describePairing(resultTeams(match))
      selector.textContent = title
      selector.setAttribute('aria-label', copy[lang].chooseMatch + ' · ' + title)
      const photoKey = venue.key + '/result/' + keys[number - 1]
      return [{
        title, photo: { key: photoKey, frame: resultPhoto }, layout: 'result', sponsors: { result: [] },
        key: ['pergaopen', venue.source, 'result'].join('/'),
        filename: [brand, venue.city, 'result', number].join('-').toLowerCase().replaceAll(' ', '-') + '.png',
        alt: [venue.city, resultRound(match), title, resultScore(match)].join(' · '),
        createImage: () => makeResultPoster(match, posterPhotos.get(photoKey)),
      }]
    },
  }
}

async function loadPhoto(file) {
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
function photoCrop(image, frame, zoom = 1, centerX = image.naturalWidth / 2, centerY = image.naturalHeight / 2) {
  const scale = zoom * Math.max(frame.width / image.naturalWidth, frame.height / image.naturalHeight)
  const width = frame.width / scale
  const height = frame.height / scale
  return {
    zoom, width, height,
    x: Math.max(0, Math.min(centerX - width / 2, image.naturalWidth - width)),
    y: Math.max(0, Math.min(centerY - height / 2, image.naturalHeight - height)),
  }
}

function drawPhoto(ctx, image, crop, frame) {
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, frame.x, frame.y, frame.width, frame.height)
  frame.overlay?.(ctx)
  ctx.restore()
}

function editPhoto(image, frame, initial, apply) {
  const labels = copy[lang]
  const dialog = byId('photo-editor')
  const canvas = byId('photo-crop')
  const zoom = byId('photo-zoom')
  canvas.width = frame.width
  canvas.height = frame.height
  dialog.classList.toggle('portrait', frame.height > frame.width)
  const ctx = canvas.getContext('2d')
  let crop = initial

  function show(next) {
    crop = next
    zoom.value = crop.zoom
    drawPhoto(ctx, image, crop, { ...frame, x: 0, y: 0 })
  }

  function move(dx, dy, factor = 1) {
    const bounds = canvas.getBoundingClientRect()
    const level = Math.max(Number(zoom.min), Math.min(Number(zoom.max), crop.zoom * factor))
    const centerX = crop.x + crop.width * (0.5 - dx / bounds.width)
    const centerY = crop.y + crop.height * (0.5 - dy / bounds.height)
    show(photoCrop(image, frame, level, centerX, centerY))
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
  byId('photo-reset').onclick = () => show(photoCrop(image, frame))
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

function drawPlayerFlag(ctx, flag, x, y, w, h) {
  // Scale WTARG's half-pixel border at 18px wide to the poster's resolution.
  const border = Math.max(1, Math.round(w / 36))
  const left = Math.round(x)
  const top = Math.round(y)
  ctx.save()
  ctx.fillStyle = '#000'
  ctx.fillRect(left, top, w, h)
  ctx.imageSmoothingQuality = 'high'
  paintFlag(ctx, flag, left + border, top + border, w - 2 * border, h - 2 * border)
  ctx.restore()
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
    drawPlayerFlag(ctx, flags.get(player.flag), 88, center - h / 2, w, h)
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
  const { colors, logo, logoCrop } = posterBrand(brand)
  const [flags, image] = await Promise.all([
    playerFlags(match.teams.flat()), loadImage(logo),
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
    drawPhoto(ctx, await loadPhoto(photo.file), photo.crop, resultPhoto)
  } else {
    ctx.fillStyle = colors.tint
    ctx.fillRect(resultPhoto.x, resultPhoto.y, resultPhoto.width, resultPhoto.height)
  }

  ctx.fillStyle = colors.ink
  ctx.font = 'italic 700 34px "Roboto Condensed"'
  ctx.textBaseline = 'middle'
  const heading = venue.grades + ' ' + venue.city + ' · ' + resultRound(match)
  ctx.fillText(heading.toUpperCase(), 62, 898, 840)
  drawBrandLogo(ctx, image, logoCrop, 924, 851, 94)
  resultTeams(match).forEach((team, row) => drawResultTeam(ctx, team, flags, match, row, colors))
  return ctx
}

function addPhotoPicker(frame, actions, card, update) {
  const labels = copy[lang]
  const file = element('input', 'result-file')
  file.type = 'file'
  file.accept = 'image/*'
  file.hidden = true
  const area = element('button', 'result-photo')
  area.classList.toggle('road-photo', card.layout === 'road')
  const change = element('button', 'result-photo-button', labels.changePhoto)
  const adjust = element('button', 'result-photo-button', labels.adjustPhoto)
  const { key, frame: bounds, area: hitArea = bounds } = card.photo
  const { x, y, width, height } = hitArea
  area.style.left = x / 1080 * 100 + '%'
  area.style.top = y / 1350 * 100 + '%'
  area.style.width = width / 1080 * 100 + '%'
  area.style.height = height / 1350 * 100 + '%'

  function label() {
    const hasPhoto = posterPhotos.has(key)
    change.hidden = adjust.hidden = !hasPhoto
    area.setAttribute('aria-label', hasPhoto ? labels.adjustPhoto : labels.addPhoto)
    area.textContent = hasPhoto ? '' : '+ ' + labels.addPhoto
  }

  async function edit(photo) {
    try {
      const image = await loadPhoto(photo.file)
      if (!frame.isConnected || byId('photo-editor').open) return
      editPhoto(image, bounds, photo.crop || photoCrop(image, bounds), async crop => {
        const previous = posterPhotos.get(key)
        posterPhotos.set(key, { file: photo.file, crop })
        try {
          await update()
          label()
        } catch (error) {
          if (previous) posterPhotos.set(key, previous)
          else posterPhotos.delete(key)
          throw error
        }
      })
    } catch {
      window.alert(labels.photoError)
    }
  }

  change.onclick = () => file.click()
  adjust.onclick = () => edit(posterPhotos.get(key))
  area.onclick = () => posterPhotos.has(key) ? adjust.click() : change.click()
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
