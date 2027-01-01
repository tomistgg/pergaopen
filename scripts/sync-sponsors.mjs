import { createHash } from 'node:crypto'
import { appendFile, cp, mkdir, writeFile } from 'node:fs/promises'
import { syncTournaments } from './sync-tournaments.mjs'

const folder = '1dZ07t_XOpxJmdFA9dwfTJ8AD7WjhL-W3'
const drive = 'https://www.googleapis.com/drive/v3/files'
const published = 'https://tomistgg.github.io/pergaopen/assets/sponsors/catalog.json'
const directory = '_site/assets/sponsors'

async function driveRequest(url) {
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + process.env.DRIVE_TOKEN },
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw new Error('Google Drive request failed with HTTP ' + response.status)
  return response
}

async function listLogos() {
  const params = new URLSearchParams({
    q: "'" + folder + "' in parents and trashed = false",
    fields: 'nextPageToken,files(id,name,mimeType,md5Checksum)',
    pageSize: '1000',
  })
  const files = []
  do {
    const page = await (await driveRequest(drive + '?' + params)).json()
    files.push(...page.files)
    if (!page.nextPageToken) break
    params.set('pageToken', page.nextPageToken)
  } while (true)

  const extensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
  const logos = []
  for (const file of files) {
    const extension = extensions[file.mimeType]
    if (!extension || !/\.(png|jpe?g|webp)$/i.test(file.name)) continue
    const name = file.name.replace(/\.[^.]+$/, '').trim().normalize('NFC')
    if (!name || !/^[a-f0-9]{32}$/.test(file.md5Checksum)) continue
    logos.push({ name, file: file.md5Checksum + '.' + extension, id: file.id })
  }
  return logos.sort((a, b) => a.name.localeCompare(b.name, 'es') || a.file.localeCompare(b.file))
}

async function changed(catalog) {
  if (process.env.GITHUB_EVENT_NAME !== 'schedule') return true
  const response = await fetch(published, { cache: 'no-cache', signal: AbortSignal.timeout(15000) })
  if (response.status === 404) return true
  if (!response.ok) throw new Error('Could not verify the published sponsor catalog')
  return (await response.text()) !== catalog
}

async function build(logos, catalog, tournamentData) {
  await mkdir('_site', { recursive: true })
  for (const file of ['index.html', 'style.css', 'app.js', 'draw-data.js', 'draw-posters.js',
    'poster.js', 'order-editor.js', 'practice.js', 'result.js', 'road.js', 'schedule.js', 'sponsors.js',
    'tournaments.js', 'assets']) {
    await cp(file, '_site/' + file, { recursive: true })
  }
  await mkdir(directory, { recursive: true })
  await writeFile('_site/assets/tournament-data.js', tournamentData)
  for (const logo of logos) {
    const response = await driveRequest(drive + '/' + encodeURIComponent(logo.id) + '?alt=media')
    const data = Buffer.from(await response.arrayBuffer())
    const checksum = createHash('md5').update(data).digest('hex')
    if (checksum !== logo.file.split('.')[0]) throw new Error('A logo changed during the sync')
    await writeFile(directory + '/' + logo.file, data)
  }
  await writeFile(directory + '/catalog.json', catalog)
}

const logos = await listLogos()
const catalog = JSON.stringify(logos.map(({ name, file }) => ({ name, file }))) + '\n'
const tournaments = await syncTournaments()
const publish = tournaments.changed || await changed(catalog)
if (publish) await build(logos, catalog, tournaments.text)
console.log(logos.length + ' sponsor logos. ' + (publish ? 'Publishing.' : 'No changes.'))
await appendFile(process.env.GITHUB_OUTPUT, 'publish=' + publish + '\n')
