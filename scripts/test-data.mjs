// Tests the copied game data in data/<game>/*.json and the icons they point to. Run: node scripts/test-data.mjs
// Counts are pinned on purpose: when a game adds a character and the data is fetched again, this test fails until the
// new count is written here, so a broken fetch (half a list) can't slip through.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const EXPECTED = {
  'data/lol/champions.json': 173, // 2026-11-28, same as Riot's Data Dragon 16.23.1
  'data/lol/items.json': 111, // 2026-11-28, Data Dragon 16.23.1, finished-item rule in scripts/fetch-data.mjs
  'data/lol/keystones.json': 17, // 2026-11-28, 5 rune trees
  'data/lol/spells.json': 9, // 2026-11-28, CLASSIC mode
  'data/tft/champions.json': 63, // 2026-11-28, Set 17
  'data/tft/traits.json': 35, // 2026-11-28, Set 17, one per name
  'data/tft/legends.json': 123, // 2026-11-28, one per species
  'data/wild-rift/champions.json': 143, // 2026-11-28, official page; Norra is Wild Rift only
  'data/dota-2/heroes.json': 127, // 2026-11-28, dotaconstants
  'data/dota-2/items.json': 107, // 2026-11-28, favorite-item rule in scripts/fetch-data.mjs
  'data/pokemon-unite/pokemon.json': 79, // 2026-11-28, official roster page
  'data/clash-royale/cards.json': 137, // 2026-11-28, cr-api-assets, no placeholders, hero or event variants
  'data/clash-royale/evolutions.json': 39, // 2026-11-28
  'data/brawl-stars/brawlers.json': 108, // 2026-11-28, released only
  'data/brawl-stars/modes.json': 61, // 2026-11-28, not disabled
  'data/chess/openings.json': 149, // 2026-11-28, opening families from lichess-org/chess-openings
  'data/aoe2/civs.json': 56, // 2026-11-28, main game civs
  'data/hearthstone/classes.json': 11, // 2026-11-28
  'data/pokemon-vgc/pokemon.json': 1025, // 2026-11-28, every species to Pecharunt, no forms yet
  'data/marvel-rivals/heroes.json': 54, // 2026-11-28, the official home page's hero list
  'data/overwatch-2/heroes.json': 54, // 2026-11-28, OverFast API
  'data/overwatch-2/maps.json': 38, // 2026-11-28, the six main modes only
  'data/r6-siege/attackers.json': 38, // 2026-11-28, r6operators to Denari
  'data/r6-siege/defenders.json': 38, // 2026-11-28
  'data/tf2/classes.json': 9, // 2026-11-28, the nine classes
  'data/cs2/weapons.json': 55, // 2026-11-28, guns and knives, one default knife
  'data/cs2/agents.json': 63, // 2026-11-28
  'data/cs2/skins.json': 2126, // 2026-11-28, phases apart, exact repeats once
  'data/fortnite/outfits.json': 2898, // 2026-11-28, no NPCs or placeholders, each name once
  'data/sf6/characters.json': 34, // 2026-11-28, base roster and Seasons 1-4 from Wikipedia
  'data/tekken-8/characters.json': 43, // 2026-11-28, playable only, Yujiro (early 2027) not yet
  'data/mk1/fighters.json': 35, // 2026-11-28, base 22 + Shang Tsung + two packs of six
  'data/mk1/kameos.json': 21, // 2026-11-28, 15 + 6
  'data/ggst/characters.json': 34, // 2026-11-28, base roster and Season Passes 1-5 as the table lists them
  'data/dbfz/characters.json': 45, // 2026-11-28, "for a total of 45"
  'data/kof-xv/characters.json': 61, // 2026-11-28, 39 + 12 + 6 + 2 + 2 playable bosses
  'data/gbvsr/characters.json': 41, // 2026-11-28, 25 from the first game + 4 new + 12 DLC
  'data/fatal-fury-cotw/characters.json': 35, // 2026-11-28, 17 base + 18 DLC
  'data/vf5-revo/characters.json': 20, // 2026-11-28, 17 + Dural + 2 from R
  'data/uni2/characters.json': 27, // 2026-11-28, the series article's list (its text says 28)
  'data/2xko/champions.json': 18, // 2026-11-28, Riot's champion gallery (Wikipedia's table had 15)
  'data/rivals-2/characters.json': 18, // 2026-11-28, without Burnette (out December 1) and Mina (2027)
  'data/genshin/characters.json': 124, // 2026-11-28, Enka.Network's avatars.json with both Travelers
  'data/destiny-2/exotic-weapons.json': 141, // 2026-12-01, Bungie API manifest (log entry 104)
  'data/destiny-2/exotic-armor.json': 141,
  'data/destiny-2/raids.json': 15,
  'data/zzz/agents.json': 62, // 2026-11-28, Enka.Network's store/zzz/avatars.json
  'data/elden-ring/classes.json': 10, // 2026-11-28, Elden Ring Fan API, the starting classes
  'data/elden-ring/weapons.json': 306, // 2026-11-28, base game
  'data/elden-ring/bosses.json': 103, // 2026-11-28, base game, first of each name
  'data/brawlhalla/legends.json': 70, // 2026-11-28, Wikipedia's weapon matrix (the article says 70)
  'data/mvc/characters.json': 56, // 2026-11-28, MvC2 on Wikipedia, 28 Marvel and 28 Capcom
  'data/skullgirls/characters.json': 18, // 2026-11-28, named in Wikipedia's Characters section
  'data/melty-blood/characters.json': 22, // 2026-11-28, launch roster and free DLC, without Twi-Lumina
  'data/ssb64/fighters.json': 12, // 2026-11-28, Wikipedia's series table (its totals row)
  'data/ssbm/fighters.json': 26,
  'data/ssbb/fighters.json': 39,
  'data/ssb4/fighters.json': 58, // 51 + 7 DLC
  'data/ssbu/fighters.json': 89, // 76 + 13 DLC
  'data/hsr/characters.json': 89, // 2026-11-28, Enka.Network's store/hsr/avatars.json, one Trailblazer
  'data/ffxiv/jobs.json': 33, // 2026-11-28, built from Kevin's icon set
  'data/monster-hunter/weapons.json': 14, // 2026-11-28, OthelloRhin/MHW_Icons_SVG
  'data/monster-hunter/monsters.json': 256, // 2026-11-28, CrimsonNynja/monster-hunter-DB, large monsters only
  'data/animal-crossing/villagers.json': 391, // 2026-11-28, alexislours/ACNHAPI (archived 2022)
  'data/animal-crossing/fish.json': 80,
  'data/valorant/agents.json': 30, // 2026-11-28
  'data/valorant/weapons.json': 21, // 2026-11-28, Melee included
  'data/valorant/maps.json': 13, // 2026-11-28, maps with bomb sites
}
const MAX_ICON_BYTES = 16 * 1024
const MAX_GAME_ICON_BYTES = 3 * 1024 * 1024

let checks = 0
const check = (fn) => { fn(); checks++ }

const files = readdirSync(join(root, 'data')).flatMap((game) => readdirSync(join(root, 'data', game)).filter((f) => f.endsWith('.json')).map((f) => `data/${game}/${f}`))
check(() => assert.deepEqual(files.sort(), Object.keys(EXPECTED).sort(), 'every data file has an expected count here'))

const iconBytesByGame = {}
for (const path of files) {
  const data = JSON.parse(readFileSync(join(root, path), 'utf8'))
  check(() => assert.match(data.source, /^https:\/\//, `${path} records its source`))
  check(() => assert.match(data.checked, /^\d{4}-\d{2}-\d{2}$/, `${path} records the date`))
  check(() => assert.equal(data.items.length, data.count, `${path} count matches its items`))
  check(() => assert.equal(data.count, EXPECTED[path], `${path} has ${EXPECTED[path]} items (update EXPECTED if the game really changed)`))
  check(() => assert.equal(new Set(data.items.map((i) => i.id)).size, data.items.length, `${path} ids are unique`))
  check(() => assert.equal(new Set(data.items.map((i) => i.name)).size, data.items.length, `${path} names are unique`))
  const game = path.split('/')[1]
  for (const item of data.items) {
    check(() => assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${path}: id "${item.id}"`))
    check(() => assert.ok(item.name && item.name.trim() === item.name, `${path}: name of ${item.id}`))
    if (item.icon) {
      const file = join(root, item.icon)
      check(() => assert.ok(existsSync(file), `${path}: icon for ${item.id} exists (${item.icon})`))
      const bytes = statSync(file).size
      check(() => assert.ok(bytes > 200 && bytes <= MAX_ICON_BYTES, `${path}: icon for ${item.id} is ${bytes} bytes`))
      iconBytesByGame[game] = (iconBytesByGame[game] || 0) + bytes
    }
  }
}
for (const [game, bytes] of Object.entries(iconBytesByGame)) check(() => assert.ok(bytes <= MAX_GAME_ICON_BYTES, `${game} icons total ${bytes} bytes`))

// Spot checks against names that are easy to get wrong (accents, apostrophes, ampersands, slashes, renamed ids).
const lol = JSON.parse(readFileSync(join(root, 'data/lol/champions.json'), 'utf8')).items
const val = JSON.parse(readFileSync(join(root, 'data/valorant/agents.json'), 'utf8')).items
const byId = (list, id) => list.find((i) => i.id === id)
check(() => assert.equal(byId(lol, 'wukong')?.name, 'Wukong'))
check(() => assert.equal(byId(lol, 'nunu-willump')?.name, 'Nunu & Willump'))
check(() => assert.equal(byId(lol, 'kaisa')?.name, "Kai'Sa"))
check(() => assert.equal(byId(lol, 'annie')?.riotId, 1))
check(() => assert.ok(!lol.some((c) => c.name === 'None'), 'no "None" placeholder'))
check(() => assert.equal(byId(val, 'kayo')?.name, 'KAY/O'))
check(() => assert.deepEqual([...new Set(val.map((a) => a.role))].sort(), ['Controller', 'Duelist', 'Initiator', 'Sentinel']))
const items = JSON.parse(readFileSync(join(root, 'data/lol/items.json'), 'utf8')).items
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8')).items
check(() => assert.ok(items.some((i) => i.name === 'Infinity Edge') && items.some((i) => i.name === "Rabadon's Deathcap"), 'the big items are in (depth is not used)'))
check(() => assert.ok(!items.some((i) => /Potion|Ward|Doran/.test(i.name)), 'no consumables, wards or starter items'))
check(() => assert.ok(items.every((i) => i.riotId < 10000), 'no game-mode copies'))
check(() => assert.deepEqual([...new Set(read('data/lol/keystones.json').map((k) => k.tree))].sort(), ['Domination', 'Inspiration', 'Precision', 'Resolve', 'Sorcery']))
check(() => assert.ok(read('data/lol/spells.json').some((s) => s.name === 'Flash')))
check(() => assert.ok(read('data/valorant/weapons.json').some((w) => w.name === 'Vandal') && read('data/valorant/weapons.json').some((w) => w.name === 'Melee')))
check(() => assert.ok(read('data/valorant/maps.json').every((m) => /Sites/.test(m.sites)), 'only maps with bomb sites'))
check(() => assert.equal(JSON.parse(readFileSync(join(root, 'data/valorant/weapons.json'), 'utf8')).iconStyle, 'mono', 'weapon art is drawn as a mask'))
check(() => assert.ok(!read('data/valorant/maps.json').some((m) => /Range|Skirmish|District/.test(m.name))))
// Pokémon: symbols, accents, colons and periods in names; numbers in National Dex order with no gaps.
const mons = read('data/pokemon-vgc/pokemon.json')
check(() => assert.equal(byId(mons, 'nidoran-f')?.name, 'Nidoran♀'))
check(() => assert.equal(byId(mons, 'flabebe')?.name, 'Flabébé'))
check(() => assert.equal(byId(mons, 'type-null')?.name, 'Type: Null'))
check(() => assert.equal(byId(mons, 'mr-mime')?.name, 'Mr. Mime'))
check(() => assert.equal(byId(mons, 'pikachu')?.num, 25))
check(() => assert.ok(mons.every((p, i) => p.num === i + 1), 'numbers run 1, 2, 3... with no gaps'))
// Marvel Rivals: names come in capitals and are title-cased by scripts/fetch-data.mjs.
const rivals = read('data/marvel-rivals/heroes.json')
check(() => assert.equal(byId(rivals, 'cloak-dagger')?.name, 'Cloak & Dagger'))
check(() => assert.equal(byId(rivals, 'spider-man')?.name, 'Spider-Man'))
check(() => assert.equal(byId(rivals, 'jeff-the-land-shark')?.name, 'Jeff the Land Shark'))
check(() => assert.equal(byId(rivals, 'the-punisher')?.name, 'The Punisher'))
check(() => assert.deepEqual(byId(rivals, 'deadpool')?.roles, ['Vanguard', 'Duelist', 'Strategist']))
check(() => assert.ok(rivals.every((h) => (h.roles ?? [h.role]).every((r) => ['Vanguard', 'Duelist', 'Strategist'].includes(r))), 'only the three roles'))
check(() => assert.ok(!rivals.some((h) => h.name === h.name.toUpperCase()), 'no names left in capitals'))
// Overwatch 2: accents and punctuation; only the three roles; no arena, deathmatch, practice or workshop maps.
const owHeroes = read('data/overwatch-2/heroes.json')
const owMaps = read('data/overwatch-2/maps.json')
check(() => assert.equal(byId(owHeroes, 'lucio')?.name, 'Lúcio'))
check(() => assert.equal(byId(owHeroes, 'soldier-76')?.name, 'Soldier: 76'))
check(() => assert.equal(byId(owHeroes, 'dva')?.role, 'Tank'))
check(() => assert.ok(owHeroes.every((h) => ['Tank', 'Damage', 'Support'].includes(h.role)), 'only the three roles'))
check(() => assert.ok(owMaps.every((m) => m.modes.length > 0) && !owMaps.some((m) => /Practice Range|Workshop/.test(m.name)), 'main-mode maps only'))
check(() => assert.equal(byId(owMaps, 'kings-row')?.name, 'King’s Row'))
// Rainbow Six Siege: accented names, each operator on exactly one side, no generic recruits.
const r6a = read('data/r6-siege/attackers.json')
const r6d = read('data/r6-siege/defenders.json')
check(() => assert.equal((byId(r6a, 'nokk') ?? byId(r6d, 'nokk'))?.name, 'Nøkk'))
check(() => assert.equal(byId(r6d, 'jager')?.name, 'Jäger'))
check(() => assert.equal(byId(r6a, 'ash')?.name, 'Ash'))
check(() => assert.ok(!r6a.some((o) => r6d.some((d) => d.id === o.id)), 'no operator on both sides'))
check(() => assert.ok(![...r6a, ...r6d].some((o) => /recruit/i.test(o.id)), 'no recruits'))
// Counter-Strike 2: phases stay apart, every id fits the 40-character limit, the two "Sunset Storm" skins stay apart.
const csSkins = read('data/cs2/skins.json')
check(() => assert.ok(csSkins.some((s) => s.name === '★ Karambit | Doppler (Ruby)') && csSkins.some((s) => s.name === '★ Karambit | Doppler (Phase 2)')))
check(() => assert.equal(csSkins.filter((s) => s.name.startsWith('Desert Eagle | Sunset Storm')).length, 2))
check(() => assert.ok([...csSkins, ...read('data/cs2/agents.json'), ...read('data/cs2/weapons.json')].every((x) => x.id.length <= 40), 'ids fit the card limit'))
// Street Fighter 6: punctuation in names, the base roster of 18, the guests flagged.
const sf = read('data/sf6/characters.json')
check(() => assert.ok(['A.K.I.', 'M. Bison', 'E. Honda', 'Chun-Li', 'C. Viper'].every((n) => sf.some((c) => c.name === n))))
check(() => assert.equal(sf.filter((c) => c.role === 'Base roster').length, 18, 'the base roster has 18'))
check(() => assert.deepEqual(sf.filter((c) => c.guest).map((c) => c.name).sort(), ['Mai', 'Terry', 'Tifa']))
// Tekken 8: only playable, released characters; Kazuya once, under his own name.
const t8 = read('data/tekken-8/characters.json')
check(() => assert.ok(!t8.some((c) => /Azazel|JACK-7|Angel Jin|Yujiro/.test(c.name)), 'no bosses, story-only or unreleased fighters'))
check(() => assert.ok(t8.some((c) => c.name === 'Kazuya Mishima') && !t8.some((c) => c.name.includes('/')), 'Kazuya Mishima, not "Kazuya Mishima / Devil Kazuya"'))
check(() => assert.deepEqual(t8.filter((c) => c.guest).map((c) => c.name), ['Clive Rosfield']))
// Mortal Kombat 1: fighters and Kameos are separate lists; the six guests are flagged.
const mkF = read('data/mk1/fighters.json')
const mkK = read('data/mk1/kameos.json')
check(() => assert.equal(mkF.filter((c) => c.guest).length, 6, 'six guest fighters'))
check(() => assert.ok(mkK.some((k) => k.name === 'Goro') && !mkF.some((f) => f.name === 'Goro'), 'Goro is a Kameo, not a fighter'))
check(() => assert.ok(!mkF.some((f) => /^[↑\d]/.test(f.name)) && !mkK.some((k) => /^[↑\d]/.test(k.name)), 'no footnote lines'))
// Guilty Gear Strive: punctuation in names, Asuka once under one name, Lucy the guest.
const gg = read('data/ggst/characters.json')
check(() => assert.ok(['I-No', 'Jack-O\'', 'Bedman?', 'A.B.A', 'Asuka R♯'].every((n) => gg.some((c) => c.name === n))))
check(() => assert.ok(!gg.some((c) => c.name.includes('/')), 'no "Asuka R♯ / Asuka R. Kreutz"'))
check(() => assert.deepEqual(gg.filter((c) => c.guest).map((c) => c.name), ['Lucy Kushinada']))
// Dragon Ball FighterZ: forms stay apart and brackets are tidy.
const fz = read('data/dbfz/characters.json')
check(() => assert.ok(['Goku', 'Goku (SSGSS)', 'Goku (Ultra Instinct)', 'Broly (DBS)', 'Android 21 (Lab Coat)'].every((n) => fz.some((c) => c.name === n))))
check(() => assert.ok(!fz.some((c) => /\(\s|\s\)/.test(c.name)), 'no spaces just inside brackets'))
// KOF XV: no non-playable bosses, the playable ones kept, accents and apostrophes intact, teams as groups.
const kof = read('data/kof-xv/characters.json')
check(() => assert.ok(!kof.some((c) => /Re Verse|Otoma/.test(c.name)) && kof.some((c) => c.name === 'Omega Rugal')))
check(() => assert.ok(['K\'', 'Ramón', 'Ángel', 'B. Jenet'].every((n) => kof.some((c) => c.name === n))))
check(() => assert.equal(kof.filter((c) => c.role === 'Team Fatal Fury').length, 3, 'teams of three'))
// Granblue Fantasy Versus: Rising: 25 + 4 + 12, no footnote lines.
const gb = read('data/gbvsr/characters.json')
check(() => assert.deepEqual(['From the first game', 'New in Rising', 'Rising DLC'].map((r) => gb.filter((c) => c.role === r).length), [25, 4, 12]))
check(() => assert.ok(!gb.some((c) => c.name.startsWith('↑')) && gb.some((c) => c.name === 'Margaret "Meg" Bluemarine')))
// Fatal Fury: City of the Wolves: 17 + 18, guests flagged, long vowels intact.
const ff = read('data/fatal-fury-cotw/characters.json')
check(() => assert.equal(ff.filter((c) => c.role === 'Base roster').length, 17))
check(() => assert.ok(ff.find((c) => c.name === 'Cristiano Ronaldo')?.guest && !ff.find((c) => c.name === 'Terry Bogard')?.guest))
check(() => assert.ok(['Ken Ryūgūji', 'Manjirō Sano', 'B. Jenet'].every((n) => ff.some((c) => c.name === n))))
// Virtua Fighter 5 R.E.V.O.: no footnote lines; Dural is there as DLC.
const vf = read('data/vf5-revo/characters.json')
check(() => assert.ok(!vf.some((c) => /^[↑\d]/.test(c.name)) && vf.find((c) => c.name === 'Dural')?.role === 'DLC'))
// Under Night In-Birth II: names without their Japanese reading; the two guests flagged.
const uni = read('data/uni2/characters.json')
check(() => assert.ok(!uni.some((c) => /[(぀-ヿ一-鿿]/.test(c.name)), 'no brackets or Japanese text in names'))
check(() => assert.deepEqual(uni.filter((c) => c.guest).map((c) => c.name).sort(), ['Akatsuki', 'Sion Eltnum Altasia']))
// 2XKO: every champion is a League champion with League's spelling and icon.
const lolChamps = new Map(read('data/lol/champions.json').map((c) => [c.id, c]))
check(() => assert.ok(read('data/2xko/champions.json').every((c) => lolChamps.get(c.id)?.name === c.name && lolChamps.get(c.id)?.icon === c.icon), 'every 2XKO champion matches League'))
// Rivals of Aether II: the broken first list item came through as just "Absa"; unreleased characters stay out.
const roa = read('data/rivals-2/characters.json')
check(() => assert.ok(roa.some((c) => c.name === 'Absa') && !roa.some((c) => /["<>{}]/.test(c.name)), 'Absa is clean'))
check(() => assert.ok(!roa.some((c) => c.name === 'Mina'), 'Mina is not out yet'))
check(() => assert.equal(roa.filter((c) => c.role === 'New in II').length, 7))
// Fortnite: no placeholder or NPC outfits, no name twice, no stray spaces.
const outfits = read('data/fortnite/outfits.json')
check(() => assert.ok(!outfits.some((o) => /^(TBD|null|NPC)$/i.test(o.name)), 'no placeholder names'))
check(() => assert.equal(new Set(outfits.map((o) => o.name.toLowerCase())).size, outfits.length, 'each name once'))
check(() => assert.ok(outfits.every((o) => o.name === o.name.trim()), 'names are trimmed'))
check(() => assert.ok(outfits.some((o) => o.name === 'Peely'), 'Peely is there'))
check(() => assert.ok(read('data/cs2/weapons.json').some((w) => w.name === 'AWP') && !read('data/cs2/weapons.json').some((w) => /Grenade|C4|Zeus/.test(w.name)), 'guns and knives only'))

console.log(`All data checks passed (${checks} checks).`)
