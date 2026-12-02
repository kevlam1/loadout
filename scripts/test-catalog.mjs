// Tests the game catalog in src/catalog.mjs and every ready game in src/games/. Run: node scripts/test-catalog.mjs
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CATEGORIES, GAMES, gameById, gameByName, categoryLabel } from '../src/catalog.mjs'
import { READY_IDS, gameDef, sourcesFor } from '../src/games/index.mjs'
import { checkSlotDef, checkValue } from '../src/slots.mjs'
import { checkCard, encodeCard, decodeCard, LIMITS } from '../src/card.mjs'
import { loadEnv } from './lib/env.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))

let checks = 0
const check = (fn) => { fn(); checks++ }

check(() => assert.equal(GAMES.length, 64, 'the prototype had 70; Kevin removed 5 on 2026-11-28 and Fall Guys on 2026-12-01'))
check(() => assert.equal(new Set(GAMES.map((g) => g.id)).size, GAMES.length, 'game ids are unique'))
check(() => assert.equal(new Set(GAMES.map((g) => g.name)).size, GAMES.length, 'game names are unique'))
check(() => assert.equal(new Set(CATEGORIES.map((c) => c.id)).size, CATEGORIES.length, 'category ids are unique'))

const categoryIds = new Set(CATEGORIES.map((c) => c.id))
for (const g of GAMES) {
  check(() => assert.match(g.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `id "${g.id}" is lowercase words joined by dashes`))
  check(() => assert.ok(g.name.trim() === g.name && g.name.length > 0, `name of ${g.id}`))
  check(() => assert.ok(g.short.length >= 1 && g.short.length <= 4, `short label of ${g.id} fits the tile`))
  check(() => assert.match(g.color, /^#[0-9a-f]{6}$/, `color of ${g.id}`))
  check(() => assert.ok(categoryIds.has(g.category), `category of ${g.id}`))
  check(() => assert.ok(['soon', 'ready'].includes(g.status), `status of ${g.id}`))
  check(() => assert.equal(typeof g.prototypeLive, 'boolean', `prototypeLive of ${g.id}`))
}
for (const c of CATEGORIES) check(() => assert.ok(GAMES.some((g) => g.category === c.id), `category ${c.id} has games`))

// Counts per category, as in the prototype (checked when the catalog was moved, 2026-11-28).
const counts = Object.fromEntries(CATEGORIES.map((c) => [c.id, GAMES.filter((g) => g.category === c.id).length]))
check(() => assert.deepEqual(counts, { shooters: 13, 'moba-strategy': 14, fighting: 16, smash: 5, 'racing-sports': 3, 'rpg-coop-cozy': 13 }))

check(() => assert.equal(gameById('lol').name, 'League of Legends'))
check(() => assert.equal(gameByName('Valorant').id, 'valorant'))
check(() => assert.equal(gameById('nope'), undefined))
check(() => assert.equal(categoryLabel('smash'), 'Smash Bros'))

// ---------- search and order on the home page grid (src/ui/catalog-view.mjs) ----------
const { matches, ordered, readySentence } = await import('../src/ui/catalog-view.mjs')
check(() => assert.equal(readySentence([{ name: 'A', status: 'ready' }, { name: 'B', status: 'soon' }]), 'A is ready. 1 more is on the way.'))
check(() => assert.match(readySentence([{ name: 'A', status: 'ready' }, { name: 'B', status: 'ready' }, { name: 'C', status: 'ready' }]), /^A, B and C are ready\./))
check(() => assert.ok(readySentence().startsWith(READY_IDS.length > 4 ? `${READY_IDS.length} games are ready, including` : gameById(READY_IDS[0]).name), 'the home page counts or names the ready games'))
check(() => assert.match(readySentence([1, 2, 3, 4, 5, 6].map((n) => ({ name: `G${n}`, status: 'ready' }))), /^6 games are ready, including G1, G2, G3 and G4./))
const { ALIAS_IDS } = await import('../src/catalog.mjs')
for (const id of ALIAS_IDS) check(() => assert.ok(gameById(id), `nickname list names a real game: ${id}`))
const found = (q) => GAMES.filter((g) => matches(g, q)).map((g) => g.id)
check(() => assert.ok(found('lol').includes('lol') && found('league').includes('lol')))
check(() => assert.deepEqual(found('ssbu'), ['ssbu'], 'a short label finds its game'))
check(() => assert.deepEqual(found('ff14'), ['ffxiv'], 'a nickname finds its game'))
check(() => assert.deepEqual(found('FF-14'), ['ffxiv'], 'spaces, case and dashes are ignored'))
check(() => assert.deepEqual(found('csgo'), ['cs2']))
check(() => assert.deepEqual(found('melee'), ['ssbm']))
check(() => assert.ok(found('pokemon').includes('pokemon-unite') && found('pokemon').includes('pokemon-vgc'), 'accents ignored: "pokemon" finds Pokémon'))
check(() => assert.deepEqual(found('zzzzqq'), []))
check(() => assert.equal(found('').length, 64, 'an empty search shows everything'))
const order = ordered(GAMES)
check(() => assert.equal(order.length, 64))
check(() => assert.deepEqual(order.slice(0, READY_IDS.length).map((g) => g.id).sort(), [...READY_IDS].sort(), 'ready games come first'))

// ---------- ready games ----------
const env = loadEnv()
check(() => assert.deepEqual(GAMES.filter((g) => g.status === 'ready').map((g) => g.id).sort(), [...READY_IDS].sort(), 'catalog "ready" matches the files in src/games/'))
for (const source of sourcesFor()) check(() => assert.ok(Array.isArray(env.lists[source]) && env.lists[source].length > 0, `data/${source}.json exists and has items`))
const knownSources = new Set(sourcesFor())

// A value for every slot, made from the slot itself, so a full card exercises everything a game offers.
function fullValue(slot) {
  const first = (source, n) => env.lists[source].slice(0, n).map((i) => i.id)
  switch (slot.type) {
    case 'rank': {
      const withDiv = slot.tiers.find((t) => t.divisions)
      const apex = slot.tiers.findLast((t) => !t.divisions)
      if (!withDiv) return { tier: slot.tiers[0].id, points: slot.points ? 50 : undefined, peak: { tier: apex.id } } // no tier has divisions (2XKO)
      return { tier: withDiv.id, division: 0, points: slot.points ? 50 : undefined, peak: apex ? { tier: apex.id } : undefined }
    }
    case 'pick': return first(slot.source, 1)[0]
    case 'multi-pick': return first(slot.source, slot.max).map((id, i) => (slot.roles?.[i] ? { id, role: slot.roles[i] } : { id }))
    case 'choice': return slot.options[slot.options.length - 1].id
    case 'chips': return slot.options.slice(0, slot.max).map((o) => o.id)
    case 'text': return 'x'.repeat(slot.max)
    case 'number': return slot.max
  }
}
const strip = (v) => JSON.parse(JSON.stringify(v)) // drops the undefined fields above

for (const id of READY_IDS) {
  const def = gameDef(id)
  check(() => assert.equal(def.name, gameById(id).name, `${id} is joined with its catalog entry`))
  check(() => assert.ok(def.slots.length >= 5, `${id} has a rich set of slots (${def.slots.length})`))
  // The in-game name hint (log entry 40) is optional; when given it is a short plain line.
  check(() => assert.ok(def.ign === undefined || (typeof def.ign === 'string' && def.ign.length >= 3 && def.ign.length <= 40 && !/[<>]/.test(def.ign)), `${id}: in-game name hint`))
  check(() => assert.equal(new Set(def.slots.map((s) => s.id)).size, def.slots.length, `${id} slot ids are unique`))
  check(() => assert.equal(def.slots.filter((s) => s.headline).length, 1, `${id} has exactly one headline slot`))
  check(() => assert.ok(def.slots.some((s) => s.headline && (s.type === 'multi-pick' || s.type === 'choice') && !s.optional), `${id}: its headline is a required top-N pick or choice`))
  for (const slot of def.slots) {
    check(() => assert.deepEqual(checkSlotDef(slot, knownSources), [], `${id}/${slot.id} is a valid slot`))
    for (const o of [...(slot.options ?? []), ...(slot.tiers ?? [])]) {
      if (o.icon) check(() => assert.ok(existsSync(root + o.icon) && statSync(root + o.icon).size > 200, `${id}/${slot.id}: icon ${o.icon} exists`))
    }
    check(() => assert.equal(checkValue(slot, strip(fullValue(slot)), env).ok, true, `${id}/${slot.id}: a full value is accepted`))
  }
  // A card with every slot of this game filled survives a link exactly.
  const values = Object.fromEntries(def.slots.map((s) => [s.id, strip(fullValue(s))]))
  const card = { name: 'Tester', games: [{ id, values }] }
  const checked = checkCard(card, env)
  check(() => assert.equal(checked.ok, true, `${id}: full card is valid`))
  check(() => assert.deepEqual(checked.warnings, [], `${id}: no warnings`))
  const link = encodeCard(checked.card, env)
  check(() => assert.deepEqual(decodeCard(link, env), { ok: true, card: checked.card, warnings: [] }, `${id}: full card round-trips`))
  console.log(`  ${id}: ${def.slots.length} slots; a card with every slot filled is ${link.length} characters after #card=`)
}

// The white Valorant role icons are flagged mono, so the page tints them (they vanish on the light theme otherwise).
check(() => assert.ok(gameDef('valorant').slots.find((s) => s.id === 'role').options.filter((o) => o.icon).every((o) => o.mono === true)))

// The most games a card holds (LIMITS.games, 12), every slot filled. With more ready games than that, the first 12.
const fullGame = (id) => ({ id, values: Object.fromEntries(gameDef(id).slots.map((s) => [s.id, strip(fullValue(s))])) })
const both = checkCard({ name: 'Tester', games: READY_IDS.slice(0, LIMITS.games).map((id) => ({ id, values: Object.fromEntries(gameDef(id).slots.map((s) => [s.id, strip(fullValue(s))])) })) }, env)
check(() => assert.equal(both.ok, true))
const bothLink = encodeCard(both.card, env)
check(() => assert.deepEqual(decodeCard(bothLink, env).card, both.card))
console.log(`  ${Math.min(READY_IDS.length, LIMITS.games)} ready games, every slot filled: ${bothLink.length} characters`)
// One game too many is refused as a whole card, not trimmed.
if (READY_IDS.length > LIMITS.games) check(() => assert.equal(checkCard({ name: 'Tester', games: READY_IDS.slice(0, LIMITS.games + 1).map(fullGame) }, env).ok, false, 'a 13th game is refused'))


// Badge icons (log entry 103): every listed game exists and its picture is in the repo.
{
  const { GAME_ICONS, GAME_ICON_FIT } = await import('../src/catalog.mjs')
  for (const [id, path] of Object.entries(GAME_ICONS)) {
    check(() => assert.ok(gameById(id), `badge icon for a real game: ${id}`))
    check(() => assert.ok(existsSync(root + 'assets/icons/' + path), `badge icon exists: ${path}`))
  }
  for (const id of GAME_ICON_FIT) check(() => assert.ok(GAME_ICONS[id], `fit only on games with an icon: ${id}`))
  console.log(`  ${Object.keys(GAME_ICONS).length} games have a badge icon; the rest keep their letters`)
}

console.log(`All catalog checks passed (${checks} checks).`)
