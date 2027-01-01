const roadPhoto = { x: 0, y: 0, width: 1080, height: 1350, overlay: ctx => drawRoadBackground(ctx, true) }
const roadPhotoPicker = { x: 0, y: 0, width: roadPhoto.width / 2, height: roadPhoto.height }
const roadHeader = { road: [100, 128] }
const roadFlagSource = code => countryImage(code)

// Each slot contains the players who can still advance from that part of the bracket.
function singlesRoads(venue, draws) {
  const stages = ['R128', 'R64', 'R32', 'R16', 'QF', 'SF', 'FR']
  const opening = stages.findIndex(key => draws[key]?.S?.length)
  const paths = new Map()
  if (opening < 0) return paths

  const matches = venue.matches.filter(match => match.event === 'WS')
  const entries = draws[stages[opening]].S.flat(2)
  let slots = entries.map(player => {
    const name = player?.name.toUpperCase()
    if (!name || name === 'BYE') return []
    if (!['Q', 'QUALIFIER', 'TBD'].includes(name)) paths.set(player, [])
    return [player]
  })

  for (const [index, stage] of stages.slice(opening).entries()) {
    const games = matches.filter(match => match.round === stage.replace(/^R/, ''))
    const round = stage.startsWith('R') ? 'R' + (index + 1) : stage === 'FR' ? 'F' : stage
    const next = []
    for (let i = 0; i < slots.length; i += 2) {
      const pair = slots.slice(i, i + 2)
      const candidates = pair.flat()
      // Court order can differ from bracket order. Match both names before advancing anyone.
      const byName = new Map(candidates.map(p => [nameKey(p.name), p]))
      const game = games.find(match => match.teams.every(([team]) => byName.has(nameKey(team.name))))
      const sides = game ? game.teams.map(([team]) => [byName.get(nameKey(team.name))]) : pair
      sides.forEach((players, side) => {
        for (const player of players) {
          paths.get(player)?.push({ round, opponents: sides[1 - side], game, side })
        }
      })
      next.push(game?.result ? sides[game.result.winner] : sides.flat())
    }
    slots = next
  }
  return paths
}

function roadRows(path) {
  const labels = copy[lang]
  return path.map(({ round, opponents, game, side }) => {
    const players = opponents.map(player => {
      if (['Q', 'QUALIFIER'].includes(player.name.toUpperCase())) return { name: labels.roadQualifier }
      return player
    })
    if (!players.length) players.push({ name: labels.roadBye })
    const score = game?.result ? [resultScore(game, side), game.status].filter(Boolean).join(' ') : ''
    return { round, players, score }
  })
}

function createRoadSelector(venue, draws, selected, update) {
  const paths = singlesRoads(venue, draws)
  const players = [...paths.keys()].sort((a, b) => a.name.localeCompare(b.name, 'es'))
  const selector = byId('road-choice')
  const tournament = [venue.grades, venue.city, venue.year].join(' ')
  const champion = players.find(p => {
    const last = paths.get(p).at(-1)
    return last.round === 'F' && last.game?.result?.winner === last.side
  })
  let player = players.find(p => p.name === selected) || champion ||
    players.find(p => paths.get(p).at(-1)?.round === 'F') || players[0]

  selector.onclick = () => {
    const buttons = players.map(entry => {
      const button = pickerChoice(entry.name, () => {
        player = entry
        update()
      })
      button.setAttribute('aria-pressed', entry === player)
      button.prepend(playerFlag(entry.flag, roadFlagSource(entry.flag)))
      return button
    })
    showPicker(copy[lang].changePlayer, buttons, { searchable: true })
  }

  return {
    get player() { return player?.name || '' },
    cards() {
      if (!player) {
        selector.hidden = true
        return []
      }
      selector.textContent = player.name
      selector.setAttribute('aria-label', copy[lang].changePlayer + ' · ' + player.name)
      const rows = roadRows(paths.get(player))
      const details = rows.map(({ round, players, score }) =>
        [round, players.map(p => p.name).join(' / '), score].filter(Boolean).join(' '))
      const filename = [brand, venue.city, 'road-to-final', player.name].join('-').toLowerCase().replaceAll(' ', '-')
      const photoKey = venue.key + '/road/' + (player.id || player.name)
      return [{
        title: player.name, layout: 'road', sponsors: { road: [] },
        photo: { key: photoKey, frame: roadPhoto, area: roadPhotoPicker },
        key: ['pergaopen', venue.source, 'road'].join('/'),
        filename: filename + '.png',
        alt: [tournament, player.name, copy[lang].roadTitle, ...details].join(' · '),
        createImage: () => makeRoadPoster(tournament, player, rows, posterPhotos.get(photoKey)),
      }]
    },
  }
}

function drawRoadBackground(ctx, hasPhoto = false) {
  const { colors } = brandOptions[brand]
  const shade = ctx.createLinearGradient(0, 0, 0, 1350)
  shade.addColorStop(0, colors.ink)
  shade.addColorStop(0.35, '#10141b')
  shade.addColorStop(1, '#080a10')
  const left = hasPhoto ? roadPhotoPicker.width : 0
  ctx.save()
  ctx.globalAlpha = hasPhoto ? 0.82 : 1
  ctx.fillStyle = shade
  ctx.fillRect(left, 0, roadPhoto.width - left, roadPhoto.height)
  ctx.restore()
}

function drawRoadDetails(ctx, colors) {
  const fade = ctx.createLinearGradient(0, 900, 0, 1350)
  fade.addColorStop(0, '#06080d00')
  fade.addColorStop(1, '#06080de6')
  ctx.fillStyle = fade
  ctx.fillRect(0, 900, 540, 450)
  ctx.strokeStyle = colors.line
  ctx.globalAlpha = 0.4
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(610, 700, 635, 0.12 * Math.PI, 0.93 * Math.PI)
  ctx.stroke()
  ctx.globalAlpha = 1
}

function drawRoadPlayer(ctx, player, flags, x, y, width, size, heading = false) {
  const flag = flags.get(player.flag)
  const flagHeight = heading ? 42 : Math.round(size * 0.9)
  const flagWidth = Math.round(flagHeight * 1.5)
  const inset = flag ? flagWidth + (heading ? 16 : 12) : 0
  const name = player.name.toUpperCase()
  const weight = heading ? 800 : 600
  ctx.font = weight + ' ' + size + 'px "DM Sans"'
  let lines = [name]
  if (heading && ctx.measureText(name).width > (width - inset) * 1.3 && name.includes(' ')) {
    const split = name.lastIndexOf(' ')
    lines = [name.slice(0, split), name.slice(split + 1)]
    size = 48
    ctx.font = weight + ' ' + size + 'px "DM Sans"'
  }
  const textWidth = Math.max(...lines.map(line => ctx.measureText(line).width))
  const scale = Math.min(1, (width - inset) / textWidth)
  const left = heading ? x + (width - inset - textWidth * scale) / 2 : x
  if (flag) drawPlayerFlag(ctx, flag, left, y - flagHeight / 2, flagWidth, flagHeight)
  ctx.fillStyle = 'white'
  ctx.textAlign = 'left'
  const fontSize = size * scale
  ctx.font = weight + ' ' + fontSize + 'px "DM Sans"'
  lines.forEach((line, i) => ctx.fillText(line, left + inset, y + (i - (lines.length - 1) / 2) * fontSize))
  return left + inset
}

function drawRoadHeading(ctx, tournament, player, flags, colors) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'white'
  ctx.font = 'italic 800 78px "Roboto Condensed"'
  ctx.fillText(tournament.toUpperCase(), 810, 231, 470)
  drawRoadPlayer(ctx, player, flags, 575, 340, 470, 56, true)
  ctx.textAlign = 'center'
  ctx.fillStyle = colors.tint
  ctx.font = '600 20px "DM Sans"'
  ctx.letterSpacing = '7px'
  ctx.fillText(copy[lang].roadTitle.toUpperCase(), 810, 426, 460)
  ctx.letterSpacing = '0px'
}

function drawRoadRows(ctx, rows, flags, colors) {
  // Large WTA draws can have more than 16 potential finalists. Keep names legible in two columns.
  const crowded = rows.some(row => row.players.length > 16)
  const columns = rows.map(row => crowded && row.players.length >= 6 ? 2 : 1)
  const lineCounts = rows.map((row, i) => Math.ceil(row.players.length / columns[i]))
  const heights = lineCounts.map((count, i) => Math.max(104, (columns[i] === 2 ? 25 : 31) * count + 16))
  const total = heights.reduce((sum, height) => sum + height, 0)
  const scale = Math.min(1, 780 / total)
  const padding = Math.min(50, (780 - total * scale) / rows.length)
  let top = 456
  rows.forEach(({ round, players, score }, index) => {
    const height = heights[index] * scale + padding
    const y = top + height / 2
    const radius = Math.min(34, height / 2 - 8)
    ctx.fillStyle = colors.line
    if (index) ctx.fillRect(580, top, 460, 1.5)
    ctx.strokeStyle = colors.line
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(615, y, radius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.font = 'italic 700 ' + Math.min(33, radius) + 'px "Roboto Condensed"'
    ctx.fillStyle = colors.tint
    ctx.fillText(round, 615, y + 1)

    if (score) {
      const x = drawRoadPlayer(ctx, players[0], flags, 674, y - 21, 366, 26)
      ctx.fillStyle = colors.tint
      ctx.font = '500 26px "DM Sans"'
      ctx.fillText(score, x, y + 21, 1040 - x)
    } else {
      const count = lineCounts[index]
      const spacing = Math.min(34, (height - 12) / count)
      const width = columns[index] === 2 ? 177 : 366
      players.forEach((opponent, i) => {
        const x = 674 + Math.floor(i / count) * 189
        const center = y + (i % count - (count - 1) / 2) * spacing
        drawRoadPlayer(ctx, opponent, flags, x, center, width, Math.min(26, spacing * 0.8))
      })
    }
    top += height
  })
}

async function makeRoadPoster(tournament, player, rows, photo) {
  const { colors, logo, logoCrop } = posterBrand(brand)
  const [image, flags] = await Promise.all([
    loadImage(logo),
    playerFlags([player, ...rows.flatMap(row => row.players)], roadFlagSource),
    document.fonts.load('italic 800 78px "Roboto Condensed"'),
    document.fonts.load('800 56px "DM Sans"'),
  ])
  const ctx = posterCanvas()
  if (photo) drawPhoto(ctx, await loadPhoto(photo.file), photo.crop, roadPhoto)
  else drawRoadBackground(ctx)
  drawRoadDetails(ctx, colors)
  drawBrandLogo(ctx, image, logoCrop, 44, 1154, 140)
  drawRoadHeading(ctx, tournament, player, flags, colors)
  drawRoadRows(ctx, rows, flags, colors)
  return ctx
}
