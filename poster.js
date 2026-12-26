// The artwork sheets contain the original header, court sponsors, paper and lettering.
// Keeping them local also allows a browser to export the card when opened from disk.
const artworkImages = new Map()

function loadImage(source) {
  if (!artworkImages.has(source)) {
    const image = new Image()
    image.src = source
    artworkImages.set(source, image.decode().then(() => image))
  }
  return artworkImages.get(source)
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
      loadImage(posterArt.sponsors),
      document.fonts.load('italic 300 38px "Roboto Condensed"'),
      document.fonts.load('italic 900 24px "Kanit"'),
    ]).then(([paper, sponsors]) => ({
      paper, sponsors,
      start: lettering(sponsors, 0, 1836, 91, 27),
      next: lettering(sponsors, 100, 1836, 187, 23),
      before: lettering(sponsors, 295, 1836, 195, 22),
      rest: lettering(sponsors, 495, 1836, 390, 20),
      versus: lettering(sponsors, 905, 1836, 70, 66, true),
      courts: [
        lettering(sponsors, 0, 1904, 257, 27),
        lettering(sponsors, 266, 1904, 142, 27),
        lettering(sponsors, 417, 1904, 151, 27),
        lettering(sponsors, 574, 1904, 151, 27),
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

function sponsorMarks(sheet, y, height) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = height
  const ctx = canvas.getContext('2d')
  crop(ctx, sheet, 0, y, 1080, height, 0, 0)
  const pixels = ctx.getImageData(0, 0, 1080, height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    // The logos use green ink. Keep their outlines and let the existing paper show through.
    const green = data[i + 1] - data[i]
    data[i + 3] = green > 14 ? (240 - data[i]) * 2 : 0
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

function drawPaper(ctx, art, dayNumber, layout, end) {
  const { paper, sponsors } = art
  const early = dayNumber <= 2
  crop(ctx, paper, 0, 885 + (dayNumber - 1) * 328, 1080, 328, 0, 0)
  crop(ctx, paper, 0, 0, 1080, 885, 0, 465)
  if (dayNumber === 1) {
    const upper = 600 + layout * 128
    crop(ctx, sponsors, 0, upper, 1080, 128, 0, 328)
    ctx.drawImage(sponsors, 0, upper + 126, 1080, 2, 0, 456, 1080, 9)
  } else if (dayNumber === 2) {
    crop(ctx, sponsors, 0, 1932 + layout * 140, 1080, 140, 0, 328)
  } else {
    crop(ctx, paper, 0, 3181 + layout * 138, 1080, 138, 0, 328)
  }
  if (early) crop(ctx, sponsors, 0, 1374, 1080, 182, 0, 1168)
  const combined = dayNumber >= 6 && layout < 2
  let offset = layout * 150
  let height = 150
  if (combined) {
    offset = 1112 + layout * 131
    height = 131
  } else if (early && layout < 2) {
    offset = 1556 + layout * 138
    height = 138
  }
  if (end === 1030) {
    crop(ctx, sponsors, 0, offset, 1080, height, 0, end)
  } else {
    ctx.drawImage(sponsorMarks(sponsors, offset, height), 0, end)
  }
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

function drawFlag(ctx, image, right, y, height, width, green, options = {}) {
  const { edge = right ? 1045 : 30, opacity = 0.68, inset = 0, transparentColor = 'transparent' } = options
  const x = right ? edge - width : edge
  ctx.globalAlpha = opacity
  paintFlag(ctx, image, x, y, width, height)
  ctx.globalAlpha = 1
  const gradient = ctx.createLinearGradient(x + inset, 0, x + width - inset, 0)
  gradient.addColorStop(right ? 1 : 0, transparentColor)
  gradient.addColorStop(right ? 0 : 1, green)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)
}

function drawTeam(ctx, team, flags, right, top, height, green) {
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
    drawFlag(ctx, flags.get(player.flag), right, y, size, flagWidth, green)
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

async function playerFlags(players) {
  // Pergamino uses a plain white flag for players competing without a national flag.
  const codes = new Set(players.map(player => player.flag))
  const visible = [...codes].filter(code => code !== 'ru' && code !== 'by' && Object.hasOwn(posterArt.flags, code))
  return new Map(await Promise.all(visible.map(async code => [code, await loadImage(posterArt.flags[code])])))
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

async function makePoster(court, dayNumber) {
  const art = await loadPosterArt()
  const flags = await playerFlags(court.matches.flatMap(match => match.teams.flat()))
  const ctx = posterCanvas()
  const rows = rowPositions(court.matches.length, dayNumber)
  const last = rows.at(-1)
  const layout = courtLayout(court.name)
  const sponsors = courtSponsorLayout(court, dayNumber)
  const green = dayNumber <= 2 ? '#3b6639' : '#096232'
  drawPaper(ctx, art, dayNumber, sponsors, last.top + last.height)
  court.matches.forEach((match, index) => {
    const { top, height } = rows[index]
    const scale = index === 0 || height > 120 ? 1 : Math.min(0.95, height / 96)
    drawTiming(ctx, art, match, top, scale)
    if (!index) drawCourtName(ctx, art, court.name, layout, top, scale)
    ctx.fillStyle = green
    ctx.fillRect(30, top, 1015, height)
    drawTeam(ctx, match.teams[0], flags, false, top, height, green)
    drawTeam(ctx, match.teams[1], flags, true, top, height, green)
    const size = height * 0.60
    ctx.drawImage(art.versus, 538 - size * 0.53, top + (height - size) / 2, size * 1.06, size)
  })
  return ctx
}
