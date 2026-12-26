// Logo bounds in the original cover and court artwork, in poster pixels.
const sponsorArtwork = {
  top: {
    'Club de Tenis Pergamino': [332, 45, 55, 55],
    'Pergamino Open': [406, 47, 55, 52],
    'AAT · Tenis Argentino': [470, 52, 94, 47],
    'ITF World Tennis Tour': [575, 53, 161, 45],
  },
  header: {
    'Rayen Laboratorios': [31, 110, 90, 48],
    'Coach': [188, 118, 85, 41],
    'Hormixsan': [335, 109, 90, 56],
    'Municipalidad de Pergamino': [492, 122, 183, 45],
    'Baños Móviles Pergamino': [740, 126, 118, 41],
    'Ezequiel Maderas': [930, 126, 107, 33],
  },
  green: {
    'CreaCtivo': [31, 617, 132, 88],
    'Man Agro': [803, 623, 249, 72],
    'Mutual del Plata Turismo': [37, 742, 125, 94],
    'Rayuela': [959, 742, 95, 98],
    'Tierra Dorada': [36, 898, 245, 61],
    'Barenbrug': [826, 899, 219, 82],
    'Gustavo Laurente Propiedades': [35, 15, 179, 127],
    'AFA · Agricultores Federados Argentinos': [848, 22, 207, 102],
    'E. Vidaurreta': [37, 175, 195, 73],
    'La Fe': [878, 167, 156, 97],
    'Canal Cuatro': [21, 310, 186, 114],
    'Berna': [851, 325, 177, 72],
    'Robinson Logistics': [31, 472, 136, 68],
    'Pinturería Centenario': [828, 475, 223, 60],
  },
  footer: {
    'IEB+': [381, 1204, 116, 35],
    'YPF': [575, 1204, 120, 48],
  },
  bottom: {
    'Villavicencio': [27, 1274, 50, 36],
    'SportClub': [110, 1280, 98, 21],
    'Pax Assistance': [247, 1278, 53, 33],
    'Sidra 1888': [354, 1273, 63, 37],
    'Air Europa': [452, 1284, 108, 23],
    'Mercedes-Benz': [608, 1273, 39, 39],
    'Wilson': [680, 1284, 86, 24],
    'ISUR Energy & Lighting': [791, 1275, 70, 33],
    'Graficaled': [888, 1273, 88, 37],
    'Granix': [995, 1280, 60, 31],
  },
}

const sponsorChoices = Object.fromEntries(Object.entries(sponsorArtwork).map(([row, logos]) => [row, Object.keys(logos)]))
const allSponsors = {
  top: sponsorChoices.top,
  header: sponsorChoices.header,
  upper: sponsorChoices.green,
  lower: sponsorChoices.green,
  footer: sponsorChoices.footer,
  bottom: sponsorChoices.bottom,
}

function courtSponsors(dayNumber, layout) {
  const upper = sponsorChoices.green.slice(layout * 2, layout * 2 + 2)
  let lower = sponsorChoices.green.slice(6 + layout * 2, 8 + layout * 2)
  if (dayNumber >= 6 && layout < 2) {
    lower = layout === 0
      ? ['Gustavo Laurente Propiedades', 'Tierra Dorada', 'Pinturería Centenario', 'Barenbrug', 'AFA · Agricultores Federados Argentinos']
      : ['E. Vidaurreta', 'Canal Cuatro', 'Robinson Logistics', 'Berna', 'La Fe']
  }
  return { ...allSponsors, upper, lower }
}

function drawSponsors(slide) {
  const left = {
    top: ['Club de Tenis Pergamino', 'AAT · Tenis Argentino'],
    header: sponsorChoices.header.slice(0, 4),
    upper: ['CreaCtivo', 'Gustavo Laurente Propiedades', 'Man Agro', 'AFA · Agricultores Federados Argentinos'],
    lower: ['Mutual del Plata Turismo', 'Rayuela', 'Robinson Logistics'],
    footer: ['IEB+'],
    bottom: sponsorChoices.bottom.slice(0, 5),
  }
  const right = {
    top: ['ITF World Tennis Tour'],
    header: sponsorChoices.header.slice(3),
    upper: ['Tierra Dorada', 'Barenbrug', 'Berna', 'Canal Cuatro'],
    lower: ['Pinturería Centenario', 'La Fe', 'E. Vidaurreta'],
    footer: ['YPF'],
    bottom: sponsorChoices.bottom.slice(4),
  }
  if (slide === 'cover') {
    return { top: allSponsors.top, header: allSponsors.header, footer: allSponsors.footer, bottom: allSponsors.bottom }
  }
  if (slide === 'left') return left
  if (slide === 'right') return right
  return { ...allSponsors, upper: [...left.upper, ...right.upper], lower: [...left.lower, ...right.lower] }
}

// Extract the printed ink once. Both the selector and the exported art use these same marks.
function sponsorLogo(sheet, bounds, green, footer) {
  const [x, y, width, height] = bounds
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  crop(ctx, sheet, x, y, width, height, 0, 0)
  const pixels = ctx.getImageData(0, 0, width, height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const ink = green ? data[i + 1] - data[i] : (footer ? 157 : 175) - data[i + 1]
    data[i] = green ? 8 : 9
    data[i + 1] = green ? 98 : 9
    data[i + 2] = green ? 50 : 9
    data[i + 3] = green ? (ink - 12) * 3.8 : ink * 1.8
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

// The file name is the sponsor's label. Keep the original artwork as the default
// and offer each new mark in either ink color without changing the saved images.
const uploadedSponsors = new Map()

function sponsorNames(row) {
  const additions = [...uploadedSponsors.keys()].filter(name => !sponsorLogos.has(name))
  return [...allSponsors[row], ...additions]
}

function logoForRow(row, name) {
  const logo = uploadedSponsors.get(name)
  if (!logo) return sponsorLogos.get(name)
  return row === 'upper' || row === 'lower' ? logo.green : logo.black
}

function uploadedLogo(image) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 960 / image.width, 960 / image.height)
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const { width, height } = canvas
  const pixels = ctx.getImageData(0, 0, width, height)
  const data = pixels.data
  const transparent = data.some((value, i) => i % 4 === 3 && value < 20)
  let left = width, top = height, right = 0, bottom = 0
  for (let i = 0; i < data.length; i += 4) {
    // Preserve the artwork's alpha mask. Only flatten white paper on opaque uploads.
    if (!transparent) data[i + 3] = 255 - Math.min(data[i], data[i + 1], data[i + 2])
    if (data[i + 3] < 12) continue
    const x = (i / 4) % width
    const y = Math.floor(i / 4 / width)
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x + 1)
    bottom = Math.max(bottom, y + 1)
  }
  if (left >= right || top >= bottom) return null
  ctx.putImageData(pixels, 0, 0)
  const size = Math.min(1, 260 / (right - left), 130 / (bottom - top))
  function print(color) {
    const mark = document.createElement('canvas')
    mark.width = Math.max(1, Math.round((right - left) * size))
    mark.height = Math.max(1, Math.round((bottom - top) * size))
    const ink = mark.getContext('2d')
    ink.drawImage(canvas, left, top, right - left, bottom - top, 0, 0, mark.width, mark.height)
    ink.globalCompositeOperation = 'source-in'
    ink.fillStyle = color
    ink.fillRect(0, 0, mark.width, mark.height)
    return mark
  }
  return { black: print('#090909'), green: print('#086232') }
}

async function loadUploadedSponsors() {
  if (location.protocol === 'file:') return
  const response = await fetch('assets/sponsors/catalog.json', { cache: 'no-cache' })
  if (!response.ok) return
  const files = await response.json()
  if (!Array.isArray(files)) return
  const originals = new Map([...sponsorLogos.keys()].map(name => [name.toLowerCase(), name]))
  const names = new Set()
  const images = await Promise.allSettled(files.map(async ({ name, file }) => {
    if (typeof name !== 'string' || !name || !/^[a-f0-9]{32}\.(png|jpg|webp)$/.test(file)) return
    const image = await loadImage('assets/sponsors/' + file)
    return { name, logo: uploadedLogo(image) }
  }))
  // A Drive file with the same name replaces the original mark in its existing rows.
  for (const image of images) {
    if (image.status !== 'fulfilled' || !image.value?.logo) continue
    const { name, logo } = image.value
    const key = name.toLowerCase()
    if (names.has(key)) continue
    uploadedSponsors.set(originals.get(key) || name, logo)
    names.add(key)
  }
}

let sponsorLogos
let logosReady

function loadSponsorLogos() {
  logosReady ??= prepareSponsorLogos()
  return logosReady
}

async function prepareSponsorLogos() {
  const [cover, sheet] = await Promise.all([loadImage(drawArt['R16-S'][0].src), loadImage(posterArt.sponsors)])
  sponsorLogos = new Map()
  for (const [row, entries] of Object.entries(sponsorArtwork)) {
    const green = row === 'green'
    const footer = row === 'footer' || row === 'bottom'
    for (const [name, bounds] of Object.entries(entries)) {
      sponsorLogos.set(name, sponsorLogo(green ? sheet : cover, bounds, green, footer))
    }
  }
  await loadUploadedSponsors().catch(() => {
    // The original sponsor list remains available offline.
  })
}

// Restore the paper behind baked-in logos. Expand the ink mask to include
// antialiasing and fill it inwards from the surrounding unprinted pixels.
function cleanSponsorBand(ctx, top, bottom) {
  const width = ctx.canvas.width
  const height = bottom - top
  const pixels = ctx.getImageData(0, top, width, height)
  const data = pixels.data
  const mask = new Uint8Array(width * height)
  for (let i = 0; i < mask.length; i++) {
    const red = data[i * 4]
    const green = data[i * 4 + 1]
    if (green >= 158 && (red >= 122 || green - red < 18)) continue
    const x = i % width
    for (let dy = -3; dy <= 3; dy++) {
      const start = i - x + dy * width
      if (start < 0 || start >= mask.length) continue
      mask.fill(1, start + Math.max(0, x - 3), start + Math.min(width, x + 4))
    }
  }

  const erased = mask.slice()
  let pending = []
  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) pending.push(i)
  }
  if (!pending.length) return pixels
  while (pending.length) {
    const next = []
    for (const i of pending) {
      const neighbors = [i - width, i + width]
      if (i % width) neighbors.push(i - 1)
      if (i % width !== width - 1) neighbors.push(i + 1)
      const paper = neighbors.filter(n => n >= 0 && n < mask.length && !mask[n])
      if (!paper.length) {
        next.push(i)
        continue
      }
      for (let c = 0; c < 3; c++) {
        data[i * 4 + c] = paper.reduce((sum, n) => sum + data[n * 4 + c], 0) / paper.length
      }
    }
    if (next.length === pending.length) break
    mask.fill(0)
    for (const i of next) mask[i] = 1
    pending = next
  }
  // Soften the joins in the restored paper without blurring the surrounding artwork.
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  const background = layer.getContext('2d')
  background.putImageData(pixels, 0, 0)
  background.filter = 'blur(3px)'
  background.drawImage(layer, 0, 0)
  const smooth = background.getImageData(0, 0, width, height).data
  for (let i = 0; i < erased.length; i++) {
    if (!erased[i]) continue
    for (let c = 0; c < 3; c++) data[i * 4 + c] = smooth[i * 4 + c]
  }
  return pixels
}

function drawSponsorRow(ctx, key, names, center, height) {
  if (!names.length) return
  const marks = names.map(name => logoForRow(key, name))
  const gap = Math.min(65, 230 / marks.length)
  const sizes = marks.map(mark => Math.min(1, height / mark.height))
  const content = marks.reduce((sum, mark, i) => sum + mark.width * sizes[i], 0)
  const total = content + gap * (marks.length - 1)
  const scale = Math.min(1, (ctx.canvas.width - 60) / total)
  let x = (ctx.canvas.width - total * scale) / 2
  marks.forEach((mark, i) => {
    const w = mark.width * sizes[i] * scale
    const h = mark.height * sizes[i] * scale
    ctx.drawImage(mark, x, center - h / 2, w, h)
    x += w + gap * scale
  })
}

function sameSponsors(a, b) {
  return a.length === b.length && a.every(name => b.includes(name))
}

function paintSponsors(ctx, card, selection, paper = new Map()) {
  function clear(top, bottom) {
    if (!paper.has(top)) paper.set(top, cleanSponsorBand(ctx, top, bottom))
    ctx.putImageData(paper.get(top), 0, top)
  }
  const changed = key => !sameSponsors(card.sponsors[key], selection[key])
  const row = (key, y, h) => drawSponsorRow(ctx, key, selection[key], y, h)
  const { layout } = card
  if (layout === 'left' || layout === 'right') {
    // The original carousel spans two slides. Keep the unedited bands intact and
    // fit complete logos on the current slide when a band is customized.
    if (changed('top') || changed('header') || changed('upper')) {
      clear(10, 201)
      row('top', 48, 47)
      row('header', 104, 45)
      row('upper', 162, 50)
    }
    if (changed('lower') || changed('footer') || changed('bottom')) {
      clear(1140, 1330)
      row('lower', 1177, 50)
      row('footer', 1235, 46)
      row('bottom', 1293, 37)
    }
    return
  }
  const court = layout === 'court'
  if (changed('top')) {
    clear(18, court ? 94 : 104)
    row('top', court ? 60 : 72, 55)
  }
  if (changed('header')) {
    clear(court ? 94 : 104, 172)
    row('header', court ? 127 : 138, 55)
  }
  if (court && changed('upper')) {
    clear(328, card.firstRow - 30)
    row('upper', 389, 94)
  }
  if (court && changed('lower')) {
    clear(card.end, 1190)
    row('lower', card.end + 70, Math.min(108, 1170 - card.end))
  }
  if (layout === 'opening' && changed('upper')) {
    clear(175, 268)
    drawOpeningTitle(ctx, card.doubles, 201)
    row('upper', 241, 53)
  }
  if (layout === 'opening' && (changed('lower') || changed('footer'))) {
    clear(1170, 1264)
    row('lower', 1196, 43)
    row('footer', 1242, 39)
  } else if (changed('footer')) {
    clear(1185, 1256)
    row('footer', 1221, 49)
  }
  if (changed('bottom')) {
    clear(1256, 1316)
    row('bottom', court ? 1281 : 1292, 38)
  }
}
