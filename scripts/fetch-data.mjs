// Copies game data (rosters, items...) from community and official sources into data/<game>/*.json, and shrinks their
// icons into assets/icons/<game>/... as WebP (scripts/lib/icons.mjs). Run by hand when a game's data changes:
//   node scripts/fetch-data.mjs            all games
//   node scripts/fetch-data.mjs lol        one game
// The site never calls these sources itself. Every file records its source and the date it was fetched.
// Add a game: write one async function below that returns { files: { path: content }, icons: [{ url, out }], iconDirs }
// and add it to FETCHERS. Icons for slot options written by hand in src/games/<id>.mjs (rank tiers, positions, roles)
// are downloaded here too, so every icon comes from one script.
import { writeFile, mkdir, rm, readFile, readdir } from 'node:fs/promises'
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
// A key from the gitignored .env (KEY=value lines). Only this script reads it; it is sent as a header, never put in a
// saved URL, file or log message.
async function envKey(name) {
  const text = await readFile(join(root, '.env'), 'utf8').catch(() => '')
  const line = text.split(/\r?\n/).find((l) => l.startsWith(name + '='))
  const value = line ? line.slice(name.length + 1).trim() : ''
  if (!value) throw new Error(`${name} is not set in .env`)
  return value
}

const dataFile = (source, items, note) => ({ source, ...(note ? { note } : {}), checked: today, count: items.length, items })
const out = (path) => join(root, path)

// ---------- League of Legends: CommunityDragon and Riot's Data Dragon ----------
async function lol() {
  const cd = 'https://raw.communitydragon.org/latest'
  const cdGame = `${cd}/plugins/rcp-be-lol-game-data/global/default/v1`
  const version = (await getJson('https://ddragon.leagueoflegends.com/api/versions.json'))[0]
  const dd = `https://ddragon.leagueoflegends.com/cdn/${version}`
  const icons = []

  // Champions. champion-summary.json has 262 entries (2026-11-28): ids 1-999 are the real champions (173, the same ids as
  // Data Dragon's champion.json), id -1 is a "None" placeholder, ids 60001+ are copies of champions for a game mode.
  const rawChamps = await getJson(`${cdGame}/champion-summary.json`)
  const champions = rawChamps.filter((c) => c.id > 0 && c.id < 1000)
    .map((c) => ({ id: slug(c.name), name: c.name, title: c.description, roles: c.roles, icon: `assets/icons/lol/champions/${slug(c.name)}.webp`, riotId: c.id }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const c of champions) icons.push({ url: `${cdGame}/champion-icons/${c.riotId}.png`, out: out(c.icon) })

  // Items: finished Summoner's Rift items people pick as a favorite. Rule (checked 2026-11-28 on Data Dragon 16.23.1):
  // on map 11, purchasable, not hidden, not champion-only, nothing builds from it, and either a finished boot or 2000+ gold
  // and not a consumable or trinket. Ids of 10000 and up are game-mode copies (Arena) and are left out; a name that
  // repeats keeps its lowest id. ("depth" is not used: Infinity Edge and Rabadon's Deathcap have depth below 3.)
  const rawItems = (await getJson(`${dd}/data/en_US/item.json`)).data
  const seen = new Set()
  const items = Object.entries(rawItems)
    .filter(([key, i]) => Number(key) < 10000 && i.maps?.['11'] && i.gold?.purchasable && !i.hideFromAll && !i.requiredChampion && !i.requiredAlly && i.inStore !== false && !(i.into?.length))
    .filter(([, i]) => (i.tags || []).includes('Boots') || (i.gold.total >= 2000 && !(i.tags || []).some((t) => t === 'Consumable' || t === 'Trinket')))
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .filter(([, i]) => (seen.has(i.name) ? false : (seen.add(i.name), true)))
    .map(([key, i]) => ({ id: slug(i.name), name: i.name, boots: (i.tags || []).includes('Boots') || undefined, icon: `assets/icons/lol/items/${slug(i.name)}.webp`, riotId: Number(key) }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const i of items) icons.push({ url: `${dd}/img/item/${i.riotId}.png`, out: out(i.icon) })

  // Keystone runes: the first row of each rune tree.
  const trees = await getJson(`${dd}/data/en_US/runesReforged.json`)
  const keystones = trees.flatMap((t) => t.slots[0].runes.map((r) => ({ id: slug(r.name), name: r.name, tree: t.name, icon: `assets/icons/lol/keystones/${slug(r.name)}.webp`, iconPath: r.icon })))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const k of keystones) icons.push({ url: `https://ddragon.leagueoflegends.com/cdn/img/${k.iconPath}`, out: out(k.icon) })

  // Summoner spells available in normal Summoner's Rift games ("CLASSIC" mode).
  const rawSpells = Object.values((await getJson(`${dd}/data/en_US/summoner.json`)).data)
  const spells = rawSpells.filter((s) => s.modes.includes('CLASSIC'))
    .map((s) => ({ id: slug(s.name), name: s.name, icon: `assets/icons/lol/spells/${slug(s.name)}.webp`, file: s.image.full }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const s of spells) icons.push({ url: `${dd}/img/spell/${s.file}`, out: out(s.icon) })

  // Icons for the options written in src/games/lol.mjs: rank emblems and positions (both from the game client's files).
  for (const tier of ['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger']) {
    icons.push({ url: `${cd}/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-emblem/emblem-${tier}.png`, out: out(`assets/icons/lol/ranks/${tier}.webp`), trim: true })
  }
  for (const pos of ['top', 'jungle', 'middle', 'bottom', 'utility', 'fill']) {
    icons.push({ url: `${cd}/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-${pos}.png`, out: out(`assets/icons/lol/positions/${pos}.webp`) })
  }

  return {
    files: {
      'data/lol/champions.json': dataFile(`${cdGame}/champion-summary.json`, champions, 'ids 1-999 only (real champions)'),
      'data/lol/items.json': dataFile(`${dd}/data/en_US/item.json`, items, 'finished Summoner\'s Rift items: boots, or 2000+ gold; ids under 10000; repeats keep the lowest id'),
      'data/lol/keystones.json': dataFile(`${dd}/data/en_US/runesReforged.json`, keystones.map(({ iconPath, ...k }) => k), 'first row of each rune tree'),
      'data/lol/spells.json': dataFile(`${dd}/data/en_US/summoner.json`, spells.map(({ file, ...s }) => s), 'spells with the CLASSIC mode'),
    },
    icons,
    iconDirs: ['assets/icons/lol'],
  }
}

// ---------- Valorant: valorant-api.com ----------
async function valorant() {
  const api = 'https://valorant-api.com/v1'
  const icons = []

  const rawAgents = await getJson(`${api}/agents?isPlayableCharacter=true`)
  if (rawAgents.status !== 200 || !Array.isArray(rawAgents.data)) throw new Error('valorant-api.com agents: unexpected response')
  const agents = rawAgents.data
    .map((a) => ({ id: slug(a.displayName), name: a.displayName, role: a.role?.displayName ?? null, icon: `assets/icons/valorant/agents/${slug(a.displayName)}.webp`, iconUrl: a.displayIconSmall || a.displayIcon, uuid: a.uuid, roleIcon: a.role?.displayIcon }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const a of agents) icons.push({ url: a.iconUrl, out: out(a.icon) })
  const roleIcons = new Map(agents.filter((a) => a.role && a.roleIcon).map((a) => [slug(a.role), a.roleIcon]))
  for (const [role, url] of roleIcons) icons.push({ url, out: out(`assets/icons/valorant/roles/${role}.webp`) })

  // Weapons (21 on 2026-11-28, Melee included). Their art is wide, so the icons are 160 x 64.
  const rawWeapons = await getJson(`${api}/weapons`)
  const weapons = rawWeapons.data
    .map((w) => ({ id: slug(w.displayName), name: w.displayName, category: w.shopData?.category ?? 'Melee', icon: `assets/icons/valorant/weapons/${slug(w.displayName)}.webp`, iconUrl: w.displayIcon }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const w of weapons) icons.push({ url: w.iconUrl, out: out(w.icon), width: 160, height: 64 })

  // Maps: only maps with bomb sites (tacticalDescription like "A/B Sites"), so no deathmatch, skirmish or training maps.
  const rawMaps = await getJson(`${api}/maps`)
  const maps = rawMaps.data.filter((m) => m.tacticalDescription && m.listViewIcon)
    .map((m) => ({ id: slug(m.displayName), name: m.displayName, sites: m.tacticalDescription, icon: `assets/icons/valorant/maps/${slug(m.displayName)}.webp`, iconUrl: m.listViewIcon }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const m of maps) icons.push({ url: m.iconUrl, out: out(m.icon), width: 192, height: 56 })

  // Rank icons for the tiers written in src/games/valorant.mjs: the newest tier table, one icon per tier (its division 1).
  const tables = await getJson(`${api}/competitivetiers`)
  const table = tables.data[tables.data.length - 1]
  for (const tier of ['iron', 'bronze', 'silver', 'gold', 'platinum', 'diamond', 'ascendant', 'immortal', 'radiant']) {
    const entry = table.tiers.find((t) => t.tierName.toLowerCase() === `${tier} 1` || t.tierName.toLowerCase() === tier)
    if (!entry?.smallIcon) throw new Error(`no rank icon for ${tier} in ${table.assetObjectName}`)
    icons.push({ url: entry.largeIcon || entry.smallIcon, out: out(`assets/icons/valorant/ranks/${tier}.webp`) })
  }

  return {
    files: {
      'data/valorant/agents.json': dataFile(`${api}/agents?isPlayableCharacter=true`, agents.map(({ iconUrl, roleIcon, ...rest }) => rest)),
      // The weapon art is a pale silhouette: iconStyle 'mono' tells the page to draw it as a mask in the text color.
      'data/valorant/weapons.json': { ...dataFile(`${api}/weapons`, weapons.map(({ iconUrl, ...rest }) => rest)), iconStyle: 'mono' },
      'data/valorant/maps.json': dataFile(`${api}/maps`, maps.map(({ iconUrl, ...rest }) => rest), 'maps with bomb sites only'),
    },
    icons,
    iconDirs: ['assets/icons/valorant'],
  }
}

// ---------- TFT: CommunityDragon ----------
// cdragon/tft/en_us.json holds many sets and modes. Set 17 is the current regular set (its champions are tft17_...,
// checked 2026-11-28). Real champions have traits and cost 1 to 5; "TraitClone" entries are internal copies. Traits are
// the ones those champions use ("Choose Trait" is a placeholder). Game textures (.tex) are served as PNG by
// CommunityDragon under /latest/game/<lowercased path>.png. Little Legends: companions.json has 2040 entries in 141
// species; one icon per species (the lowest level, not work in progress). Augments (1604 entries across modes) wait for
// TFT's second pass.
const TFT_SET = '17'
async function tft() {
  const cd = 'https://raw.communitydragon.org/latest'
  const tex = (path) => `${cd}/game/${path.toLowerCase().replace(/\.tex$/, '.png')}`
  const icons = []
  const raw = await getJson(`${cd}/cdragon/tft/en_us.json`)
  const set = raw.sets[TFT_SET]
  if (!set) throw new Error(`TFT set ${TFT_SET} not in the data`)
  const champions = set.champions
    .filter((c) => c.traits?.length && c.cost >= 1 && c.cost <= 5 && !/TraitClone/i.test(c.apiName))
    .map((c) => ({ id: slug(c.name), name: c.name, cost: c.cost, traits: c.traits, icon: `assets/icons/tft/champions/${slug(c.name)}.webp`, iconUrl: tex(c.squareIcon) }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const c of champions) icons.push({ url: c.iconUrl, out: out(c.icon) })
  const usedTraits = new Set(champions.flatMap((c) => c.traits))
  // A trait can appear several times under one name (Set 17 has 8 internal "Stargazer" variants with one icon); to a
  // player it is one trait, so each name is kept once.
  const seenTrait = new Set()
  const traits = set.traits
    .filter((t) => usedTraits.has(t.name) && t.name !== 'Choose Trait')
    .filter((t) => (seenTrait.has(t.name) ? false : (seenTrait.add(t.name), true)))
    .map((t) => ({ id: slug(t.name), name: t.name, icon: `assets/icons/tft/traits/${slug(t.name)}.webp`, iconUrl: tex(t.icon) }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const t of traits) icons.push({ url: t.iconUrl, out: out(t.icon), width: 64, height: 64 })

  const plugin = `${cd}/plugins/rcp-be-lol-game-data/global/default/`
  const companions = await getJson(`${plugin}v1/companions.json`)
  const bySpecies = new Map()
  for (const c of companions) {
    if (c.IsWIP || !c.speciesName || !c.loadoutsIcon) continue
    const have = bySpecies.get(c.speciesName)
    if (!have || c.level < have.level || (c.level === have.level && c.itemId < have.itemId)) bySpecies.set(c.speciesName, c)
  }
  const legends = [...bySpecies.values()]
    .map((c) => ({ id: slug(c.speciesName), name: c.speciesName, icon: `assets/icons/tft/legends/${slug(c.speciesName)}.webp`, iconUrl: plugin + c.loadoutsIcon.replace(/^\/lol-game-data\/assets\//, '').toLowerCase() }))
    .sort((a, b) => a.name.localeCompare(b.name))
  // The art is a wide tooltip picture: crop the middle to a square (cover) so the creature fills the tile.
  for (const l of legends) icons.push({ url: l.iconUrl, out: out(l.icon), cover: true })

  const strip = (list) => list.map(({ iconUrl, ...rest }) => rest)
  return {
    files: {
      'data/tft/champions.json': dataFile(`${cd}/cdragon/tft/en_us.json`, strip(champions), `Set ${TFT_SET}; champions with traits and cost 1-5, no TraitClone copies`),
      // Trait icons are white glyphs: drawn as a mask in the text color.
      'data/tft/traits.json': { ...dataFile(`${cd}/cdragon/tft/en_us.json`, strip(traits), `Set ${TFT_SET}; traits used by its champions`), iconStyle: 'mono' },
      'data/tft/legends.json': dataFile(`${plugin}v1/companions.json`, strip(legends), 'one per species, lowest level, not work in progress'),
    },
    icons,
    iconDirs: ['assets/icons/tft'],
  }
}

// ---------- Wild Rift: the official champions page ----------
// wildrift.leagueoflegends.com/en-us/champions/ carries its champion list in the page data (__NEXT_DATA__): 143 cards on
// 2026-11-28, each with an upper-case title, a link /en-us/champions/<id>/ and a 285x323 portrait. Names are written the
// way League spells them (data/lol/champions.json, matched by id). Wild Rift also has its own champions that League
// doesn't (Norra, found 2026-11-28): those keep the page's title, in title case, and are marked wildRiftOnly.
// Portraits are cropped to a square (cover).
async function wildRift() {
  const page = 'https://wildrift.leagueoflegends.com/en-us/champions/'
  const res = await fetch(page, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (loadout-data-script)' } })
  if (!res.ok) throw new Error(`${res.status} for ${page}`)
  const html = await res.text()
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (!m) throw new Error('Wild Rift page has no __NEXT_DATA__ any more')
  const cards = []
  ;(function walk(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) return o.forEach(walk)
    const url = o.action?.payload?.url
    if (o.title && typeof url === 'string' && /^\/en-us\/champions\/[a-z0-9-]+\/$/.test(url) && o.media?.url) cards.push(o)
    for (const k of Object.keys(o)) walk(o[k])
  })(JSON.parse(m[1]))
  const lolNames = new Map(JSON.parse(await readFile(out('data/lol/champions.json'), 'utf8')).items.map((c) => [c.id, c.name]))
  const champions = [...new Map(cards.map((c) => [c.action.payload.url.split('/')[3], c])).entries()].map(([pageId, c]) => {
    const known = lolNames.get(pageId) ?? lolNames.get(slug(c.title))
    const name = known ?? c.title.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase())
    return { id: slug(name), name, ...(known ? {} : { wildRiftOnly: true }), icon: `assets/icons/wild-rift/champions/${slug(name)}.webp`, iconUrl: c.media.url }
  }).sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/wild-rift/champions.json': dataFile(page, champions.map(({ iconUrl, ...rest }) => rest), 'from the page data; names spelled as in League') },
    icons: champions.map((c) => ({ url: c.iconUrl, out: out(c.icon), cover: true })),
    iconDirs: ['assets/icons/wild-rift/champions'],
  }
}

// ---------- Genshin Impact: Enka.Network's public data (github.com/EnkaNetwork/API-docs) ----------
// store/gi/avatars.json (element, weapon, icon path, name hash) and locs.json (names), checked 2026-11-28, log entry 61.
// enka.network's robots.txt has no rules. genshin.jmp.blue (genshin.dev) was down (521) that day. Costume variants
// ("10000005-504") are the Traveler per element; the two base Travelers are kept as Aether and Lumine.
const GI_ELEMENTS = { Ice: 'Cryo', Fire: 'Pyro', Water: 'Hydro', Wind: 'Anemo', Electric: 'Electro', Rock: 'Geo', Grass: 'Dendro' }
const GI_WEAPONS = { WEAPON_SWORD_ONE_HAND: 'Sword', WEAPON_CLAYMORE: 'Claymore', WEAPON_POLE: 'Polearm', WEAPON_BOW: 'Bow', WEAPON_CATALYST: 'Catalyst' }
async function genshin() {
  const store = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/gi'
  const avatars = await getJson(`${store}/avatars.json`)
  const en = (await getJson(`${store}/locs.json`)).en
  const characters = []
  for (const [key, a] of Object.entries(avatars)) {
    if (key.includes('-')) continue
    const traveler = key === '10000005' ? 'Aether' : key === '10000007' ? 'Lumine' : null
    const name = traveler ?? en[a.NameTextMapHash]
    if (!name || !a.SideIconName) continue
    const element = GI_ELEMENTS[a.Element]
    if (!traveler && !element) continue // no element: not a playable character
    const id = slug(name)
    characters.push({ id, name, role: traveler ? 'Traveler' : element, weapon: GI_WEAPONS[a.WeaponType] ?? null, ...(a.QualityType === 'QUALITY_ORANGE' ? { stars: 5 } : { stars: 4 }), icon: `assets/icons/genshin/characters/${id}.webp`, iconUrl: `https://enka.network${a.SideIconName.replace('_Side_', '_')}` })
  }
  characters.sort((a, b) => a.name.localeCompare(b.name))
  if (characters.length < 100) throw new Error(`only ${characters.length} characters`)
  return {
    files: { 'data/genshin/characters.json': dataFile(`${store}/avatars.json`, characters.map(({ iconUrl, ...c }) => c), 'role is the element (Traveler for Aether and Lumine); names from locs.json (en)') },
    icons: characters.map((c) => ({ url: c.iconUrl, out: out(c.icon) })),
    iconDirs: ['assets/icons/genshin/characters'],
  }
}

// ---------- Zenless Zone Zero: Enka.Network's public data (store/zzz), checked 2026-11-28, log entry 62 ----------
// avatars.json: ProfessionType (the specialty), ElementTypes (the last one is the base attribute), Rarity (4 = S, 3 = A),
// CircleIcon; locs.json "en" maps the internal Name to the English one.
const ZZZ_SPECIALTY = { Attack: 'Attack', Stun: 'Stun', Anomaly: 'Anomaly', Support: 'Support', Defense: 'Defense', Rupture: 'Rupture', Armorer: 'Armorer' }
const ZZZ_ATTRIBUTE = { Elec: 'Electric', Physics: 'Physical', Fire: 'Fire', Ice: 'Ice', Ether: 'Ether', Wind: 'Wind', Lumen: 'Lumen' }
async function zzz() {
  const store = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz'
  const avatars = await getJson(`${store}/avatars.json`)
  const en = (await getJson(`${store}/locs.json`)).en
  const agents = Object.values(avatars).map((a) => {
    const name = en[a.Name]
    if (!name || !a.CircleIcon || !ZZZ_SPECIALTY[a.ProfessionType]) return null
    const id = slug(name)
    return { id, name, role: ZZZ_SPECIALTY[a.ProfessionType], attribute: ZZZ_ATTRIBUTE[a.ElementTypes.at(-1)] ?? a.ElementTypes.at(-1), rank: a.Rarity === 4 ? 'S' : 'A', icon: `assets/icons/zzz/agents/${id}.webp`, iconUrl: `https://enka.network${a.CircleIcon}` }
  }).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name))
  if (agents.length < 50) throw new Error(`only ${agents.length} agents`)
  return {
    files: { 'data/zzz/agents.json': dataFile(`${store}/avatars.json`, agents.map(({ iconUrl, ...a }) => a), 'role is the specialty; attribute and rank (S or A) from avatars.json; names from locs.json (en)') },
    icons: agents.map((a) => ({ url: a.iconUrl, out: out(a.icon) })),
    iconDirs: ['assets/icons/zzz/agents'],
  }
}

// ---------- Elden Ring: the Elden Ring Fan API, eldenring.fanapis.com (github.com/deliton/eldenring-api) ----------
// Checked 2026-11-28, log entry 63: no robots.txt (404), no license file in the repo. Base game only (no DLC items).
// /api/classes has 14 entries: the 10 starting classes plus a second Warrior and three that aren't starting classes,
// so only the 10 are kept. Bosses repeat a few names (two phases or places); the first of each name is kept.
// The API capitalizes every word ("Rivers Of Blood"); the game writes small words in lower case.
const erName = (s) => s.trim().replace(/(?<=\s)(Of|The|And|In|On|To|A|For|With)(?=\s)/g, (w) => w.toLowerCase())
const ER_CLASSES = ['Vagabond', 'Warrior', 'Hero', 'Bandit', 'Astrologer', 'Prophet', 'Samurai', 'Prisoner', 'Confessor', 'Wretch']
async function eldenRing() {
  const api = 'https://eldenring.fanapis.com/api'
  const all = async (kind) => { const out = []; for (let page = 0; page < 10; page++) { const { data } = await getJson(`${api}/${kind}?limit=100&page=${page}`); out.push(...data); if (data.length < 100) break } return out }
  const seen = new Set()
  const pick = (kind, list, extra) => list.filter((x) => x.name?.trim() && !seen.has(kind + shortId(x.name.trim())) && seen.add(kind + shortId(x.name.trim()))).map((x) => {
    const id = shortId(x.name.trim())
    return { id, name: erName(x.name), ...extra(x), ...(x.image ? { icon: `assets/icons/elden-ring/${kind}/${id}.webp`, iconUrl: x.image } : {}) }
  })
  const classes = pick('classes', (await all('classes')).filter((c) => ER_CLASSES.includes(c.name)), () => ({}))
  if (classes.length !== 10) throw new Error(`expected 10 classes, got ${classes.length}`)
  const weapons = pick('weapons', await all('weapons'), (w) => ({ role: w.category || 'Other' }))
  const bosses = pick('bosses', await all('bosses'), (b) => ({ role: b.region || 'Other' }))
  if (weapons.length < 250 || bosses.length < 90) throw new Error(`only ${weapons.length} weapons, ${bosses.length} bosses`)
  const strip = (list) => list.map(({ iconUrl, ...x }) => x).sort((a, b) => a.name.localeCompare(b.name))
  const icons = (list, opts) => list.filter((x) => x.iconUrl).map((x) => ({ url: x.iconUrl, out: out(x.icon), ...opts }))
  return {
    files: {
      'data/elden-ring/classes.json': dataFile(`${api}/classes`, strip(classes), 'the 10 starting classes only'),
      'data/elden-ring/weapons.json': { ...dataFile(`${api}/weapons`, strip(weapons), 'base game; role is the weapon type'), iconStyle: 'backdrop' }, // pale thin blades vanish on a dark card
      'data/elden-ring/bosses.json': dataFile(`${api}/bosses`, strip(bosses), 'base game; role is the region; first of each name'),
    },
    icons: [...icons(classes, { trim: true }), ...icons(weapons), ...icons(bosses, { cover: true })],
    iconDirs: ['assets/icons/elden-ring/classes', 'assets/icons/elden-ring/weapons', 'assets/icons/elden-ring/bosses'],
  }
}

// ---------- Brawlhalla: Wikipedia's "Playable characters" table (checked 2026-11-28, log entry 66) ----------
// A weapon-by-weapon matrix: the cell in row A, column B names the legend who uses A and B ("/" or empty = nobody).
// Brawlhalla is Ubisoft's, whose terms forbid scraping its sites, so nothing comes from them. The article says 70.
async function brawlhalla() {
  const url = 'https://en.wikipedia.org/wiki/Brawlhalla'
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  const html = await res.text()
  const start = html.indexOf('id="Playable_characters"')
  const sec = html.slice(start, html.indexOf('<h2', start + 10))
  const text = (s) => s.replace(/<sup.*?<\/sup>/gs, '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#160;|&nbsp;/g, ' ').trim()
  const rows = [...sec.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].map((m) => [...m[1].matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/gs)].map((c) => text(c[1])))
  const columns = rows[0].slice(1)
  const legends = []
  for (const row of rows.slice(1)) {
    row.slice(1).forEach((cell, i) => {
      if (!cell || cell === '/' || cell.length > 40) return
      legends.push({ id: shortId(cell), name: cell, role: `${row[0]} and ${columns[i]}` })
    })
  }
  legends.sort((a, b) => a.name.localeCompare(b.name))
  if (legends.length !== 70) throw new Error(`expected 70 legends, got ${legends.length}`)
  return { files: { 'data/brawlhalla/legends.json': dataFile(`${url}#Playable_characters`, legends, 'role is the legend\'s two weapons, from the weapon matrix') }, icons: [], iconDirs: [] }
}

// ---------- Marvel vs. Capcom 2: Wikipedia's "Playable characters" (checked 2026-11-28, log entry 68) ----------
// 56 names under the sub-headings Marvel and Capcom ("a roster of 56 playable characters"). MvC2 is the game players
// mean by the catalog's "MVC2 & Collection", so its roster is the one used.
async function mvc() {
  const { url, items } = await wikiRoster('Marvel_vs._Capcom_2:_New_Age_of_Heroes', 'Playable_characters', 50)
  const characters = items.map((c) => ({ id: shortId(c.name), name: c.name, role: c.heading }))
  if (characters.length !== 56) throw new Error(`expected 56 characters, got ${characters.length}`)
  return { files: { 'data/mvc/characters.json': dataFile(url, characters, 'MvC2\'s 56; role is Marvel or Capcom') }, icons: [], iconDirs: [] }
}

// ---------- Skullgirls: named in the prose of Wikipedia's Characters section (checked 2026-11-28, log entry 69) ----------
// The section has no list, only sentences: the first eight, five DLC from the crowdfunding campaign, Fukua (a free
// update) and four from the Season 1 Pass. The names are written here by group, and the script stops if any of them is
// missing from the section's text.
const SG_GROUPS = {
  'Original eight': ['Filia', 'Cerebella', 'Peacock', 'Parasoul', 'Ms. Fortune', 'Painwheel', 'Valentine', 'Double'],
  'Crowdfunded DLC': ['Squigly', 'Big Band', 'Eliza', 'Beowulf', 'Robo-Fortune', 'Fukua'],
  'Season 1 Pass': ['Annie', 'Umbrella', 'Black Dahlia', 'Marie'],
}
async function skullgirls() {
  const url = 'https://en.wikipedia.org/wiki/Skullgirls'
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  const html = await res.text()
  const start = html.indexOf('id="Characters"')
  const text = html.slice(start, html.indexOf('<h2', start + 10)).replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
  const characters = Object.entries(SG_GROUPS).flatMap(([role, names]) => names.map((name) => {
    if (!text.includes(name)) throw new Error(`"${name}" is no longer in the Characters section`)
    return { id: shortId(name), name, role }
  }))
  return { files: { 'data/skullgirls/characters.json': dataFile(`${url}#Characters`, characters, 'named in the section\'s prose; role is when they were added (Fukua was a free update)') }, icons: [], iconDirs: [] }
}

// ---------- Melty Blood: Type Lumina: Wikipedia's Characters section (checked 2026-11-28, log entry 70) ----------
// Items read "Name (Voiced by: ...)". The first item starts with stray CSS and broken markup, so the name is
// what comes after the last '">' or '}' and before " (Voiced". Groups follow the <dt> labels: launch (14), "Downloadable
// content" (8), and "Twi-Lumina exclusive" (3, not out yet: left out). The article says 22 in all.
async function meltyBlood() {
  const url = 'https://en.wikipedia.org/wiki/Melty_Blood:_Type_Lumina'
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  const html = await res.text()
  const start = html.indexOf('id="Characters"')
  const sec = html.slice(start, html.indexOf('<h2', start + 10))
  const text = (s) => s.replace(/<sup.*?<\/sup>/gs, '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  let group = 'Launch roster'
  const characters = []
  for (const m of sec.matchAll(/<dt[^>]*>(.*?)<\/dt>|<li[^>]*>(.*?)<\/li>/gs)) {
    if (m[1] !== undefined) { group = /downloadable/i.test(m[1]) ? 'Free DLC' : /twi-lumina/i.test(m[1]) ? 'Twi-Lumina' : text(m[1]); continue }
    const t = text(m[2]); const v = t.lastIndexOf(' (Voiced')
    if (v < 0 || group === 'Twi-Lumina') continue
    const name = t.slice(0, v).split(/">|\}/).pop().trim() // the first item ends a run of stray CSS: "...avoid-column} Shiki Tohno"
    if (name && name.length <= 40) characters.push({ id: shortId(name), name, role: group })
  }
  if (characters.length !== 22) throw new Error(`expected 22 characters, got ${characters.length}`)
  return { files: { 'data/melty-blood/characters.json': dataFile(`${url}#Characters`, characters, 'launch roster and free DLC (22); Twi-Lumina\'s three are left out until it is out') }, icons: [], iconDirs: [] }
}

// ---------- Smash Bros: Wikipedia's "List of Super Smash Bros. series characters" (checked 2026-11-28, entry 71) ----------
// One table, one row per fighter, one column per game: a pink cell (#FFE3E3) means not in that game, green means in
// it, and a cell that says "DLC" means downloadable. Its totals row says 12, 26, 39, 51 (+7 DLC) and 76 (+13 DLC); the
// script stops unless its counts match. The last column is the franchise (a rowspan, so it is carried down).
const SMASH_GAMES = [['ssb64', 12], ['ssbm', 26], ['ssbb', 39], ['ssb4', 58], ['ssbu', 89]]
async function smash() {
  const url = 'https://en.wikipedia.org/wiki/List_of_Super_Smash_Bros._series_characters'
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  const table = (await res.text()).match(/<table[^>]*class="[^"]*wikitable[^"]*"[^>]*>(.*?)<\/table>/s)?.[1]
  if (!table) throw new Error('no fighter table')
  const text = (s) => s.replace(/<sup.*?<\/sup>/gs, '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#160;/g, ' ').trim()
  const lists = Object.fromEntries(SMASH_GAMES.map(([id]) => [id, []]))
  let franchise = '', carry = 0
  for (const [, row] of table.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)) {
    const cells = [...row.matchAll(/<t[hd]([^>]*)>(.*?)<\/t[hd]>/gs)].map(([, attrs, inner]) => ({ attrs, bg: (attrs.match(/background:\s*([^;"]+)/) || [])[1] || '', text: text(inner) }))
    if (cells.length < 6 || !cells.slice(1, 6).some((c) => c.bg)) continue // the header and totals rows
    if (cells[6]) { franchise = cells[6].text; carry = Number(cells[6].attrs.match(/rowspan="(\d+)"/)?.[1] ?? 1) - 1 } else if (carry > 0) carry--
    const name = cells[0].text
    if (!name || name.length > 40) continue
    cells.slice(1, 6).forEach((c, i) => {
      if (!c.bg || c.bg.toUpperCase() === '#FFE3E3') return
      lists[SMASH_GAMES[i][0]].push({ id: shortId(name), name, role: franchise, ...(/DLC|Downloadable/.test(c.text) ? { dlc: true } : {}) })
    })
  }
  for (const [id, want] of SMASH_GAMES) if (lists[id].length !== want) throw new Error(`${id}: expected ${want} fighters, got ${lists[id].length}`)
  return {
    files: Object.fromEntries(SMASH_GAMES.map(([id]) => [`data/${id}/fighters.json`, dataFile(`${url}#Playable_characters`, lists[id], 'from the series table; role is the franchise; dlc = downloadable')])),
    icons: [], iconDirs: [],
  }
}

// ---------- Honkai: Star Rail: Enka.Network's public data (store/hsr), checked 2026-11-28, log entry 72 ----------
// avatars.json keeps name hashes as strings (honker_characters.json has them as numbers too big for JavaScript);
// hsr.json "en" maps a hash to the English name. The Trailblazer has one entry per path and body; one is kept.
// Mar-7th/StarRailRes (named in the to-do list) is AGPL-3.0, so it was not used.
const HSR_ELEMENTS = { Ice: 'Ice', Fire: 'Fire', Physical: 'Physical', Thunder: 'Lightning', Wind: 'Wind', Quantum: 'Quantum', Imaginary: 'Imaginary' }
const HSR_PATHS = { Knight: 'Preservation', Warrior: 'Destruction', Rogue: 'The Hunt', Mage: 'Erudition', Shaman: 'Harmony', Warlock: 'Nihility', Priest: 'Abundance', Memory: 'Remembrance', Elation: 'Elation' }
async function hsr() {
  const store = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/hsr'
  const avatars = await getJson(`${store}/avatars.json`)
  const en = (await getJson(`${store}/hsr.json`)).en
  const seen = new Set()
  const characters = []
  for (const a of Object.values(avatars)) {
    const name = en[a.AvatarName?.Hash]
    if (!name || !a.AvatarSideIconPath || seen.has(name)) continue
    seen.add(name)
    const id = slug(name)
    characters.push({ id, name, role: HSR_ELEMENTS[a.Element] ?? a.Element, path: HSR_PATHS[a.AvatarBaseType] ?? a.AvatarBaseType, stars: a.Rarity === 5 ? 5 : 4, icon: `assets/icons/hsr/characters/${id}.webp`, iconUrl: `https://enka.network${a.AvatarSideIconPath}` })
  }
  characters.sort((a, b) => a.name.localeCompare(b.name))
  if (characters.length < 60) throw new Error(`only ${characters.length} characters`)
  return {
    files: { 'data/hsr/characters.json': dataFile(`${store}/avatars.json`, characters.map(({ iconUrl, ...c }) => c), 'role is the element; path from AvatarBaseType; one Trailblazer; names from hsr.json (en)') },
    icons: characters.map((c) => ({ url: c.iconUrl, out: out(c.icon) })),
    iconDirs: ['assets/icons/hsr/characters'],
  }
}

// ---------- FFXIV: Kevin's icon set in assets/icons/ffxiv/ (log entry 72's next round, entry 73) ----------
// Nothing is downloaded: the list is built from the icon files Kevin added (76 px PNGs, source not recorded), with each
// job's role written here (the game's role split; not checked against a source). The nine base classes (Gladiator...)
// are left out, since players main the job a class becomes.
const XIV_ROLES = {
  Tank: ['paladin', 'warrior', 'dark-knight', 'gunbreaker'],
  Healer: ['white-mage', 'scholar', 'astrologian', 'sage'],
  'Melee DPS': ['monk', 'dragoon', 'ninja', 'samurai', 'reaper', 'viper'],
  'Ranged DPS': ['bard', 'machinist', 'dancer'],
  'Caster DPS': ['black-mage', 'summoner', 'red-mage', 'pictomancer'],
}
async function ffxiv() {
  const dir = 'assets/icons/ffxiv'
  const files = async (sub) => (await readdir(out(`${dir}/${sub}`))).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4))
  const title = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
  const entry = (sub, id, role) => ({ id, name: title(id), role, icon: `${dir}/${sub}/${id}.png` })
  const roleOf = (id) => Object.entries(XIV_ROLES).find(([, ids]) => ids.includes(id))?.[0]
  const jobs = []
  for (const id of await files('jobs')) { if (!roleOf(id)) throw new Error(`no role for ${id}`); jobs.push(entry('jobs', id, roleOf(id))) }
  for (const id of await files('limited')) jobs.push(entry('limited', id, 'Limited job'))
  for (const id of await files('crafters')) jobs.push(entry('crafters', id, 'Crafter'))
  for (const id of await files('gatherers')) jobs.push(entry('gatherers', id, 'Gatherer'))
  if (jobs.length !== 33) throw new Error(`expected 33 jobs, got ${jobs.length}`)
  return { files: { 'data/ffxiv/jobs.json': dataFile('https://github.com/kevlam1/loadout/tree/main/assets/icons/ffxiv', jobs, '21 combat jobs, Blue Mage, 8 crafters, 3 gatherers; role written in scripts/fetch-data.mjs') }, icons: [], iconDirs: [] }
}

// ---------- Monster Hunter: two MIT sets on GitHub (checked 2026-11-28, log entry 74) ----------
// Weapon types: OthelloRhin/MHW_Icons_SVG, SVG/Weapons/<Type>/<Type>_Rank_NN.svg (12 rarity colors each; one is used).
// Monsters: CrimsonNynja/monster-hunter-DB, monsters.json (337, across nine games); only large monsters are kept, each
// with its icon from the newest game it appears in (icons/<file>). Role is the monster's type (Flying Wyvern...).
const MH_GAME_ORDER = ['Monster Hunter Wilds', 'Monster Hunter Rise', 'Monster Hunter World', 'Monster Hunter Generations Ultimate', 'Monster Hunter 4 Ultimate', 'Monster Hunter 3 Ultimate', 'Monster Hunter Freedom Unite', 'Monster Hunter Stories 2', 'Monster Hunter Stories']
const MH_WEAPONS = ['Great_Sword', 'Long_Sword', 'Sword_&_Shield', 'Dual_Blades', 'Hammer', 'Hunting_Horn', 'Lance', 'Gunlance', 'Switch_Axe', 'Charge_Blade', 'Insect_Glaive', 'Light_Bowgun', 'Heavy_Bowgun', 'Bow']
async function monsterHunter() {
  const svg = 'https://raw.githubusercontent.com/OthelloRhin/MHW_Icons_SVG/master/SVG/Weapons'
  const db = 'https://raw.githubusercontent.com/CrimsonNynja/monster-hunter-DB/master'
  const weapons = MH_WEAPONS.map((w) => {
    const name = w.replace(/_/g, ' ').replace(' & ', ' and ')
    const id = slug(name)
    return { id, name, icon: `assets/icons/monster-hunter/weapons/${id}.webp`, iconUrl: `${svg}/${encodeURIComponent(w)}/${encodeURIComponent(w)}_${w === 'Charge_Blade' ? 'rank' : 'Rank'}_06.svg` } // Charge Blade's files say "rank"
  })
  const { monsters } = await getJson(`${db}/monsters.json`)
  // Some image names in monsters.json have no file (MHSWilds-Omega_Planetes_Icon.png), so only files that exist count.
  const files = new Set((await getJson('https://api.github.com/repos/CrimsonNynja/monster-hunter-DB/contents/icons')).map((f) => f.name))
  const seen = new Set()
  const large = []
  for (const m of monsters.filter((x) => x.isLarge && x.name)) {
    const id = shortId(m.name)
    if (seen.has(id)) continue
    const newest = MH_GAME_ORDER.map((g) => m.games.find((x) => x.game === g && files.has(x.image))).find(Boolean)
    seen.add(id)
    large.push({ id, name: m.name, role: m.type && m.type !== '???' ? m.type.replace(/^Relicts$/, 'Relict') : 'Unknown', ...(newest ? { icon: `assets/icons/monster-hunter/monsters/${id}.webp`, iconUrl: `${db}/icons/${encodeURIComponent(newest.image)}` } : {}) })
  }
  large.sort((a, b) => a.name.localeCompare(b.name))
  if (large.length < 200) throw new Error(`only ${large.length} large monsters`)
  const strip = (list) => list.map(({ iconUrl, ...x }) => x)
  return {
    files: {
      'data/monster-hunter/weapons.json': dataFile(svg, strip(weapons), 'the 14 weapon types; icon is the rank 6 color'),
      'data/monster-hunter/monsters.json': dataFile(`${db}/monsters.json`, strip(large), 'large monsters across the series; role is the monster type; icon from the newest game'),
    },
    icons: [...weapons.map((w) => ({ url: w.iconUrl, out: out(w.icon), svg: true })), ...large.filter((m) => m.iconUrl).map((m) => ({ url: m.iconUrl, out: out(m.icon) }))],
    iconDirs: ['assets/icons/monster-hunter/weapons', 'assets/icons/monster-hunter/monsters'],
  }
}

// ---------- Animal Crossing: New Horizons: alexislours/ACNHAPI on GitHub (MIT, archived 2022), checked 2026-11-28 ----------
// villagers.json (391, US English names, species, personality) with icons/villagers/<file-name>.png, and fish.json (80)
// with icons/fish/<file-name>.png (log entry 79). The repo stopped in 2022, so villagers added later are missing.
async function acnh() {
  const repo = 'https://raw.githubusercontent.com/alexislours/ACNHAPI/master'
  const cap = (s) => s.replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
  const villagers = Object.values(await getJson(`${repo}/villagers.json`)).map((v) => {
    const name = v.name['name-USen']; const id = shortId(name)
    return { id, name, role: v.species, personality: v.personality, icon: `assets/icons/animal-crossing/villagers/${id}.webp`, iconUrl: `${repo}/icons/villagers/${v['file-name']}.png` }
  }).sort((a, b) => a.name.localeCompare(b.name))
  const fish = Object.values(await getJson(`${repo}/fish.json`)).map((f) => {
    const name = cap(f.name['name-USen']); const id = shortId(name)
    return { id, name, icon: `assets/icons/animal-crossing/fish/${id}.webp`, iconUrl: `${repo}/icons/fish/${f['file-name']}.png` }
  }).sort((a, b) => a.name.localeCompare(b.name))
  if (villagers.length < 380 || fish.length !== 80) throw new Error(`${villagers.length} villagers, ${fish.length} fish`)
  const strip = (list) => list.map(({ iconUrl, ...x }) => x)
  return {
    files: {
      'data/animal-crossing/villagers.json': dataFile(`${repo}/villagers.json`, strip(villagers), 'US English names; role is the species; archived in 2022, so later villagers are missing'),
      'data/animal-crossing/fish.json': dataFile(`${repo}/fish.json`, strip(fish), 'US English names'),
    },
    icons: [...villagers, ...fish].map((x) => ({ url: x.iconUrl, out: out(x.icon) })),
    iconDirs: ['assets/icons/animal-crossing/villagers', 'assets/icons/animal-crossing/fish'],
  }
}

// ---------- 2XKO: the official site (Riot's "Legal Jibber Jabber" policy) ----------
// 2xko.riotgames.com/en-us/champions/ (robots.txt: "Allow: /", checked 2026-11-28, log entry 57) is the same Riot
// page kit as Wild Rift's: a champion grid in __NEXT_DATA__. Wikipedia's table stopped at 15 (no Lux, Samira or Sett),
// so the roster comes from Riot. Every 2XKO champion is a League champion, so the icon is League's square one already in
// assets/icons/lol/champions/; nothing new is downloaded. Names are spelled as in League.
async function twoXko() {
  const page = 'https://2xko.riotgames.com/en-us/champions/'
  const res = await fetch(page, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (loadout-data-script)' } })
  if (!res.ok) throw new Error(`${res.status} for ${page}`)
  const m = (await res.text()).match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (!m) throw new Error('2XKO page has no __NEXT_DATA__ any more')
  const ids = new Set()
  ;(function walk(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) return o.forEach(walk)
    const url = o.action?.payload?.url
    if (o.title && typeof url === 'string' && /^\/en-us\/champions\/[a-z0-9-]+\/$/.test(url)) ids.add(url.split('/')[3])
    for (const k of Object.keys(o)) walk(o[k])
  })(JSON.parse(m[1]))
  const lol = new Map(JSON.parse(await readFile(out('data/lol/champions.json'), 'utf8')).items.map((c) => [c.id, c]))
  const missing = [...ids].filter((id) => !lol.has(id))
  if (missing.length) throw new Error(`not League champions (refetch League first?): ${missing.join(', ')}`)
  if (ids.size < 18) throw new Error(`only ${ids.size} champions`)
  const champions = [...ids].map((id) => ({ id, name: lol.get(id).name, icon: lol.get(id).icon })).sort((a, b) => a.name.localeCompare(b.name))
  return { files: { 'data/2xko/champions.json': dataFile(page, champions, 'the champion grid; names and icons are League\'s (assets/icons/lol/champions/)') }, icons: [], iconDirs: [] }
}

// ---------- Dota 2: OpenDota's dotaconstants (MIT) and odota/web (MIT) ----------
// dotaconstants/build/heroes.json (127 heroes on 2026-11-28) and items.json; pictures on Valve's CDN. Favorite items:
// quality rare, epic, artifact or common, or a component of 2000+ gold (the Blink Daggers), costing 1000+ (no Aegis).
// Medal icons: odota/web public/assets/images/dota2/rank_icons/rank_icon_1..8.png (Herald .. Immortal, the names in its
// src/lang/en-US.json rank_tier_1..8).
async function dota() {
  const consts = 'https://raw.githubusercontent.com/odota/dotaconstants/master/build'
  const cdn = 'https://cdn.cloudflare.steamstatic.com'
  const icons = []
  const heroes = Object.values(await getJson(`${consts}/heroes.json`))
    .map((x) => ({ id: slug(x.localized_name), name: x.localized_name, attribute: x.primary_attr, roles: x.roles, icon: `assets/icons/dota-2/heroes/${slug(x.localized_name)}.webp`, iconUrl: cdn + x.img }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const x of heroes) icons.push({ url: x.iconUrl, out: out(x.icon), cover: true })
  const seen = new Set()
  const items = Object.entries(await getJson(`${consts}/items.json`))
    // " - " names are variants of another item ("Aghanim's Shard - Consumable", "Aghanim's Blessing - Roshan").
    .filter(([key, x]) => x.dname && !key.startsWith('recipe') && !/ - /.test(x.dname) && (x.cost ?? 0) >= 1000 && (['rare', 'epic', 'artifact', 'common'].includes(x.qual) || (x.qual === 'component' && x.cost >= 2000)))
    .filter(([, x]) => (seen.has(x.dname) ? false : (seen.add(x.dname), true)))
    .map(([, x]) => ({ id: slug(x.dname), name: x.dname, cost: x.cost, icon: `assets/icons/dota-2/items/${slug(x.dname)}.webp`, iconUrl: cdn + x.img }))
    .sort((a, b) => a.name.localeCompare(b.name))
  for (const x of items) icons.push({ url: x.iconUrl, out: out(x.icon), cover: true })
  const medals = ['herald', 'guardian', 'crusader', 'archon', 'legend', 'ancient', 'divine', 'immortal']
  medals.forEach((m, i) => icons.push({ url: `https://raw.githubusercontent.com/odota/web/master/public/assets/images/dota2/rank_icons/rank_icon_${i + 1}.png`, out: out(`assets/icons/dota-2/ranks/${m}.webp`), trim: true }))
  const strip = (list) => list.map(({ iconUrl, ...rest }) => rest)
  return {
    files: {
      'data/dota-2/heroes.json': dataFile(`${consts}/heroes.json`, strip(heroes)),
      'data/dota-2/items.json': dataFile(`${consts}/items.json`, strip(items), 'rare, epic, artifact or common items of 1000+ gold, and components of 2000+ (Blink Daggers)'),
    },
    icons,
    iconDirs: ['assets/icons/dota-2'],
  }
}

// ---------- Pokémon UNITE: the official roster page ----------
// unite.pokemon.com/en-us/pokemon/ renders its roster in the HTML (79 cards on 2026-11-28): each <li class="cards__item">
// has a link ../pokemon/<id>/, data-pokemon-battle-type (attacker, speedster, all-rounder, defender, supporter) and a
// roster image. The page writes one name in lower case ("ceruledge"), so the first letter of each word is capitalized.
async function pokemonUnite() {
  const page = 'https://unite.pokemon.com/en-us/pokemon/'
  const res = await fetch(page, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (loadout-data-script)' } })
  if (!res.ok) throw new Error(`${res.status} for ${page}`)
  const html = await res.text()
  const cards = [...html.matchAll(/<li class="cards__item"[\s\S]*?<\/li>/g)].map((m) => m[0])
  if (cards.length < 50) throw new Error(`only ${cards.length} Pokémon found on ${page}`)
  const capital = (s) => s.replace(/(^|[\s-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase())
  const pokemon = cards.map((c) => {
    const pageId = c.match(/href="\.\.\/pokemon\/([a-z0-9-]+)\/"/)?.[1]
    const type = c.match(/data-pokemon-battle-type="([a-z-]+)"/)?.[1]
    const img = c.match(/<img src="([^"]+)"/)?.[1]
    const rawName = (c.match(/pokemon-card__name[^>]*>\s*([^<]+?)\s*</) || c.match(/alt="([^"]+)"/))?.[1]
    if (!pageId || !type || !img || !rawName) throw new Error(`could not read a roster card: ${c.slice(0, 120)}`)
    const name = /^[a-z]/.test(rawName) ? capital(rawName) : rawName
    return { id: slug(name), name, role: type, icon: `assets/icons/pokemon-unite/pokemon/${slug(name)}.webp`, iconUrl: new URL(img, page).href }
  }).sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/pokemon-unite/pokemon.json': dataFile(page, pokemon.map(({ iconUrl, ...rest }) => rest), 'official roster page; role is the battle type') },
    icons: pokemon.map((p) => ({ url: p.iconUrl, out: out(p.icon), trim: true })),
    iconDirs: ['assets/icons/pokemon-unite'],
  }
}

// ---------- Clash Royale: RoyaleAPI's cr-api-assets and cr-api-data ----------
// cr-api-assets (under Supercell's Fan Content Policy, its LICENSE says; updated 2026-03) has 206 card images in cards/:
// 157 base cards and 49 evolutions (-ev1). cr-api-data (last updated 2023-12) names 120 of them with elixir and rarity.
// The newer 37 get their name from the file name (nameFromFile: true). Left out: the placeholders (card-*-unknown), the
// "-hero" variants and the "super-" event cards. Its README asks to clone the files rather than link to them, which is
// what this script does.
async function clashRoyale() {
  const assets = 'https://raw.githubusercontent.com/RoyaleAPI/cr-api-assets/master'
  const tree = (await getJson('https://api.github.com/repos/RoyaleAPI/cr-api-assets/git/trees/master?recursive=1')).tree
  const known = new Map((await getJson('https://raw.githubusercontent.com/RoyaleAPI/cr-api-data/master/docs/json/cards.json')).map((c) => [c.key, c]))
  const title = (key) => key.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
  const files = tree.filter((x) => /^cards\/[^/_]+\.png$/.test(x.path)).map((x) => x.path.slice(6, -4))
  const keep = (k) => !/^card-.*-unknown$/.test(k) && !/-hero$/.test(k) && !/^super-/.test(k)
  const nameOf = (key) => known.get(key)?.name ?? title(key)
  const cards = files.filter((k) => !/-ev\d$/.test(k) && keep(k)).map((k) => {
    const c = known.get(k)
    return { id: slug(nameOf(k)), name: nameOf(k), ...(c ? { elixir: c.elixir, rarity: c.rarity, type: c.type } : { nameFromFile: true }), icon: `assets/icons/clash-royale/cards/${slug(nameOf(k))}.webp`, file: k }
  }).sort((a, b) => a.name.localeCompare(b.name))
  const evolutions = files.filter((k) => /-ev\d$/.test(k) && keep(k.replace(/-ev\d$/, ''))).map((k) => {
    const base = k.replace(/-ev\d$/, '')
    const name = `${nameOf(base)} Evolution`
    return { id: slug(name), name, icon: `assets/icons/clash-royale/evolutions/${slug(name)}.webp`, file: k }
  }).sort((a, b) => a.name.localeCompare(b.name))
  const icons = [...cards, ...evolutions].map((c) => ({ url: `${assets}/cards/${c.file}.png`, out: out(c.icon), trim: true }))
  const strip = (list) => list.map(({ file, ...rest }) => rest)
  return {
    files: {
      'data/clash-royale/cards.json': dataFile(`${assets}/cards/`, strip(cards), 'names from cr-api-data (2023) where known, else from the file name'),
      'data/clash-royale/evolutions.json': dataFile(`${assets}/cards/`, strip(evolutions), 'the -ev1 card images'),
    },
    icons,
    iconDirs: ['assets/icons/clash-royale'],
  }
}

// ---------- Brawl Stars: BrawlAPI names and Brawlify's CDN pictures (MIT) ----------
// api.brawlapi.com/v1/brawlers (109 on 2026-11-28; Buzz Lightyear is released: false, so left out) and /v1/gamemodes
// (70, 61 not disabled) give names, classes and rarities by id; the pictures are in the Brawlify/CDN GitHub repo (MIT,
// "free to use for everyone") under the same ids: brawlers/borderless/<id>.png, game-modes/regular/<id>.png, and
// ranked/regular/<League>.png. (api.brawlify.com refused automated requests with 403; BrawlAPI is the source its README
// names.) Rank order was checked against the numbered ranked/tiered icons: Bronze, Silver, Gold, Diamond, Mythic,
// Legendary, Masters (I to III each), then Pro.
async function brawlStars() {
  const cdn = 'https://raw.githubusercontent.com/Brawlify/CDN/master'
  const brawlers = (await getJson('https://api.brawlapi.com/v1/brawlers')).list
    .filter((b) => b.released !== false)
    .map((b) => ({ id: slug(b.name), name: b.name, role: b.class?.name ?? null, rarity: b.rarity?.name ?? null, icon: `assets/icons/brawl-stars/brawlers/${slug(b.name)}.webp`, iconUrl: `${cdn}/brawlers/borderless/${b.id}.png` }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const seenMode = new Set()
  const modes = (await getJson('https://api.brawlapi.com/v1/gamemodes')).list
    .filter((m) => !m.disabled && m.name && (seenMode.has(m.name) ? false : (seenMode.add(m.name), true)))
    .map((m) => ({ id: slug(m.name), name: m.name, icon: `assets/icons/brawl-stars/modes/${slug(m.name)}.webp`, iconUrl: `${cdn}/game-modes/regular/${m.id}.png` }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const icons = [...brawlers, ...modes].map((x) => ({ url: x.iconUrl, out: out(x.icon), trim: true }))
  for (const league of ['Bronze', 'Silver', 'Gold', 'Diamond', 'Mythic', 'Legendary', 'Masters', 'Pro']) {
    icons.push({ url: `${cdn}/ranked/regular/${league}.png`, out: out(`assets/icons/brawl-stars/ranks/${league.toLowerCase()}.webp`), trim: true })
  }
  const strip = (list) => list.map(({ iconUrl, ...rest }) => rest)
  return {
    files: {
      'data/brawl-stars/brawlers.json': dataFile('https://api.brawlapi.com/v1/brawlers', strip(brawlers), 'released brawlers; pictures from github.com/Brawlify/CDN (MIT)'),
      'data/brawl-stars/modes.json': dataFile('https://api.brawlapi.com/v1/gamemodes', strip(modes), 'modes that are not disabled; pictures from github.com/Brawlify/CDN (MIT)'),
    },
    icons,
    iconDirs: ['assets/icons/brawl-stars'],
  }
}

// ---------- Chess: Lichess's chess-openings (CC0) and the "fantasy" piece set (MIT) ----------
// chess-openings has a.tsv .. e.tsv (eco, name, pgn): 3865 openings in 149 families on 2026-11-28 (the part of the name
// before ":"). Families are what people name as their favorite ("Sicilian Defense"). Pieces: lichess-org/lila
// public/piece/fantasy/*.svg by Maurizio Monge, MIT (lila's COPYING.md); copied as they are (raw), not shrunk.
async function chess() {
  const repo = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master'
  const families = new Map()
  for (const file of ['a', 'b', 'c', 'd', 'e']) {
    const res = await fetch(`${repo}/${file}.tsv`, { signal: AbortSignal.timeout(30000) })
    if (!res.ok) throw new Error(`${res.status} for ${file}.tsv`)
    const rows = (await res.text()).trim().split('\n')
    if (rows[0] !== 'eco\tname\tpgn') throw new Error(`${file}.tsv has an unexpected header: ${rows[0]}`)
    for (const row of rows.slice(1)) {
      const [eco, name] = row.split('\t')
      const family = name.split(':')[0].trim()
      const f = families.get(family) ?? { name: family, lines: 0, eco: new Set() }
      f.lines++
      f.eco.add(eco)
      families.set(family, f)
    }
  }
  const openings = [...families.values()]
    .map((f) => ({ id: slug(f.name), name: f.name, lines: f.lines, eco: [...f.eco].sort()[0] }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const pieces = 'https://raw.githubusercontent.com/lichess-org/lila/master/public/piece/fantasy'
  const icons = ['K', 'Q', 'R', 'B', 'N', 'P'].map((p) => ({ url: `${pieces}/w${p}.svg`, out: out(`assets/icons/chess/pieces/${p.toLowerCase()}.svg`), raw: true }))
  return {
    files: { 'data/chess/openings.json': dataFile(`${repo}/`, openings, 'one entry per family (the name before ":"); lines = how many named lines it has') },
    icons,
    iconDirs: ['assets/icons/chess'],
  }
}

// ---------- Age of Empires II: SiegeEngineers' aoe2techtree (MIT) ----------
// data/data.json "civs" has the 56 civilizations of the main game (2026-11-28; the "chronicles" folder holds the
// spin-off civs, left out). Icons: img/Civs/<lowercase name>.png. Unit names are not reliably linked in this data
// (10 of 255 have an English name), so units wait for AoE2's second pass.
async function aoe2() {
  const base = 'https://raw.githubusercontent.com/SiegeEngineers/aoe2techtree/master'
  const civs = Object.keys((await getJson(`${base}/data/data.json`)).civs)
    .map((name) => ({ id: slug(name), name, icon: `assets/icons/aoe2/civs/${slug(name)}.webp`, iconUrl: `${base}/img/Civs/${name.toLowerCase()}.png` }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/aoe2/civs.json': dataFile(`${base}/data/data.json`, civs.map(({ iconUrl, ...rest }) => rest), 'the main game\'s civs (not Chronicles)') },
    icons: civs.map((c) => ({ url: c.iconUrl, out: out(c.icon), trim: true })),
    iconDirs: ['assets/icons/aoe2'],
  }
}

// ---------- Hearthstone: HearthstoneJSON (site CC0; the card data is Copyright Blizzard) ----------
// cards.collectible.json (8328 cards on 2026-11-28) has 11 classes (cardClass) and the original class heroes HERO_01 to
// HERO_11. Each class is shown with its hero's art (art.hearthstonejson.com/v1/256x/<id>.jpg, cropped square).
async function hearthstone() {
  const cards = await getJson('https://api.hearthstonejson.com/v1/latest/enUS/cards.collectible.json')
  const label = (cls) => ({ DEMONHUNTER: 'Demon Hunter', DEATHKNIGHT: 'Death Knight' })[cls] ?? cls[0] + cls.slice(1).toLowerCase()
  const classes = cards.filter((c) => c.type === 'HERO' && /^HERO_\d+$/.test(c.id) && c.cardClass && c.cardClass !== 'NEUTRAL')
    .map((h) => ({ id: slug(label(h.cardClass)), name: label(h.cardClass), hero: h.name, icon: `assets/icons/hearthstone/classes/${slug(label(h.cardClass))}.webp`, iconUrl: `https://art.hearthstonejson.com/v1/256x/${h.id}.jpg` }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const counts = new Set(cards.map((c) => c.cardClass).filter((c) => c && c !== 'NEUTRAL'))
  if (classes.length !== counts.size) throw new Error(`found ${classes.length} class heroes for ${counts.size} classes`)
  return {
    files: { 'data/hearthstone/classes.json': dataFile('https://api.hearthstonejson.com/v1/latest/enUS/cards.collectible.json', classes.map(({ iconUrl, ...rest }) => rest), 'one per class, shown with its original hero') },
    icons: classes.map((c) => ({ url: c.iconUrl, out: out(c.icon), cover: true })),
    iconDirs: ['assets/icons/hearthstone'],
  }
}

// ---------- Pokémon (VGC & Showdown): PokéAPI's data files and sprites ----------
// Checked 2026-11-28 before any download (log entry 30): pokeapi.co's robots.txt has no rules; the data comes from the
// PokeAPI/pokeapi GitHub repo (BSD-3-Clause), not the live API, and the pictures from PokeAPI/sprites (CC0 repo; "All
// image contents within are Copyright The Pokémon Company"). Species: data/v2/csv/pokemon_species.csv (1025 on
// 2026-11-28) with English names (local_language_id 9) from pokemon_species_names.csv. Forms (Alolan, Urshifu's styles,
// Calyrex riders...) are left for the second pass. Each picture is the game sprite, trimmed of empty space and saved
// at 64 px, quality 0.75, so 1025 of them fit the 3 MB budget (icons are drawn at 36 to 44 px).
// Types: types.csv ids 1 to 18 (19 "stellar" is only a Tera type, 10001+ are not battle types); the icon is the symbol
// at the left end of the Scarlet/Violet type banner, clipped to a circle.
export const parseCsv = (text) => {
  const rows = []
  let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head, ...body] = rows.filter((r) => r.length > 1)
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])))
}
async function pokemonVgc() {
  const csv = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv'
  const sprites = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites'
  const getCsv = async (name) => {
    const res = await fetch(`${csv}/${name}`, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
    if (!res.ok) throw new Error(`${res.status} for ${name}`)
    return parseCsv(await res.text())
  }
  const names = new Map((await getCsv('pokemon_species_names.csv')).filter((r) => r.local_language_id === '9').map((r) => [r.pokemon_species_id, r.name]))
  const pokemon = (await getCsv('pokemon_species.csv')).map((s) => {
    const name = names.get(s.id)
    if (!name) throw new Error(`no English name for species ${s.id}`)
    return { id: s.identifier, name, num: Number(s.id), gen: Number(s.generation_id), icon: `assets/icons/pokemon-vgc/pokemon/${s.identifier}.webp` }
  }).sort((a, b) => a.num - b.num)
  for (const p of pokemon) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) throw new Error(`odd id ${p.id}`)
  const types = (await getCsv('types.csv')).filter((t) => Number(t.id) >= 1 && Number(t.id) <= 18)
  return {
    files: { 'data/pokemon-vgc/pokemon.json': dataFile(`${csv}/pokemon_species.csv`, pokemon, 'every species by National Dex number, English names; forms not yet included') },
    icons: [
      ...pokemon.map((p) => ({ url: `${sprites}/pokemon/${p.num}.png`, out: out(p.icon), trim: true, width: 64, height: 64, quality: 0.75 })),
      ...types.map((t) => ({ url: `${sprites}/types/generation-ix/scarlet-violet/${t.id}.png`, out: out(`assets/icons/pokemon-vgc/types/${t.identifier}.webp`), crop: [0.03, 0, 0.22, 1], round: true })),
    ],
    iconDirs: ['assets/icons/pokemon-vgc'],
  }
}

// ---------- Marvel Rivals: the official site's hero list ----------
// Checked 2026-11-28 before use (log entry 32): marvelrivals.com and its picture host r.res.easebar.com have no
// robots.txt (both 404), and no site terms about reuse were found (its links go to the game's user agreement only).
// The home page has one <div class="heroNewsList"> per hero (54 on 2026-11-28) with data-name, data-tag (the role, or
// "VANGUARD DUELIST STRATEGIST" for Deadpool) and four pictures; the first is the hero's head portrait (head_<n>.png on
// marvelrivals.com for older heroes, a dated file on r.res.easebar.com for newer ones). Names are mostly in capitals,
// so they are title-cased here ("SPIDER-MAN" -> "Spider-Man", "CLOAK&DAGGER" -> "Cloak & Dagger").
export const rivalsName = (raw) => {
  const name = raw.trim().replace(/\s*&\s*/g, ' & ')
  if (name !== name.toUpperCase()) return name // already written by hand ("Gorr the God Butcher", "Emma Frost")
  return name.toLowerCase().split(' ').map((w, i) => (w === 'the' && i > 0 ? w : w.split('-').map((p) => p && p[0].toUpperCase() + p.slice(1)).join('-'))).join(' ')
}
async function marvelRivals() {
  const page = 'https://www.marvelrivals.com/'
  const res = await fetch(page, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${page}`)
  const html = await res.text()
  const ROLES = { VANGUARD: 'Vanguard', DUELIST: 'Duelist', STRATEGIST: 'Strategist' }
  const heroes = [...html.matchAll(/<div class="heroNewsList">\s*<a [^>]*data-tag="([^"]+)" data-name="([^"]+)"[^>]*>\s*<img src="([^"]+)"/g)].map(([, tag, raw, img]) => {
    const roles = tag.trim().split(/\s+/).map((t) => ROLES[t])
    if (!roles.length || roles.some((r) => !r)) throw new Error(`unknown role "${tag}" for ${raw}`)
    if (!/^https:\/\/(www\.marvelrivals\.com|r\.res\.easebar\.com)\//.test(img)) throw new Error(`picture from an unexpected host: ${img}`)
    const name = rivalsName(raw)
    if (/[<>]/.test(name)) throw new Error(`markup in a name: ${name}`)
    return { id: slug(name), name, ...(roles.length === 1 ? { role: roles[0] } : { roles }), icon: `assets/icons/marvel-rivals/heroes/${slug(name)}.webp`, img }
  }).sort((a, b) => a.name.localeCompare(b.name))
  if (heroes.length < 40) throw new Error(`only ${heroes.length} heroes found; the page layout may have changed`)
  return {
    files: { 'data/marvel-rivals/heroes.json': dataFile(page, heroes.map(({ img, ...rest }) => rest), 'the hero list on the official home page; roles from its tags') },
    icons: heroes.map((h) => ({ url: h.img, out: out(h.icon) })),
    iconDirs: ['assets/icons/marvel-rivals'],
  }
}

// ---------- Overwatch 2: OverFast API (MIT), which reads Blizzard's own site ----------
// Checked 2026-11-28 before use (log entry 33): overfast-api.tekrop.fr's robots.txt allows everything, Blizzard's
// overwatch.blizzard.com only blocks login and placeholder pages, and the picture hosts (a CloudFront bucket and
// Blizzard's image CDN) have no robots.txt. /heroes (54 on 2026-11-28) gives key, name, portrait (256 px face), role
// and subrole. /roles gives the three role icons, white SVGs, copied as they are and drawn as masks. /maps (59) is
// narrowed to the six main modes (control, escort, hybrid, push, flashpoint, clash: 38 maps), so no arena,
// deathmatch, practice or workshop maps; their screenshots are cropped to wide strips like Valorant's maps.
async function overwatch() {
  const api = 'https://overfast-api.tekrop.fr'
  const MAIN_MODES = ['control', 'escort', 'hybrid', 'push', 'flashpoint', 'clash']
  const ROLE = { tank: 'Tank', damage: 'Damage', support: 'Support' }
  const cap = (s) => s[0].toUpperCase() + s.slice(1)
  const heroes = (await getJson(`${api}/heroes`)).map((h) => {
    if (!ROLE[h.role]) throw new Error(`unknown role "${h.role}" for ${h.name}`)
    if (!h.portrait) throw new Error(`no portrait for ${h.name}`)
    return { id: slug(h.name), name: h.name, role: ROLE[h.role], subrole: h.subrole ? cap(h.subrole) : undefined, icon: `assets/icons/overwatch-2/heroes/${slug(h.name)}.webp`, url: h.portrait }
  }).sort((a, b) => a.name.localeCompare(b.name))
  // A map whose screenshot is missing (Grímsvötn gave 404 on 2026-11-28) is kept, with no picture.
  const hasPicture = async (url) => (await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(30000) })).ok
  const maps = []
  for (const m of (await getJson(`${api}/maps`)).filter((m) => m.gamemodes.some((g) => MAIN_MODES.includes(g)))) {
    const pic = m.screenshot && (await hasPicture(m.screenshot))
    if (!pic) console.log(`overwatch-2: no screenshot for ${m.name}, kept without a picture`)
    maps.push({ id: slug(m.name), name: m.name, modes: m.gamemodes.filter((g) => MAIN_MODES.includes(g)).map(cap), ...(pic ? { icon: `assets/icons/overwatch-2/maps/${slug(m.name)}.webp`, url: m.screenshot } : {}) })
  }
  maps.sort((a, b) => a.name.localeCompare(b.name))
  const roles = await getJson(`${api}/roles`)
  for (const x of [...heroes, ...maps]) if (/[<>]/.test(x.name)) throw new Error(`markup in a name: ${x.name}`)
  const strip = (list) => list.map(({ url, ...rest }) => rest)
  return {
    files: {
      'data/overwatch-2/heroes.json': dataFile(`${api}/heroes`, strip(heroes), 'OverFast API (MIT), read from Blizzard\'s site; role and subrole as Blizzard lists them'),
      'data/overwatch-2/maps.json': dataFile(`${api}/maps`, strip(maps), 'maps of the six main modes only'),
    },
    icons: [
      ...heroes.map((h) => ({ url: h.url, out: out(h.icon) })),
      ...maps.filter((m) => m.icon).map((m) => ({ url: m.url, out: out(m.icon), width: 192, height: 56, cover: true })),
      ...roles.filter((r) => ROLE[r.key]).map((r) => ({ url: r.icon, out: out(`assets/icons/overwatch-2/roles/${r.key}.svg`), raw: true })),
    ],
    iconDirs: ['assets/icons/overwatch-2'],
  }
}

// ---------- Rainbow Six Siege: marcopixel/r6operators (MIT, icons remade by hand) ----------
// Checked 2026-11-28 before use (log entry 36): Ubisoft's terms forbid "Data scraping or mining our Services", so
// nothing is copied from Ubisoft's own site. This community repo (MIT; "not affiliated with Ubisoft") has one folder per
// operator with an index.ts (name, role: "Attacker" or "Defender") and a hand-made SVG icon; 82 folders on 2026-11-28,
// last updated 2025-09-14 (Denari), so newer operators are missing. The five recruit_* folders are generic recruits,
// not operators, and are left out. The SVGs are 40 to 70 KB, so they are drawn to 96 px WebP (svg: true).
async function r6siege() {
  const repo = 'marcopixel/r6operators'
  const raw = `https://raw.githubusercontent.com/${repo}/master/operators`
  const folders = (await getJson(`https://api.github.com/repos/${repo}/contents/operators`))
    .filter((x) => x.type === 'dir' && /^[a-z0-9]+$/.test(x.name)).map((x) => x.name)
  const operators = []
  for (const folder of folders) {
    const res = await fetch(`${raw}/${folder}/index.ts`, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
    if (!res.ok) throw new Error(`${res.status} for ${folder}/index.ts`)
    const ts = await res.text()
    const name = ts.match(/\bname:\s*"([^"]+)"/)?.[1]
    const side = ts.match(/\brole:\s*"([^"]+)"/)?.[1]
    if (!name || !['Attacker', 'Defender'].includes(side)) throw new Error(`${folder}: name "${name}", role "${side}"`)
    if (/[<>]/.test(name)) throw new Error(`markup in a name: ${name}`)
    operators.push({ id: folder, name, role: side, icon: `assets/icons/r6-siege/operators/${folder}.webp` })
  }
  operators.sort((a, b) => a.name.localeCompare(b.name))
  return {
    // One file per side, so the "Top attackers" picker only offers attackers.
    files: {
      'data/r6-siege/attackers.json': dataFile(`https://github.com/${repo}`, operators.filter((o) => o.role === 'Attacker').map(({ role, ...o }) => o), 'attackers to Denari (the list\'s last update, 2025-09-14)'),
      'data/r6-siege/defenders.json': dataFile(`https://github.com/${repo}`, operators.filter((o) => o.role === 'Defender').map(({ role, ...o }) => o), 'defenders to Denari (the list\'s last update, 2025-09-14)'),
    },
    icons: operators.map((o) => ({ url: `${raw}/${o.id}/${o.id}.svg`, out: out(o.icon), svg: true, trim: true })),
    iconDirs: ['assets/icons/r6-siege'],
  }
}

// ---------- Team Fortress 2: the nine classes, with their emblems from the official TF2 wiki ----------
// Checked 2026-11-28 before use (log entry 38): teamfortress.com has no robots.txt and links the nine classes
// (classes.php?class=scout ... spy); wiki.teamfortress.com's robots.txt allows article and File: pages (it blocks
// api.php, Special: and action= URLs). Each class's emblem is File:Leaderboard_class_<class>.png (64 x 64), "extracted
// from the game Team Fortress 2. The copyright for it is held by Valve Corporation". The image address is read from
// that File: page, so nothing is guessed.
async function tf2() {
  const wiki = 'https://wiki.teamfortress.com'
  const CLASSES = ['scout', 'soldier', 'pyro', 'demoman', 'heavy', 'engineer', 'medic', 'sniper', 'spy']
  const classes = []
  for (const id of CLASSES) {
    const page = `${wiki}/wiki/File:Leaderboard_class_${id}.png`
    const res = await fetch(page, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
    if (!res.ok) throw new Error(`${res.status} for ${page}`)
    const path = (await res.text()).match(new RegExp(`href="(/w/images/[0-9a-f]/[0-9a-f]{2}/Leaderboard_class_${id}\\.png)"`))?.[1]
    if (!path) throw new Error(`no image address on ${page}`)
    classes.push({ id, name: id[0].toUpperCase() + id.slice(1), icon: `assets/icons/tf2/classes/${id}.webp`, url: wiki + path })
  }
  return {
    files: { 'data/tf2/classes.json': dataFile('https://www.teamfortress.com/classes.php', classes.map(({ url, ...c }) => c), 'the nine classes in the official order; emblems from the TF2 wiki (Copyright Valve)') },
    icons: classes.map((c) => ({ url: c.url, out: out(c.icon), width: 64, height: 64 })),
    iconDirs: ['assets/icons/tf2'],
  }
}

// ---------- Counter-Strike 2: ByMykel's CSGO-API (MIT) ----------
// Checked 2026-11-28 before use (log entry 39): the API is JSON files in the ByMykel/CSGO-API GitHub repo (MIT; the old
// bymykel.github.io address now 404s); its pictures are on Steam's community CDN, whose robots.txt (steamcommunity.com's)
// does not block /economy/image. base_weapons.json (75) is narrowed to guns and knives (Pistols, Rifles, Heavy, SMGs,
// Knives: 56), agents.json has 63 agents with their side. skins.json (2246) has no icons here (too many for the
// budget): Doppler-style phases get their phase in the name ("★ Bayonet | Doppler (Ruby)"), and an exact repeat with
// no phase (the same finish under a second paint index) is kept once.
// Card ids are at most 40 characters (src/slots.mjs). A longer slug is cut at a word and given a short hash of the full
// name, so it stays readable, the same on every run, and unique ("bloody-darryl-the-strapped-the-6q2kfh").
const hash6 = (name) => { let h = 0x811c9dc5; for (const ch of name) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(36).padStart(7, '0').slice(-6) } // FNV-1a
const hashedId = (name) => slug(name).slice(0, 33).replace(/-[^-]*$/, '') + '-' + hash6(name)
export const shortId = (name) => (slug(name).length <= 40 ? slug(name) : hashedId(name))
async function cs2() {
  const api = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en'
  const GUNS = ['Pistols', 'Rifles', 'Heavy', 'SMGs', 'Knives']
  const plain = (s) => s.replace(/^★\s*/, '')
  // The default knife comes twice (one per side, both "Knife"); a favorite weapon is the same either way, so keep one.
  const weapons = (await getJson(`${api}/base_weapons.json`)).filter((w) => GUNS.includes(w.category?.name) && w.image)
    .filter((w, i, all) => all.findIndex((x) => x.name === w.name) === i)
    .map((w) => ({ id: slug(w.name), name: w.name, category: w.category.name, icon: `assets/icons/cs2/weapons/${slug(w.name)}.webp`, url: w.image }))
    .sort((a, b) => GUNS.indexOf(a.category) - GUNS.indexOf(b.category) || a.name.localeCompare(b.name))
  const agents = (await getJson(`${api}/agents.json`)).filter((a) => a.image)
    .map((a) => ({ id: shortId(a.name), name: a.name, role: a.team?.name, icon: `assets/icons/cs2/agents/${shortId(a.name)}.webp`, url: a.image }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const seen = new Set()
  const skins = []
  for (const s of await getJson(`${api}/skins.json`)) {
    const name = s.phase ? `${s.name} (${s.phase})` : s.name
    if (seen.has(name)) continue
    seen.add(name)
    // Two names can slug alike when they differ only in letters slug drops ("Sunset Storm 壱" and "弐"): hash the second.
    let id = shortId(plain(name))
    if (skins.some((x) => x.id === id)) id = hashedId(plain(name))
    skins.push({ id, name, category: s.category?.name })
  }
  skins.sort((a, b) => plain(a.name).localeCompare(plain(b.name)))
  for (const x of [...weapons, ...agents, ...skins]) {
    if (/[<>]/.test(x.name)) throw new Error(`markup in a name: ${x.name}`)
    if (x.id.length > 40) throw new Error(`id over 40 characters: ${x.id}`)
  }
  const strip = (list) => list.map(({ url, ...rest }) => rest)
  return {
    files: {
      // The gun renders are dark grey: iconStyle 'backdrop' gives them a light backdrop in dark mode.
      'data/cs2/weapons.json': { ...dataFile(`${api}/base_weapons.json`, strip(weapons), 'guns and knives only'), iconStyle: 'backdrop' },
      'data/cs2/agents.json': dataFile(`${api}/agents.json`, strip(agents), 'role is the side'),
      'data/cs2/skins.json': dataFile(`${api}/skins.json`, skins, 'names only; phases kept apart, exact repeats kept once'),
    },
    icons: [
      ...weapons.map((w) => ({ url: w.url, out: out(w.icon), width: 192, height: 56, trim: true })),
      ...agents.map((a) => ({ url: a.url, out: out(a.icon), trim: true })),
    ],
    iconDirs: ['assets/icons/cs2'],
  }
}

// ---------- Fortnite: Fortnite-API's outfit list ----------
// Checked 2026-11-28 before use (log entry 41): fortnite-api.com's robots.txt allows everything and the cosmetics list
// answers without an API key; Epic's robots.txt allows Claude's agents. Epic's Fan Content Policy allows free,
// noncommercial sites and asks for its disclaimer (in the footer and assets/credits.md, tested). Outfits: 3073 on
// 2026-11-28, names only (too many for the icon budget). Left out: NPC outfits (ids ending _NPC) and placeholder names
// ("TBD", "null", "NPC"); names are trimmed and each kept once (style variants share a name).
async function fortnite() {
  const url = 'https://fortnite-api.com/v2/cosmetics/br/search/all?type=outfit'
  const res = await getJson(url)
  if (res.status !== 200 || !Array.isArray(res.data)) throw new Error(`unexpected answer from ${url}`)
  const seen = new Set()
  const outfits = []
  for (const o of res.data) {
    const name = (o.name ?? '').trim().replace(/\s+/g, ' ')
    if (!name || /_NPC$/i.test(o.id) || /^(TBD|null|NPC)$/i.test(name) || seen.has(name.toLowerCase())) continue
    if (/[<>]/.test(name)) throw new Error(`markup in a name: ${name}`)
    seen.add(name.toLowerCase())
    let id = shortId(name)
    if (!id) id = 'outfit-' + hash6(name) // a name with no letters slug can keep
    else if (outfits.some((x) => x.id === id)) id = hashedId(name) // two names that slug alike
    outfits.push({ id, name, rarity: o.rarity?.displayValue })
  }
  outfits.sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: { 'data/fortnite/outfits.json': dataFile(url, outfits, 'outfits, names only; NPCs and placeholders left out, each name once') },
    icons: [],
    iconDirs: [],
  }
}

// ---------- Rosters from a Wikipedia article (fighting games) ----------
// Wikipedia's robots.txt allows /wiki/ article pages (not /w/ or /api/), and a roster is a list of facts. wikiRoster
// reads the bulleted lists inside one section (from its heading id to the next <h2>) and returns each item with the
// sub-heading it sits under ("Base roster", "Season 1"...), whether it is bold (new to the series) or italic (a guest),
// its footnote letters (notes: "b" for Tekken 8's "Unplayable boss") and, for "Name: description" items, the
// description (desc), so each game can leave out unplayable or unreleased entries.
// It stops if the section is missing or has too few names, so a changed page can't quietly empty a game.
async function wikiRoster(title, sectionId, min, clean = (s) => s) { // clean: a per-game name cleanup run before the length check
  const url = `https://en.wikipedia.org/wiki/${title}`
  const res = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'loadout-data-script' } })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  const html = await res.text()
  const start = html.indexOf(`id="${sectionId}"`)
  if (start < 0) throw new Error(`no section "${sectionId}" on ${url}`)
  // Footnote letters ([a], [b]...) become a "\u0001x" marker so they survive stripping tags; other <sup> (citations) go.
  const section = html.slice(start, html.indexOf('<h2', start + 10)).replace(/<style.*?<\/style>/gs, '')
    .replace(/<sup[^>]*>(.*?)<\/sup>/gs, (_, inner) => { const t = inner.replace(/<[^>]*>/g, '').replace(/[[\]]/g, '').trim(); return /^[a-z]$/.test(t) ? `\u0001${t}` : '' })
  const text = (s) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, '\'').replace(/&nbsp;/g, ' ').trim()
  const items = []
  const prose = [] // the section's paragraphs, for notes like "X will be released in early 2027"
  let group = '' // the nearest label: a sub-heading, a bold line or a table heading (<th>, entry 53)
  let heading = '' // the nearest real sub-heading (<h3>/<h4>) only, which table headings never overwrite
  for (const m of section.matchAll(/<(p|dt|h3|h4|th)[^>]*>(.*?)<\/\1>|<li(?:\s[^>]*)?>(.*?)<\/li>/gs)) {
    if (m[2] !== undefined) {
      const t = text(m[2]).replace(/\u0001./g, '').replace(/\s*\[\s*edit\s*\]$/, '')
      if (t && t.length < 40) { group = t; if (m[1] === 'h3' || m[1] === 'h4') heading = t } else if (t) prose.push(t)
      continue
    }
    const full = text(m[3])
    const colon = full.indexOf(': ')
    const head = colon > 0 ? full.slice(0, colon) : full
    const notes = [...head.matchAll(/\u0001(.)/g)].map((x) => x[1]).join('')
    const name = clean(head.replace(/\u0001./g, '').trim())
    if (!name || name.length > 40 || /[<>]/.test(name)) continue
    items.push({ name, group, heading, notes, desc: colon > 0 ? full.slice(colon + 2).replace(/\u0001./g, '') : '', bold: /^\s*<b[\s>]/.test(m[3]), italic: /^\s*<i[\s>]/.test(m[3]) }) // tags may carry an id (<i id="mw...">)
  }
  if (items.length < min) throw new Error(`only ${items.length} names in "${sectionId}" on ${url}`)
  return { url: `${url}#${sectionId}`, items, prose }
}

// Street Fighter 6: the roster from Wikipedia's article (checked 2026-11-28, log entry 45): the base roster of 18 and
// the season passes, 34 names (Season 4 included as the article lists it). Capcom's streetfighter.com answers automated
// requests with 403, even for robots.txt, so nothing comes from it. No pictures.
async function sf6() {
  const { url, items } = await wikiRoster('Street_Fighter_6', 'Characters', 30)
  const characters = items.map((c) => ({ id: shortId(c.name), name: c.name, role: c.group, ...(c.italic ? { guest: true } : {}) }))
  return { files: { 'data/sf6/characters.json': dataFile(url, characters, 'role is the roster group (Base roster, Season 1...); guest = from another series') }, icons: [], iconDirs: [] }
}

// Tekken 8: Wikipedia's article (checked 2026-11-28, log entry 47), "New characters" and "Returning characters". Its
// footnotes say a = "Playable only during the story mode, unplayable boss", b = "Unplayable boss", c = "Unplayable enemy
// during the story mode", d = "Heat State transformation" (Kazuya's Devil form), e = downloadable, f = guest. Left out:
// a, b and c, and anyone whose description says they "will be released" (Yujiro Hanma, early 2027 on 2026-11-28).
// "Kazuya Mishima / Devil Kazuya" is one fighter, kept as Kazuya Mishima.
async function tekken8() {
  const { url, items, prose } = await wikiRoster('Tekken_8', 'Characters', 35)
  // Sentences like "The second guest character, Yujiro Hanma ..., will be released in early 2027."
  const upcoming = prose.join(' ').split(/(?<=\.)\s+/).filter((x) => /will be released/i.test(x))
  const characters = items
    .filter((c) => !/[abc]/.test(c.notes) && !/will be released/i.test(c.desc) && !upcoming.some((x) => x.includes(c.name)))
    .map((c) => {
      const name = c.name.split(' / ')[0].trim()
      return { id: shortId(name), name, role: c.notes.includes('e') ? 'DLC' : 'Base roster', ...(c.notes.includes('f') ? { guest: true } : {}) }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
  return { files: { 'data/tekken-8/characters.json': dataFile(url, characters, 'playable characters only; role is Base roster or DLC') }, icons: [], iconDirs: [] }
}

// Mortal Kombat 1: Wikipedia's article "Mortal_Kombat_1" (checked 2026-11-28, log entry 48). Its Characters section has
// the playable fighters (the base roster of 22, Shang Tsung, and two packs of six, guests in italics) and then a
// "Kameo Fighters" sub-section with the partner roster (15 in the base game and six more). Names before that heading
// are fighters, names after it are Kameos. Footnote lines ("↑ Unlockable via...") are too long to count as names.
async function mk1() {
  const { url, items } = await wikiRoster('Mortal_Kombat_1', 'Characters', 40)
  const kameoAt = items.findIndex((c) => /^Kameo Fighters/.test(c.heading))
  if (kameoAt < 20) throw new Error('could not find the Kameo Fighters heading after the fighters')
  const clean = (list) => list.filter((c) => !/^[↑\d]/.test(c.name))
  const fighters = clean(items.slice(0, kameoAt)).map((c) => ({ id: shortId(c.name), name: c.name, ...(c.italic ? { guest: true } : {}) })).sort((a, b) => a.name.localeCompare(b.name))
  const kameos = clean(items.slice(kameoAt)).map((c) => ({ id: shortId(c.name), name: c.name })).sort((a, b) => a.name.localeCompare(b.name))
  return {
    files: {
      'data/mk1/fighters.json': dataFile(url, fighters, 'playable fighters; guest = from another series'),
      'data/mk1/kameos.json': dataFile(`https://en.wikipedia.org/wiki/Mortal_Kombat_1#Kameo_Fighters`, kameos, 'Kameo Fighters, the partner roster'),
    },
    icons: [],
    iconDirs: [],
  }
}

// Guilty Gear Strive: Wikipedia's article "Guilty_Gear_Strive" (checked 2026-11-28, log entry 49): the base roster and
// Season Passes 1 to 5 in one table, 34 names; Lucy Kushinada (Cyberpunk: Edgerunners) is the guest, in italics. The
// paragraph under the table still counts 31 (15 base, 16 DLC); the table adds Season Pass 5's Queen Dizzy, Jam and
// Robo-Ky, announced on March 22, 2026. Release dates were not checked; the list is as the table gives it.
// "Asuka R♯ / Asuka R. Kreutz" is one fighter, kept as Asuka R♯.
async function ggst() {
  const { url, items } = await wikiRoster('Guilty_Gear_Strive', 'Characters', 30)
  const characters = items.map((c) => {
    const name = c.name.split(/\s*\/\s*/)[0].trim() // "Asuka R♯ /Asuka R. Kreutz" (the page has no space after "/")
    return { id: shortId(name), name, ...(c.italic ? { guest: true } : {}) }
  })
  return { files: { 'data/ggst/characters.json': dataFile(url, characters, 'base roster and Season Passes 1-5, in the order the table lists them') }, icons: [], iconDirs: [] }
}

// Dragon Ball FighterZ: Wikipedia's article "Dragon_Ball_FighterZ" (checked 2026-11-28, log entry 50): the base roster,
// FighterZ Passes 1 to 3 and additional DLC in one table, "for a total of 45", which matches the list. Names like
// "Broly ( DBS )" lose the spaces inside the brackets.
async function dbfz() {
  const { url, items } = await wikiRoster('Dragon_Ball_FighterZ', 'Characters', 40)
  const characters = items.map((c) => {
    const name = c.name.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
    return { id: shortId(name), name }
  })
  return { files: { 'data/dbfz/characters.json': dataFile(url, characters, 'base roster, FighterZ Passes 1-3 and additional DLC, in the table\'s order') }, icons: [], iconDirs: [] }
}

// The King of Fighters XV: Wikipedia's article "The_King_of_Fighters_XV" (checked 2026-11-28, log entry 51). Fighters
// are listed by team ("Team Hero", "Team Fatal Fury"...), then "Bosses", then the DLC teams and "Single Entries". The
// footnote b marks the two non-playable bosses (Re Verse, Otoma=Raga), left out; c marks the two free playable bosses
// (Omega Rugal, Goenitz), kept. That gives 61: 39 at launch, 12 in Season 1, 6 in Season 2, 2 later and the 2 bosses,
// the same sum as the article's text. Italics mean newcomers here, not guests. The team is the picker's filter.
async function kof15() {
  const { url, items } = await wikiRoster('The_King_of_Fighters_XV', 'Characters', 50)
  const characters = items.filter((c) => !c.notes.includes('b')).map((c) => ({ id: shortId(c.name), name: c.name, role: c.group === 'Single Entries' ? 'Single entries' : c.group }))
  return { files: { 'data/kof-xv/characters.json': dataFile(url, characters, 'playable fighters; role is the team (or Bosses, Single entries)') }, icons: [], iconDirs: [] }
}

// Granblue Fantasy Versus: Rising: two Wikipedia articles (checked 2026-11-28, log entry 53). Rising's article says "All
// twenty five characters from the first game return" and lists only its 4 new base characters and 12 DLC, so the 25
// come from the first game's article ("In total, there are 25 characters"). 41 in all. Footnote lines ("↑ Guest
// character") are dropped. Rising's DLC sits in side-by-side table columns, so its season headings can't be trusted
// per name; the groups are "From the first game", "New in Rising" and "Rising DLC".
async function gbvsr() {
  const first = await wikiRoster('Granblue_Fantasy_Versus', 'Playable_characters', 20)
  const rising = await wikiRoster('Granblue_Fantasy_Versus:_Rising', 'Playable_characters', 14)
  const keep = (list) => list.filter((c) => !c.name.startsWith('↑'))
  const all = [
    ...keep(first.items).map((c) => ({ ...c, role: 'From the first game' })),
    ...keep(rising.items).map((c) => ({ ...c, role: /additions/i.test(c.group) ? 'New in Rising' : 'Rising DLC' })),
  ]
  const characters = all.map((c) => ({ id: shortId(c.name), name: c.name, role: c.role, ...(c.italic ? { guest: true } : {}) }))
  if (characters.length !== 41) throw new Error(`expected 25 + 16 = 41 characters, got ${characters.length}`)
  return { files: { 'data/gbvsr/characters.json': dataFile(`${first.url} and ${rising.url}`, characters, 'role: From the first game, New in Rising or Rising DLC') }, icons: [], iconDirs: [] }
}

// Fatal Fury: City of the Wolves: Wikipedia's article (checked 2026-11-28, log entry 54): "17 characters in its base
// roster, with an additional 18 as downloadable content", which matches the two lists. Guests (Cristiano Ronaldo,
// Salvatore Ganacci, and characters from Street Fighter, Fist of the North Star, Tokyo Revengers and Tekken) are in
// italics. DLC release dates were not checked; the list is as the article gives it.
async function fatalFury() {
  const { url, items } = await wikiRoster('Fatal_Fury:_City_of_the_Wolves', 'Characters', 30)
  const characters = items.map((c) => ({ id: shortId(c.name), name: c.name, role: /DLC/i.test(c.group) ? 'DLC' : 'Base roster', ...(c.italic ? { guest: true } : {}) }))
  if (characters.filter((c) => c.role === 'Base roster').length !== 17) throw new Error('expected 17 base characters')
  return { files: { 'data/fatal-fury-cotw/characters.json': dataFile(url, characters, 'role is Base roster or DLC; guest = from another series or real life') }, icons: [], iconDirs: [] }
}

// Virtua Fighter 5 R.E.V.O.: Wikipedia's "Virtua_Fighter_5" article (checked 2026-11-28, log entry 55): "17 playable
// characters plus the boss character Dural, with two additional characters being added in its R revision", 20 names;
// R.E.V.O. adds no characters. Dural's footnote: "DLC in Ultimate Showdown and R.E.V.O.", so Dural is kept as DLC.
// Footnote lines ("↑ DLC in...", "1 2 Added in Virtua Fighter 5 R") are dropped.
async function vf5() {
  const { url, items } = await wikiRoster('Virtua_Fighter_5', 'Characters', 15)
  const characters = items.filter((c) => !/^[↑\d]/.test(c.name)).map((c) => ({ id: shortId(c.name), name: c.name, ...(c.name === 'Dural' ? { role: 'DLC' } : {}) }))
  if (characters.length !== 20) throw new Error(`expected 17 + Dural + 2 = 20 characters, got ${characters.length}`)
  return { files: { 'data/vf5-revo/characters.json': dataFile(url, characters, 'the 17, Dural (DLC in R.E.V.O.) and the 2 added in R') }, icons: [], iconDirs: [] }
}

// Rivals of Aether II: the roster from Wikipedia's article (checked 2026-11-28, log entry 59). On that day a broken
// citation left raw wiki markup inside the first list item, so its text ends in '"> Absa'; the cleanup keeps what comes
// after the last '">'. Bold names are new to II; footnote b marks a guest. Two listed characters were not out yet:
// Burnette (December 1, 2026, per the article's Gematsu source) and the guest Mina (2027). A character is kept only
// once its release date has passed, and Mina stays out until a date is known.
const RIVALS_UPCOMING = { Burnette: '2026-12-01', Mina: '9999-12-31' }
async function rivals2() {
  const { url, items } = await wikiRoster('Rivals_of_Aether_II', 'Characters', 18, (s) => s.split('">').pop().trim())
  const today = new Date().toISOString().slice(0, 10)
  for (const name of Object.keys(RIVALS_UPCOMING)) if (!items.some((c) => c.name === name)) throw new Error(`${name} is no longer listed; recheck RIVALS_UPCOMING`)
  const characters = items.filter((c) => !(RIVALS_UPCOMING[c.name] > today)).map((c) => ({
    id: shortId(c.name), name: c.name, role: c.bold ? 'New in II' : 'From the first game', ...(c.notes.includes('b') ? { guest: true } : {}),
  }))
  if (characters.length < 18) throw new Error(`only ${characters.length} characters`)
  return { files: { 'data/rivals-2/characters.json': dataFile(url, characters, 'the article\'s list without characters not yet released; role: New in II (bold) or From the first game') }, icons: [], iconDirs: [] }
}

// Under Night In-Birth II Sys:Celes: Wikipedia has no article of its own for II, so the roster comes from the series
// article "Under_Night_In-Birth" (checked 2026-11-28, log entry 56). Each character is a list item "Name ( Japanese ...",
// split around its Japanese name, so the name is the text before " (", and the description fragments (starting with ","
// or "(") are dropped. Groups are its sub-headings: the original release and Exe:Late, II [Sys:Celes], and guests.
// The article says "a total of twenty eight characters" but lists 27, and names no other; the list is used as given.
async function uni2() {
  const { url, items } = await wikiRoster('Under_Night_In-Birth', 'Characters', 20, (s) => (/^[,(]/.test(s) ? '' : s.split(/\s*\(/)[0].trim()))
  const characters = items.map((c) => {
    const name = c.name
    const role = /guest/i.test(c.heading) ? 'Guest' : /Sys:Celes|II/.test(c.heading) ? 'New in II' : 'Original and Exe:Late'
    return { id: shortId(name), name, role, ...(role === 'Guest' ? { guest: true } : {}) }
  }).filter((c) => c.name)
  if (characters.length < 25) throw new Error(`only ${characters.length} characters`)
  return { files: { 'data/uni2/characters.json': dataFile(url, characters, 'the series article\'s list (27; its text says 28); role: Original and Exe:Late, New in II, Guest') }, icons: [], iconDirs: [] }
}

// Destiny 2: Bungie's own API (to-do D3, log entry 104), with the key Kevin registered (BUNGIE_API_KEY in .env).
// Bungie's API Terms and Conditions (bungie.net/7/en/Legal/terms, read 2026-12-01) allow non-commercial use "in
// connection with a website" and keeping "copies of API Data ... solely for uses permitted under this license"; the
// key stays confidential. Names only, no Bungie art. robots.txt on www.bungie.net does not disallow /Platform/.
// Rules: an item is an exotic weapon (itemType 3) or armor (itemType 2) at tierType 6 with a collectible (so ornaments,
// dummies and duplicates drop out); a raid is an activity of the raid activity type, named without its ": Master" or
// other suffix or a "(Epic)" tag; playlists ("Featured Encore") and the Pantheon boss-rush event are left out. Names that
// repeat are kept once.
async function destiny2() {
  const key = await envKey('BUNGIE_API_KEY')
  const base = 'https://www.bungie.net'
  const getBungie = async (path) => {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(120000), headers: { 'X-API-Key': key, 'user-agent': 'loadout-data-script' } })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`)
    return res.json()
  }
  const manifest = (await getBungie('/Platform/Destiny2/Manifest/')).Response
  const paths = manifest.jsonWorldComponentContentPaths.en
  const items = Object.values(await getBungie(paths.DestinyInventoryItemDefinition))
  const activities = Object.values(await getBungie(paths.DestinyActivityDefinition))
  const RAID = 2043403989 // DestinyActivityTypeDefinition "Raid"
  const named = (list) => {
    const seen = new Set()
    return list.filter((x) => x.name && !seen.has(x.name.toLowerCase()) && seen.add(x.name.toLowerCase()))
      .map((x) => ({ id: slug(x.name), ...x })).sort((a, b) => a.name.localeCompare(b.name))
  }
  const exotic = (type) => items.filter((i) => i.itemType === type && i.inventory?.tierType === 6 && i.collectibleHash && !i.redacted)
  const CLASS = ['titan', 'hunter', 'warlock']
  const weapons = named(exotic(3).map((i) => ({ name: i.displayProperties?.name?.trim() })))
  const armor = named(exotic(2).map((i) => ({ name: i.displayProperties?.name?.trim(), ...(CLASS[i.classType] ? { role: CLASS[i.classType] } : {}) })))
  const raids = named(activities.filter((a) => a.activityTypeHash === RAID && !a.redacted)
    .map((a) => ({ name: (a.originalDisplayProperties?.name || a.displayProperties?.name || '').split(':')[0].replace(/ [(].*[)]$/, '').trim() }))
    .filter((a) => !/^(Featured |The Pantheon$|Pantheon$)/.test(a.name)))
  const src = base + '/Platform/Destiny2/Manifest/ (version ' + manifest.version + ')'
  return {
    files: {
      'data/destiny-2/exotic-weapons.json': dataFile(src, weapons, 'DestinyInventoryItemDefinition: itemType 3, tierType 6, has a collectible'),
      'data/destiny-2/exotic-armor.json': dataFile(src, armor, 'DestinyInventoryItemDefinition: itemType 2, tierType 6, has a collectible; role is the class'),
      'data/destiny-2/raids.json': dataFile(src, raids, 'DestinyActivityDefinition: activity type Raid, name before any ":"'),
    },
    icons: [], iconDirs: [],
  }
}

const FETCHERS = { 'destiny-2': destiny2, lol, valorant, tft, 'wild-rift': wildRift, 'dota-2': dota, 'pokemon-unite': pokemonUnite, 'clash-royale': clashRoyale, 'brawl-stars': brawlStars, chess, aoe2, hearthstone, 'pokemon-vgc': pokemonVgc, 'marvel-rivals': marvelRivals, 'overwatch-2': overwatch, 'r6-siege': r6siege, tf2, cs2, fortnite, sf6, 'tekken-8': tekken8, mk1, ggst, dbfz, 'kof-xv': kof15, gbvsr, 'fatal-fury-cotw': fatalFury, 'vf5-revo': vf5, uni2, '2xko': twoXko, 'rivals-2': rivals2, genshin, zzz, 'elden-ring': eldenRing, brawlhalla, mvc, skullgirls, 'melty-blood': meltyBlood, smash, hsr, ffxiv, 'monster-hunter': monsterHunter, 'animal-crossing': acnh }

const wanted = process.argv.slice(2)
for (const name of wanted) if (!FETCHERS[name]) { console.error(`Unknown game "${name}". Known: ${Object.keys(FETCHERS).join(', ')}`); process.exit(2) }
for (const name of wanted.length ? wanted : Object.keys(FETCHERS)) {
  const started = Date.now()
  const { files, icons, iconDirs = [] } = await FETCHERS[name]()
  for (const [path, content] of Object.entries(files)) {
    const ids = content.items.map((i) => i.id)
    if (new Set(ids).size !== ids.length) throw new Error(`${path}: two items share an id`)
    await mkdir(dirname(out(path)), { recursive: true })
    await writeFile(out(path), JSON.stringify(content, null, 1) + '\n')
    console.log(`${name}: wrote ${path} (${content.count} items)`)
  }
  // Start the icon folders clean, so a removed character's icon doesn't linger.
  for (const dir of iconDirs) await rm(out(dir), { recursive: true, force: true })
  // raw icons (small SVGs, like chess pieces) are copied byte for byte; the rest are shrunk to WebP.
  const copied = []
  for (const icon of icons.filter((i) => i.raw)) {
    const res = await fetch(icon.url, { signal: AbortSignal.timeout(30000) })
    if (!res.ok) throw new Error(`${res.status} for ${icon.url}`)
    const bytes = Buffer.from(await res.arrayBuffer())
    if (/\.svg$/.test(icon.out) && !/<svg[\s>]/.test(bytes.toString('utf8'))) throw new Error(`${icon.url} is not an SVG`)
    await mkdir(dirname(icon.out), { recursive: true })
    await writeFile(icon.out, bytes)
    copied.push({ out: icon.out, bytes: bytes.length })
  }
  const toShrink = icons.filter((i) => !i.raw)
  const shrunk = [...copied, ...(toShrink.length ? await shrinkIcons(toShrink) : [])]
  const total = shrunk.reduce((s, r) => s + r.bytes, 0)
  console.log(`${name}: ${shrunk.length} icons, ${(total / 1024).toFixed(0)} KB in all (${((Date.now() - started) / 1000).toFixed(0)} s)`)
}
