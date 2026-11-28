// Copies game data (rosters, items...) from community and official sources into data/<game>/*.json, and shrinks their
// icons into assets/icons/<game>/... as 96 px WebP (scripts/lib/icons.mjs). Run by hand when a game's data changes:
//   node scripts/fetch-data.mjs            all games
//   node scripts/fetch-data.mjs lol        one game
// The site never calls these sources itself. Every file records its source and the date it was fetched.
// Add a game: write one async function below that returns { file: { ... }, icons: [{ url, out }] } and add it to FETCHERS.
import { writeFile, mkdir, readdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { shrinkIcons } from './lib/icons.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const today = new Date().toISOString().slice(0, 10)

// "Nunu & Willump" -> "nunu-willump", "KAY/O" -> "kayo", "Kai'Sa" -> "kaisa"
export const slug = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’./]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`)
  return res.json()
}

// ---------- League of Legends: CommunityDragon ----------
// champion-summary.json has 262 entries (2026-11-28): ids 1-999 are the real champions (173, the same ids as Riot's Data
// Dragon champion.json), id -1 is a "None" placeholder, and ids 60001+ are copies of champions for a game mode.
async function lol() {
  const base = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1'
  const raw = await getJson(`${base}/champion-summary.json`)
  const champions = raw
    .filter((c) => c.id > 0 && c.id < 1000)
    .map((c) => ({ id: slug(c.name), name: c.name, title: c.description, roles: c.roles, icon: `assets/icons/lol/champions/${slug(c.name)}.webp`, riotId: c.id }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/lol/champions.json': { source: `${base}/champion-summary.json`, note: 'ids 1-999 only (real champions)', checked: today, count: champions.length, items: champions } },
    icons: champions.map((c) => ({ url: `${base}/champion-icons/${c.riotId}.png`, out: join(root, c.icon) })),
    iconDir: 'assets/icons/lol/champions',
  }
}

// ---------- Valorant: valorant-api.com ----------
async function valorant() {
  const url = 'https://valorant-api.com/v1/agents?isPlayableCharacter=true'
  const raw = await getJson(url)
  if (raw.status !== 200 || !Array.isArray(raw.data)) throw new Error('valorant-api.com agents: unexpected response')
  const agents = raw.data
    .map((a) => ({ id: slug(a.displayName), name: a.displayName, role: a.role?.displayName ?? null, icon: `assets/icons/valorant/agents/${slug(a.displayName)}.webp`, iconUrl: a.displayIconSmall || a.displayIcon, uuid: a.uuid }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/valorant/agents.json': { source: url, checked: today, count: agents.length, items: agents.map(({ iconUrl, ...rest }) => rest) } },
    icons: agents.map((a) => ({ url: a.iconUrl, out: join(root, a.icon) })),
    iconDir: 'assets/icons/valorant/agents',
  }
}

const FETCHERS = { lol, valorant }

const wanted = process.argv.slice(2)
for (const name of wanted) if (!FETCHERS[name]) { console.error(`Unknown game "${name}". Known: ${Object.keys(FETCHERS).join(', ')}`); process.exit(2) }
for (const name of wanted.length ? wanted : Object.keys(FETCHERS)) {
  const started = Date.now()
  const { files, icons, iconDir } = await FETCHERS[name]()
  for (const [path, content] of Object.entries(files)) {
    const ids = content.items.map((i) => i.id)
    if (new Set(ids).size !== ids.length) throw new Error(`${path}: two items share an id`)
    await mkdir(dirname(join(root, path)), { recursive: true })
    await writeFile(join(root, path), JSON.stringify(content, null, 1) + '\n')
    console.log(`${name}: wrote ${path} (${content.count} items)`)
  }
  // Start the icon folder clean, so a removed character's icon doesn't linger.
  if (iconDir) await rm(join(root, iconDir), { recursive: true, force: true })
  const shrunk = await shrinkIcons(icons)
  const total = shrunk.reduce((s, r) => s + r.bytes, 0)
  const onDisk = iconDir ? (await readdir(join(root, iconDir))).length : shrunk.length
  console.log(`${name}: ${shrunk.length} icons, ${(total / 1024).toFixed(0)} KB in all, ${onDisk} files in ${iconDir} (${((Date.now() - started) / 1000).toFixed(0)} s)`)
}
