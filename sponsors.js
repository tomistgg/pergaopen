// Row preferences only. A name is eligible for display only when its Drive file loads.
const sponsorChoices = {
  top: ['Club de Tenis Pergamino', 'Pergamino Open', 'AAT · Tenis Argentino', 'ITF World Tennis Tour'],
  header: ['Rayen Laboratorios', 'Coach', 'Hormixsan', 'Municipalidad de Pergamino',
    'Baños Móviles Pergamino', 'Ezequiel Maderas'],
  green: ['CreaCtivo', 'Man Agro', 'Mutual del Plata Turismo', 'Rayuela', 'Tierra Dorada', 'Barenbrug',
    'Gustavo Laurente Propiedades', 'AFA · Agricultores Federados Argentinos', 'E. Vidaurreta', 'La Fe',
    'Canal Cuatro', 'Berna', 'Robinson Logistics', 'Pinturería Centenario'],
  footer: ['IEB+', 'YPF'],
  bottom: ['Villavicencio', 'SportClub', 'Pax Assistance', 'Sidra 1888', 'Air Europa', 'Mercedes-Benz',
    'Wilson', 'ISUR Energy & Lighting', 'Graficaled', 'Granix'],
}

const defaultSponsors = {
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
  return { ...defaultSponsors, upper, lower }
}

const coverRows = {
  top: [72, 55], header: [138, 55], upper: [241, 53],
  lower: [1120, 53], footer: [1221, 49], bottom: [1292, 38],
}

function drawSponsors(slide) {
  const left = {
    top: ['Club de Tenis Pergamino', 'Pergamino Open', 'AAT · Tenis Argentino'],
    header: sponsorChoices.header.slice(0, 4),
    upper: ['CreaCtivo', 'Gustavo Laurente Propiedades', 'Man Agro', 'AFA · Agricultores Federados Argentinos'],
    lower: ['Mutual del Plata Turismo', 'Rayuela', 'Robinson Logistics'],
    footer: ['IEB+'],
    bottom: sponsorChoices.bottom.slice(0, 5),
  }
  const right = {
    top: ['Pergamino Open', 'ITF World Tennis Tour'],
    header: sponsorChoices.header.slice(3),
    upper: ['Tierra Dorada', 'Barenbrug', 'Berna', 'Canal Cuatro'],
    lower: ['Pinturería Centenario', 'La Fe', 'E. Vidaurreta'],
    footer: ['YPF'],
    bottom: sponsorChoices.bottom.slice(4),
  }
  if (slide === 'cover') {
    return { ...defaultSponsors, upper: [], lower: [] }
  }
  if (slide === 'left') return left
  if (slide === 'right') return right
  return { ...defaultSponsors, upper: [...left.upper, ...right.upper], lower: [...left.lower, ...right.lower] }
}

const uploadedSponsors = new Map()
const preferredNames = new Map(Object.values(sponsorChoices).flat().map(name => [name.toLowerCase(), name]))

function sponsorNames(row) {
  const preferred = defaultSponsors[row].filter(name => uploadedSponsors.has(name))
  const additions = [...uploadedSponsors.keys()].filter(name => !preferred.includes(name))
  additions.sort((a, b) => a.localeCompare(b, 'es'))
  return [...preferred, ...additions]
}

function logoForRow(row, name) {
  const logo = uploadedSponsors.get(name)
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
  function print(color) {
    const mark = document.createElement('canvas')
    mark.width = right - left
    mark.height = bottom - top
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
  const response = await fetch('assets/sponsors/catalog.json', { cache: 'no-cache', signal: AbortSignal.timeout(12000) })
  if (!response.ok) return
  const files = await response.json()
  if (!Array.isArray(files)) return
  const names = new Set()
  const images = await Promise.allSettled(files.map(async ({ name, file }) => {
    if (typeof name !== 'string' || !name || !/^[a-f0-9]{32}\.(png|jpg|webp)$/.test(file)) return
    const image = await loadImage('assets/sponsors/' + file)
    return { name, logo: uploadedLogo(image) }
  }))
  // Match the Drive filename to its preferred row, ignoring case.
  for (const image of images) {
    if (image.status !== 'fulfilled' || !image.value?.logo) continue
    const { name, logo } = image.value
    const key = name.toLowerCase()
    if (names.has(key)) continue
    uploadedSponsors.set(preferredNames.get(key) || name, logo)
    names.add(key)
  }
}

let logosReady

function loadSponsorLogos() {
  logosReady ??= loadUploadedSponsors().catch(() => {
    // When the catalog is unavailable, the player images can still be exported without sponsors.
  })
  return logosReady
}

function drawSponsorRow(ctx, key, names, center, height) {
  if (!names.length) return
  const marks = names.map(name => logoForRow(key, name))
  const gap = Math.min(65, 230 / marks.length)
  const sizes = marks.map(mark => Math.min(1, height / mark.height, 260 / mark.width))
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

function paintSponsors(ctx, card, selection) {
  const row = (key, y, h) => drawSponsorRow(ctx, key, selection[key], y, h)
  const { layout } = card
  if (layout === 'cover') {
    for (const [key, [center, height]] of Object.entries(coverRows)) row(key, center, height)
    return
  }
  if (layout === 'left' || layout === 'right') {
    // The two carousel slides share one tournament emblem across their inside edges.
    const top = selection.top.filter(name => name !== 'Pergamino Open')
    drawSponsorRow(ctx, 'top', top, 48, 47)
    if (selection.top.includes('Pergamino Open')) {
      const brand = logoForRow('top', 'Pergamino Open')
      const [x, y, width, height] = card.emblem
      ctx.drawImage(brand, x, y, width, height)
    }
    row('header', 104, 45)
    row('upper', 162, 50)
    row('lower', 1177, 50)
    row('footer', 1235, 46)
    row('bottom', 1293, 37)
    return
  }

  const court = layout === 'court'
  row('top', court ? 60 : 72, 55)
  row('header', court ? 127 : 138, 55)
  if (court) {
    row('upper', 389, 94)
    row('lower', card.end + 70, Math.min(108, 1170 - card.end))
  } else {
    row('upper', 241, 53)
    row('lower', 1196, 43)
  }
  row('footer', layout === 'opening' ? 1242 : 1221, layout === 'opening' ? 39 : 49)
  row('bottom', court ? 1281 : 1292, 38)
}
