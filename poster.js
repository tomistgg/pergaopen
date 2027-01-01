// The artwork sheets contain the original headers, paper and lettering.
// Keeping them local also allows a browser to export the card when opened from disk.
const artworkImages = new Map()

function loadImage(source) {
  if (!artworkImages.has(source)) {
    const image = new Image()
    if (source.startsWith('https://')) image.crossOrigin = 'anonymous'
    image.src = source
    artworkImages.set(source, image.decode().then(() => image))
  }
  return artworkImages.get(source)
}

function posterBrand(key) {
  const options = brandOptions[key]
  // Local image URLs can taint the canvas and prevent a PNG export.
  if (location.protocol === 'file:') return { ...options, logo: brandArt[key], logoCrop: null }
  return options
}

function drawBrandLogo(ctx, image, logoCrop, x, y, size) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2)
  ctx.clip()
  if (logoCrop) ctx.drawImage(image, ...logoCrop, x, y, size, size)
  else ctx.drawImage(image, x, y, size, size)
  ctx.restore()
}

function crop(ctx, image, x, y, width, height, left, top) {
  ctx.drawImage(image, x, y, width, height, left, top, width, height)
}

// Remove the paper tint from the original printed labels so they can be placed over any row.
function lettering(sheet, x, y, width, height, white = false) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  crop(ctx, sheet, x, y, width, height, 0, 0)
  const pixels = ctx.getImageData(0, 0, width, height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const intensity = data[i + 1]
    data[i] = data[i + 1] = data[i + 2] = white ? 255 : 0
    data[i + 3] = white ? (intensity - 100) * 1.65 : (208 - intensity) * 1.23
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

const loadPosterArt = (() => {
  let ready
  return () => {
    ready ??= Promise.all([
      loadImage(posterArt.paper),
      loadImage(posterArt.labels),
      document.fonts.load('italic 300 38px "Roboto Condensed"'),
      document.fonts.load('italic 500 74px "Roboto Condensed"'),
      document.fonts.load('italic 900 24px "Kanit"'),
    ]).then(([paper, labels]) => ({
      paper,
      start: lettering(labels, 0, 0, 91, 27),
      next: lettering(labels, 100, 0, 187, 23),
      before: lettering(labels, 295, 0, 195, 22),
      rest: lettering(labels, 495, 0, 390, 20),
      versus: lettering(labels, 905, 0, 70, 66, true),
      courts: [
        lettering(labels, 0, 68, 257, 27),
        lettering(labels, 266, 68, 142, 27),
        lettering(labels, 417, 68, 151, 27),
        lettering(labels, 574, 68, 151, 27),
      ],
    }))
    return ready
  }
})()

function courtLayout(name) {
  if (name === 'Center Court') return 0
  if (name === 'Court 1') return 1
  if (name === 'Court 6') return 2
  return 3
}

function drawBrandPaper(ctx) {
  const { colors } = brandOptions[brand]
  const gradient = ctx.createLinearGradient(0, 0, 0, 1350)
  gradient.addColorStop(0, colors.paper)
  gradient.addColorStop(0.55, colors.gradient[0])
  gradient.addColorStop(1, colors.gradient[1])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1080, 1350)
  // Faint court markings sit behind the match rows and sponsor artwork.
  ctx.save()
  ctx.translate(540, 1200)
  ctx.rotate(-0.18)
  ctx.strokeStyle = '#ffffff52'
  ctx.lineWidth = 9
  ctx.strokeRect(-470, -195, 940, 390)
  ctx.strokeRect(-470, -146, 940, 292)
  ctx.strokeRect(-253, -146, 506, 292)
  ctx.beginPath()
  ctx.moveTo(-253, 0)
  ctx.lineTo(253, 0)
  ctx.moveTo(0, -195)
  ctx.lineTo(0, 195)
  ctx.stroke()
  ctx.restore()
  ctx.fillStyle = colors.line
  ctx.fillRect(0, 0, 1080, 8)
  ctx.fillStyle = colors.ink
  ctx.fillRect(0, 1342, 1080, 8)
}

function drawBrandHeading(ctx, title, subtitle, y) {
  ctx.textAlign = 'center'
  ctx.fillStyle = brandOptions[brand].colors.ink
  ctx.font = 'italic 900 96px Kanit'
  ctx.fillText(title, 540, y, 1000)
  ctx.fillStyle = brandOptions[brand].colors.accent
  ctx.font = 'italic 500 68px "Roboto Condensed"'
  ctx.fillText(subtitle, 540, y + 67, 960)
}

function drawPaper(ctx, paper, dayNumber, printedDay) {
  if (brandOptions[brand].colors.gradient) {
    drawBrandPaper(ctx)
    drawBrandHeading(ctx, 'PROGRAMACIÓN', 'DÍA ' + printedDay, 244)
    return
  }
  const header = 885 + (Math.min(dayNumber, 7) - 1) * 328
  crop(ctx, paper, 0, header, 1080, 328, 0, 0)
  if (printedDay !== dayNumber || dayNumber > 7) {
    // Replace only the printed digit, keeping the day's original paper and match layout.
    const digit = ctx.getImageData(572, 257, 46, 63)
    const { data, width } = digit
    for (let y = 0; y < digit.height; y++) {
      const row = y * width * 4
      for (let x = 1; x < width - 1; x++) {
        const offset = row + x * 4
        // Blend the edges of the paper through the dark ink, preserving the lighter texture.
        const ink = Math.min(1, Math.max(0, (210 - data[offset + 1]) / 40))
        const shade = data[row] + (data[row + (width - 1) * 4] - data[row]) * x / (width - 1)
        for (let c = 0; c < 3; c++) data[offset + c] += (shade - data[offset + c]) * ink
      }
    }
    ctx.putImageData(digit, 572, 257)
    ctx.fillStyle = '#090909'
    ctx.font = 'italic 500 74px "Roboto Condensed"'
    ctx.textAlign = 'center'
    ctx.fillText(String(printedDay), 594, 316, 34)
  }
  crop(ctx, paper, 0, 3181, 1080, 138, 0, 328)
  crop(ctx, paper, 0, 0, 1080, 885, 0, 465)
  if (dayNumber <= 2) crop(ctx, paper, 0, 3319, 1080, 182, 0, 1168)
}

function rowPositions(count, dayNumber) {
  if (dayNumber === 1 && count <= 3) {
    return Array.from({ length: count }, (_, i) => ({ top: 484 + i * 199, height: 147 }))
  }
  const height = count <= 4 ? 109 : Math.floor(531 / count) - 19
  return Array.from({ length: count }, (_, i) => ({
    top: count <= 4 ? [499, 636, 773, 921][i] : 499 + i * (height + 19),
    height,
  }))
}

function paintFlag(ctx, image, x, y, width, height) {
  if (image) {
    ctx.drawImage(image, x, y, width, height)
  } else {
    ctx.fillStyle = '#fff'
    ctx.fillRect(x, y, width, height)
  }
}

function drawFlag(ctx, image, right, y, height, width, color, options = {}) {
  const { edge = right ? 1045 : 30, opacity = 0.68, inset = 0, transparentColor = 'transparent' } = options
  const x = right ? edge - width : edge
  ctx.globalAlpha = opacity
  paintFlag(ctx, image, x, y, width, height)
  ctx.globalAlpha = 1
  const gradient = ctx.createLinearGradient(x + inset, 0, x + width - inset, 0)
  gradient.addColorStop(right ? 1 : 0, transparentColor)
  gradient.addColorStop(right ? 0 : 1, color)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)
}

function drawTeam(ctx, team, flags, right, top, height, color) {
  const doubles = team.length === 2
  const size = height / team.length
  const inset = height > 120 ? 143 : 114
  const x = right ? 1076 - inset : inset
  const maxWidth = 468 - inset
  const flagWidth = doubles ? 70 : height > 120 ? 225 : 125
  ctx.textAlign = right ? 'right' : 'left'
  ctx.textBaseline = 'alphabetic'
  team.forEach((player, index) => {
    const y = top + index * size
    drawFlag(ctx, flags.get(player.flag), right, y, size, flagWidth, color)
    const family = player.family || player.name.split(' ').at(-1)
    const first = player.name.slice(0, -family.length).trim()
    ctx.fillStyle = '#fff'
    ctx.save()
    ctx.translate(x, 0)
    ctx.scale(0.90, 1)
    ctx.font = 'italic 300 ' + size * (doubles ? 0.45 : 0.35) + 'px "Roboto Condensed"'
    ctx.fillText(first.toUpperCase(), 0, y + size * 0.40, maxWidth / 0.90)
    ctx.font = 'italic 500 ' + size * (doubles ? 0.52 : 0.46) + 'px "Roboto Condensed"'
    ctx.fillText(family.toUpperCase(), 0, y + size * 0.82, maxWidth / 0.90)
    ctx.restore()
  })
}

function drawTiming(ctx, art, match, top, scale) {
  const { timing, time } = match
  const label = timing === 'restTba' ? art.rest : art[timing]
  const height = label.height * scale
  const left = 30
  const y = top - height - 2
  ctx.drawImage(label, left, y, label.width * scale, height)
  if (!time) return
  const clock = timing === 'before' ? time.replace(/:00$/, '') : time
  const text = timing === 'rest' ? ' · NO ANTES DE LAS ' + clock + ' HS' : clock + ' HS'
  ctx.fillStyle = '#090909'
  const size = timing === 'start' ? 25 : 19
  ctx.font = 'italic 900 ' + size * scale + 'px Kanit'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(text, left + (label.width + 6) * scale, top - 7 * scale, 660 - label.width * scale)
}

function drawCourtName(ctx, art, name, layout, top, scale) {
  const label = art.courts[layout]
  if (layout !== 3 || name === 'Court 4') {
    ctx.drawImage(label, 1055 - label.width * scale, top - 27 * scale - 2, label.width * scale, 27 * scale)
    return
  }
  const text = name === 'TBA' ? 'CANCHA POR CONFIRMAR' : name.replace('Court', 'Cancha').toUpperCase()
  ctx.fillStyle = '#090909'
  ctx.font = 'italic 900 ' + 25 * scale + 'px Kanit'
  ctx.textAlign = 'right'
  ctx.fillText(text, 1051, top - 7 * scale, 350)
}

function countryImage(code) {
  if (!/^[a-z]{2}$/.test(code)) return ''
  return posterArt.flags[code] || 'https://purecatamphetamine.github.io/country-flag-icons/3x2/' + code.toUpperCase() + '.svg'
}

function flagSource(code) {
  // Pergamino uses a plain white flag for players competing without a national flag.
  if (code === 'ru' || code === 'by') return ''
  return countryImage(code)
}

async function playerFlags(players, source = flagSource) {
  const codes = new Set(players.map(player => player.flag).filter(source))
  return new Map(await Promise.all([...codes].map(async code => [code, await loadImage(source(code)).catch(() => null)])))
}

function posterCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  return canvas.getContext('2d')
}

function exportPoster(ctx) {
  return new Promise((resolve, reject) => {
    ctx.canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image export failed')), 'image/png')
  })
}

function courtSponsorLayout(court, dayNumber) {
  return dayNumber === 2 && court.name === 'Court 4' ? 2 : courtLayout(court.name)
}

async function makePoster(court, dayNumber, printedDay = dayNumber) {
  const art = await loadPosterArt()
  const flags = await playerFlags(court.matches.flatMap(match => match.teams.flat()))
  const ctx = posterCanvas()
  const rows = rowPositions(court.matches.length, dayNumber)
  const layout = courtLayout(court.name)
  const { colors } = brandOptions[brand]
  const color = colors.gradient ? colors.accent : dayNumber <= 2 ? '#3b6639' : '#096232'
  drawPaper(ctx, art.paper, dayNumber, printedDay)
  court.matches.forEach((match, index) => {
    const { top, height } = rows[index]
    const scale = index === 0 || height > 120 ? 1 : Math.min(0.95, height / 96)
    drawTiming(ctx, art, match, top, scale)
    if (!index) drawCourtName(ctx, art, court.name, layout, top, scale)
    ctx.fillStyle = color
    ctx.fillRect(30, top, 1015, height)
    drawTeam(ctx, match.teams[0], flags, false, top, height, color)
    drawTeam(ctx, match.teams[1], flags, true, top, height, color)
    const size = height * 0.60
    ctx.drawImage(art.versus, 538 - size * 0.53, top + (height - size) / 2, size * 1.06, size)
  })
  return ctx
}
