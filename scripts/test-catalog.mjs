// Tests the game catalog in src/catalog.mjs. Run: node scripts/test-catalog.mjs
import assert from 'node:assert/strict'
import { CATEGORIES, GAMES, gameById, gameByName, categoryLabel } from '../src/catalog.mjs'

let checks = 0
const check = (fn) => { fn(); checks++ }

check(() => assert.equal(GAMES.length, 70, 'the prototype had 70 games'))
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
check(() => assert.deepEqual(counts, { shooters: 13, 'moba-strategy': 14, fighting: 18, smash: 5, 'racing-sports': 6, 'rpg-coop-cozy': 14 }))

check(() => assert.equal(gameById('lol').name, 'League of Legends'))
check(() => assert.equal(gameByName('Valorant').id, 'valorant'))
check(() => assert.equal(gameById('nope'), undefined))
check(() => assert.equal(categoryLabel('smash'), 'Smash Bros'))

console.log(`All catalog checks passed (${checks} checks).`)
