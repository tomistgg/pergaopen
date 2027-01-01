function drawBracketFlag(ctx, image, right, y, height, width, color, edge) {
  // Preserve a solid pixel at the inner edge of the flag fade.
  drawFlag(ctx, image, right, y, height, width, color, { edge, opacity: 0.62, inset: 1, transparentColor: color + '00' })
}

function drawPlayerName(ctx, names, x, top, height, maxWidth, align) {
  ctx.save()
  ctx.translate(x, top + height * 0.84)
  ctx.scale(0.9, 1)
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#fff'
  ctx.font = 'italic 500 ' + height * 0.9 + 'px "Roboto Condensed"'
  const text = names.join('/').toUpperCase()
  ctx.fillText(text, 0, 0, maxWidth / 0.9)
  // Use the rendered slash position, including compression for long doubles names.
  let split = null
  if (names.length === 2) {
    const total = ctx.measureText(text).width
    const slash = ctx.measureText(names[0].toUpperCase() + '/').width - ctx.measureText('/').width / 2
    split = x + (slash / total - 0.5) * Math.min(maxWidth, total * 0.9)
  }
  ctx.restore()
  return split
}

// Each round uses the original cover and two halves of the Instagram bracket.
// The artwork supplies headings and blank advancement slots. Sponsors come from Drive.
function drawEntry(ctx, team, flags, x, y, width, height) {
  const { colors } = brandOptions[brand]
  const color = colors.gradient ? colors.accent : '#066334'
  const first = team[0].value
  const last = team.at(-1).value
  const flagWidth = Math.round(height * 1.6)
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
  drawBracketFlag(ctx, flags.get(first.flag), false, y, height, flagWidth, color, x)
  drawBracketFlag(ctx, flags.get(last.flag), true, y, height, flagWidth, color, x + width)

  const names = team.length === 1 ? [first.name] : team.map(field => field.value.family)
  const split = drawPlayerName(ctx, names, x + width / 2, y, height, width - flagWidth * 1.25, 'center')
  Object.assign(team[0], { x, y, width: split ? split - x : width, height })
  if (split) Object.assign(team[1], { x: split, y, width: x + width - split, height })
}

// Extract the printed bracket before adding player flags. The light photographic
// background belongs to Pergamino and the dark ink includes the advancement slots.
function drawBrandBracket(ctx, image) {
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, 1080, 1350)
  const data = pixels.data
  const [red, green, blue] = brandOptions[brand].colors.ink.slice(1).match(/../g).map(hex => parseInt(hex, 16))
  for (let i = 0; i < data.length; i += 4) {
    const ink = Math.max(0, (170 - data[i]) * 1.65)
    data[i] = red
    data[i + 1] = green
    data[i + 2] = blue
    data[i + 3] = ink
  }
  ctx.putImageData(pixels, 0, 0)
  ctx.save()
  ctx.globalCompositeOperation = 'destination-over'
  drawBrandPaper(ctx)
  ctx.restore()
}

async function makeDrawPoster(template, matches, roundName, event) {
  const ctx = posterCanvas()
  if (brandOptions[brand].colors.gradient && !template.rows) {
    await Promise.all([
      document.fonts.load('italic 900 96px Kanit'),
      document.fonts.load('italic 500 68px "Roboto Condensed"'),
      document.fonts.load('700 32px "DM Sans"'),
    ])
    drawBrandPaper(ctx)
    drawBrandHeading(ctx, roundName.toUpperCase(), event.toUpperCase(), 620)
    ctx.font = '700 32px "DM Sans"'
    ctx.fillText(venue.city.toUpperCase() + ' · ' + venue.grades, 540, 738, 960)
    return ctx
  }
  const image = await loadImage(template.src)
  if (brandOptions[brand].colors.gradient) drawBrandBracket(ctx, image)
  else ctx.drawImage(image, 0, 0)
  if (template.rows) {
    const [x, width, height, ...positions] = template.rows
    const teams = matches.flat()
    const flags = await playerFlags(teams.flat().map(field => field.value))
    await document.fonts.load('italic 500 54px "Roboto Condensed"')
    teams.forEach((team, index) => drawEntry(ctx, team, flags, x, positions[index], width, height))
  }
  return ctx
}

// Opening rounds use one full bracket, with the two halves facing inwards.
function drawOpeningPaper(ctx, cover, title) {
  if (brandOptions[brand].colors.gradient) drawBrandPaper(ctx)
  else drawOpeningBackground(ctx, cover)
  ctx.fillStyle = brandOptions[brand].colors.gradient ? brandOptions[brand].colors.ink : '#090909'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = 'italic 700 33px "Roboto Condensed"'
  ctx.fillText(title.toUpperCase(), 540, 201, 990)
}

function drawOpeningBackground(ctx, cover) {
  crop(ctx, cover, 0, 0, 1080, 178, 0, 0)
  ctx.drawImage(cover, 0, 178, 1080, 342, 0, 178, 1080, 522)
  // Blend the clubhouse into the green mural across the middle of the bracket.
  ctx.save()
  const fade = ctx.createLinearGradient(0, 500, 0, 700)
  fade.addColorStop(0, 'black')
  fade.addColorStop(1, 'transparent')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 1080, 700)
  ctx.globalCompositeOperation = 'destination-over'
  ctx.drawImage(cover, 0, 760, 1080, 410, 0, 500, 1080, 670)
  ctx.restore()
  crop(ctx, cover, 0, 1170, 1080, 180, 0, 1170)
}

function drawBranches(ctx, edge, direction, centers) {
  let points = centers
  let x = edge
  ctx.strokeStyle = brandOptions[brand].colors.ink
  ctx.fillStyle = ctx.strokeStyle
  ctx.lineWidth = 2.5
  while (points.length > 1) {
    const next = []
    const joint = x + direction * 16
    for (let i = 0; i < points.length; i += 2) {
      const first = points[i]
      const second = points[i + 1]
      ctx.beginPath()
      ctx.moveTo(x, first)
      ctx.lineTo(joint, first)
      ctx.lineTo(joint, second)
      ctx.lineTo(x, second)
      ctx.stroke()
      ctx.fillRect(joint - 3.5, first - 3.5, 7, 7)
      ctx.fillRect(joint - 3.5, second - 3.5, 7, 7)
      next.push((first + second) / 2)
    }
    points = next
    x = joint
  }
  ctx.beginPath()
  ctx.moveTo(x, points[0])
  ctx.lineTo(540, points[0])
  ctx.stroke()
}

function drawOpeningEntry(ctx, team, flags, x, y, width, height) {
  const row = height / team.length
  const tag = team[0].original.tag
  const flagWidth = Math.round(row * 1.6)
  const nameInset = flagWidth + 4
  const { colors } = brandOptions[brand]
  const color = colors.gradient ? colors.accent : '#087740'
  const gradient = ctx.createLinearGradient(x + flagWidth, y, x + width, y)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, colors.ink)
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)

  ctx.save()
  const nameWidth = width - nameInset - (tag ? 68 : 16)
  team.forEach((field, index) => {
    const player = field.value
    const top = y + Math.round(index * row)
    const bottom = y + Math.round((index + 1) * row)
    drawBracketFlag(ctx, flags.get(player.flag), false, top, bottom - top, flagWidth, color, x)
    drawPlayerName(ctx, [player.family], x + nameInset, top, row, nameWidth, 'left')
    Object.assign(field, { x, y: top, width, height: bottom - top })
  })
  if (tag) {
    ctx.fillStyle = '#fff'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'right'
    ctx.font = 'italic 500 23px "Roboto Condensed"'
    ctx.fillText('(' + tag + ')', x + width - 15, y + height / 2 + 1)
  }
  ctx.restore()
}

async function makeOpeningDraw(matches, card) {
  const cover = brandOptions[brand].colors.gradient ? null : await loadImage(drawArt['R16-S'][0].src)
  const flags = await playerFlags(matches.flat(2).map(field => field.value))
  await Promise.all([
    document.fonts.load('italic 500 41px "Roboto Condensed"'),
    document.fonts.load('italic 700 33px "Roboto Condensed"'),
  ])
  const ctx = posterCanvas()
  const doubles = card.doubles
  drawOpeningPaper(ctx, cover, card.drawTitle)

  const width = 429
  const height = doubles ? 91 : 45
  const perSide = matches.length
  const gap = doubles ? 20 : 10
  const midpointGap = doubles ? 10 : 14
  const positions = Array.from({ length: perSide }, (_, index) =>
    279 + index * (height + gap) + (index >= perSide / 2 ? midpointGap : 0))
  if (card.pairings || !Number.isInteger(Math.log2(perSide))) {
    matches.forEach((match, index) => {
      drawOpeningEntry(ctx, match[0], flags, 31, positions[index], width, height)
      drawOpeningEntry(ctx, match[1], flags, 620, positions[index], width, height)
    })
    return ctx
  }
  const centers = positions.map(y => y + height / 2)
  const teams = matches.flat()
  for (const [side, x] of [31, 620].entries()) {
    positions.forEach((y, index) => {
      drawOpeningEntry(ctx, teams[side * perSide + index], flags, x, y, width, height)
    })
    drawBranches(ctx, side ? x : x + width, side ? -1 : 1, centers)
  }
  return ctx
}
