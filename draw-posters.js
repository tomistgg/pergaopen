function drawBracketFlag(ctx, image, right, y, height, width, green, edge) {
  // Leave one fully green pixel at the inner edge and blend through transparent green.
  drawFlag(ctx, image, right, y, height, width, green, { edge, opacity: 0.62, inset: 1, transparentColor: green + '00' })
}

function drawPlayerName(ctx, text, x, top, height, maxWidth, align) {
  ctx.save()
  ctx.translate(x, top + height * 0.84)
  ctx.scale(0.9, 1)
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#fff'
  ctx.font = 'italic 500 ' + height * 0.9 + 'px "Roboto Condensed"'
  ctx.fillText(text.toUpperCase(), 0, 0, maxWidth / 0.9)
  ctx.restore()
}

// Each round uses the original cover and two halves of the Instagram bracket.
// The original artwork supplies the sponsors, headings and blank advancement slots.
function drawEntry(ctx, team, flags, x, y, width, height) {
  const green = '#066334'
  const first = team[0]
  const last = team.at(-1)
  const flagWidth = Math.round(height * 1.6)
  ctx.fillStyle = green
  ctx.fillRect(x, y, width, height)
  drawBracketFlag(ctx, flags.get(first.flag), false, y, height, flagWidth, green, x)
  drawBracketFlag(ctx, flags.get(last.flag), true, y, height, flagWidth, green, x + width)

  const text = team.length === 1 ? first.name : team.map(player => player.family).join('/')
  drawPlayerName(ctx, text, x + width / 2, y, height, width - flagWidth * 1.25, 'center')
}

async function makeDrawPoster(template, matches) {
  const image = await loadImage(template.src)
  const ctx = posterCanvas()
  ctx.drawImage(image, 0, 0)
  if (template.rows) {
    const [x, width, height, ...positions] = template.rows
    const teams = matches.flat()
    const flags = await playerFlags(teams.flat())
    await document.fonts.load('italic 500 54px "Roboto Condensed"')
    teams.forEach((team, index) => drawEntry(ctx, team, flags, x, positions[index], width, height))
  }
  return exportPoster(ctx)
}

// Opening rounds use one full bracket, with the two halves facing inwards.
function drawOpeningPaper(ctx, cover, left, right, doubles) {
  // Keep the original sponsors and clubhouse photograph above and below the draw.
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

  const topLeft = sponsorMarks(left, 50, 80)
  const topRight = sponsorMarks(right, 50, 80)
  ctx.drawImage(topLeft, 65, 0, 430, 80, 24, 200, 247, 46)
  ctx.drawImage(topRight, 565, 0, 450, 80, 800, 200, 256, 46)
  const bottomLeft = sponsorMarks(left, 1220, 100)
  const bottomRight = sponsorMarks(right, 1220, 100)
  ctx.drawImage(bottomLeft, 62, 0, 285, 100, 26, 1179, 266, 93)
  ctx.drawImage(bottomRight, 660, 0, 357, 100, 754, 1179, 300, 84)

  ctx.fillStyle = '#090909'
  ctx.textAlign = 'center'
  ctx.font = 'italic 700 33px "Roboto Condensed"'
  ctx.fillText(doubles ? 'DOBLES' : 'MAIN DRAW - SINGLES', 540, 206)
  ctx.font = 'italic 900 56px Kanit'
  ctx.fillText(doubles ? 'OCTAVOS DE FINAL' : 'RONDA DE 32', 540, 259, 510)
}

function drawBranches(ctx, edge, direction, centers) {
  let points = centers
  let x = edge
  ctx.strokeStyle = '#075332'
  ctx.fillStyle = '#075332'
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
  const tag = team[0].tag
  const flagWidth = Math.round(row * 1.6)
  const nameInset = flagWidth + 4
  const green = '#087740'
  const gradient = ctx.createLinearGradient(x + flagWidth, y, x + width, y)
  gradient.addColorStop(0, green)
  gradient.addColorStop(1, '#075332')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 10)
  ctx.fill()

  ctx.save()
  ctx.clip()
  const nameWidth = width - nameInset - (tag ? 68 : 16)
  team.forEach((player, index) => {
    const top = y + Math.round(index * row)
    const bottom = y + Math.round((index + 1) * row)
    drawBracketFlag(ctx, flags.get(player.flag), false, top, bottom - top, flagWidth, green, x)
    drawPlayerName(ctx, player.family, x + nameInset, top, row, nameWidth, 'left')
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

async function makeOpeningDraw(matches) {
  const [cover, left, right] = await Promise.all(drawArt['R16-S'].map(template => loadImage(template.src)))
  const flags = await playerFlags(matches.flat(2))
  await Promise.all([
    document.fonts.load('italic 500 41px "Roboto Condensed"'),
    document.fonts.load('italic 700 33px "Roboto Condensed"'),
    document.fonts.load('italic 900 56px Kanit'),
  ])
  const ctx = posterCanvas()
  const doubles = matches[0][0].length === 2
  drawOpeningPaper(ctx, cover, left, right, doubles)

  const width = 429
  const height = doubles ? 91 : 45
  const perSide = matches.length
  const gap = doubles ? 20 : 10
  const midpointGap = doubles ? 10 : 14
  const positions = Array.from({ length: perSide }, (_, index) =>
    279 + index * (height + gap) + (index >= perSide / 2 ? midpointGap : 0))
  const centers = positions.map(y => y + height / 2)
  const teams = matches.flat()
  for (const [side, x] of [31, 620].entries()) {
    positions.forEach((y, index) => {
      drawOpeningEntry(ctx, teams[side * perSide + index], flags, x, y, width, height)
    })
    drawBranches(ctx, side ? x : x + width, side ? -1 : 1, centers)
  }
  return exportPoster(ctx)
}
