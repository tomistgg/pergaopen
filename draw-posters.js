// Each round uses the original cover and two halves of the Instagram bracket.
// The original artwork supplies the sponsors, headings and blank advancement slots.
function drawEntry(ctx, team, flags, x, y, width, height) {
  const green = '#096232'
  const first = team[0]
  const last = team.at(-1)
  const flagWidth = height * 1.65
  ctx.fillStyle = green
  ctx.fillRect(x, y, width, height)
  drawFlag(ctx, flags.get(first.flag), false, y, height, flagWidth, green, x)
  drawFlag(ctx, flags.get(last.flag), true, y, height, flagWidth, green, x + width)

  const text = team.length === 1 ? first.name : team.map(player => player.family).join('/')
  ctx.save()
  ctx.translate(x + width / 2, y + height * 0.84)
  ctx.scale(0.9, 1)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#fff'
  ctx.font = 'italic 500 ' + height * 0.9 + 'px "Roboto Condensed"'
  ctx.fillText(text.toUpperCase(), 0, 0, (width - flagWidth * 1.25) / 0.9)
  ctx.restore()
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
