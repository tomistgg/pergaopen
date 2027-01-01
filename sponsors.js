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
  const preferred = (defaultSponsors[row] || []).filter(name => uploadedSponsors.has(name))
  const additions = [...uploadedSponsors.keys()].filter(name => !preferred.includes(name))
  additions.sort((a, b) => a.localeCompare(b, 'es'))
  return [...preferred, ...additions]
}

function logoForRow(row, name) {
  const { badge, colors } = brandOptions[brand]
  if (badge && row === 'top' && name === 'Pergamino Open') return badge
  if (row === 'road') return uploadedSponsors.get(name).print(colors.tint)
  const colored = row === 'upper' || row === 'lower' || row === 'result'
  return uploadedSponsors.get(name).print(colored ? colors.accent : '#090909')
}

function uploadedLogo(image) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 960 / image.width, 960 / image.height)
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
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
  const prints = new Map()
  function print(color) {
    if (prints.has(color)) return prints.get(color)
    const mark = document.createElement('canvas')
    mark.width = right - left + 1
    mark.height = bottom - top + 1
    const ink = mark.getContext('2d')
    ink.drawImage(canvas, -left, -top)
    ink.globalCompositeOperation = 'source-in'
    ink.fillStyle = color
    ink.fillRect(0, 0, mark.width, mark.height)
    prints.set(color, mark)
    return mark
  }
  return { print }
}

async function loadUploadedSponsors() {
  const published = 'https://tomistgg.github.io/pergaopen/assets/sponsors/'
  let directory = location.protocol === 'file:' ? published : 'assets/sponsors/'
  const options = { cache: 'no-cache', signal: AbortSignal.timeout(12000) }
  let response = await fetch(directory + 'catalog.json', options)
  // The Drive sync creates the catalog only in the published site.
  if (response.status === 404 && directory !== published) {
    directory = published
    response = await fetch(directory + 'catalog.json', options)
  }
  if (!response.ok) return
  const files = await response.json()
  if (!Array.isArray(files)) return
  const names = new Set()
  const images = await Promise.allSettled(files.map(async ({ name, file }) => {
    if (typeof name !== 'string' || !name || !/^[a-f0-9]{32}\.(png|jpg|webp)$/.test(file)) return
    const image = await loadImage(directory + file)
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

async function loadBrandBadge(key) {
  const options = brandOptions[key]
  const { logo, logoCrop } = posterBrand(key)
  const image = await loadImage(logo)
  if (options.badge) return
  const badge = document.createElement('canvas')
  badge.width = badge.height = 240
  const ctx = badge.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  drawBrandLogo(ctx, image, logoCrop, 0, 0, badge.width)
  options.badge = badge
}

function loadSponsorLogos() {
  logosReady ??= loadUploadedSponsors().catch(() => {
    // When the catalog is unavailable, the player images can still be exported without sponsors.
  })
  if (brand === 'pergaopen') return logosReady
  return Promise.all([logosReady, loadBrandBadge(brand)])
}

function drawSponsorRow(ctx, key, names, center, height, left = 30, available = ctx.canvas.width - 60) {
  const marks = names.map(name => logoForRow(key, name))
  const { badge } = brandOptions[brand]
  if (badge && key === 'top' && !marks.includes(badge)) marks.unshift(badge)
  if (!marks.length) return
  const sizes = marks.map(mark => Math.min(1, height / mark.height, 260 / mark.width))
  const content = marks.reduce((sum, mark, i) => sum + mark.width * sizes[i], 0)
  // Use the available space for the artwork before shrinking a crowded row.
  const gaps = marks.length - 1
  const gap = gaps ? Math.min(65, 230 / marks.length, Math.max(24, (available - content) / gaps)) : 0
  const total = content + gap * gaps
  const scale = Math.min(1, available / total)
  let x = left + (available - total * scale) / 2
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  marks.forEach((mark, i) => {
    const w = mark.width * sizes[i] * scale
    const h = mark.height * sizes[i] * scale
    // Keep fine lettering on whole pixels, especially for marks drawn at their native size.
    const left = Math.round(x)
    const top = Math.round(center - h / 2)
    ctx.drawImage(mark, left, top, Math.max(1, Math.round(w)), Math.max(1, Math.round(h)))
    x += w + gap * scale
  })
  ctx.restore()
}

function sameSponsors(a, b) {
  return a.length === b.length && a.every(name => b.includes(name))
}

function paintSponsors(ctx, card, selection) {
  const row = (key, y, h) => drawSponsorRow(ctx, key, selection[key], y, h)
  const { layout } = card
  if (layout === 'road') {
    const [center, height] = roadHeader.road
    const names = selection.road
    if (names.length <= 3) {
      drawSponsorRow(ctx, 'road', names, center, height, 580, 460)
    } else {
      const split = Math.ceil(names.length / 2)
      drawSponsorRow(ctx, 'road', names.slice(0, split), center - height / 4, height / 2 - 8, 580, 460)
      drawSponsorRow(ctx, 'road', names.slice(split), center + height / 4, height / 2 - 8, 580, 460)
    }
    return
  }
  if (layout === 'result') {
    row('result', ...resultFooter.result)
    return
  }
  const split = layout === 'left' || layout === 'right'
  const { badge } = brandOptions[brand]
  if (badge && !selection.top.length && !selection.header.length) {
    // The site emblem occupies the two empty header rows.
    const size = split ? 106 : 132
    ctx.drawImage(badge, (1080 - size) / 2, 15, size, size)
  } else {
    if (split && !badge) {
      drawSponsorRow(ctx, 'top', selection.top.filter(name => name !== 'Pergamino Open'), 48, 47)
    } else {
      row('top', split ? 48 : layout === 'court' ? 60 : 72, split ? 47 : 55)
    }
    row('header', split ? 104 : layout === 'court' ? 127 : 138, split ? 45 : 55)
  }
  if (layout === 'cover') {
    for (const [key, [center, height]] of Object.entries(coverRows)) {
      if (key !== 'top' && key !== 'header') row(key, center, height)
    }
    return
  }
  if (split) {
    // The two carousel slides share one tournament emblem across their inside edges.
    if (!badge && selection.top.includes('Pergamino Open')) {
      const emblem = logoForRow('top', 'Pergamino Open')
      const [x, y, width, height] = card.emblem
      ctx.save()
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(emblem, x, y, width, height)
      ctx.restore()
    }
    row('upper', 162, 50)
    row('lower', 1177, 50)
    row('footer', 1235, 46)
    row('bottom', 1293, 37)
    return
  }

  const court = layout === 'court'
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
