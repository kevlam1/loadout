// Tests src/compare.mjs (log entry 97): games in common, shared headline picks, and reading a pasted link.
// Run: node scripts/test-compare.mjs
import assert from 'node:assert/strict'
import { compareCards, linkCode } from '../src/compare.mjs'
import { checkCard, encodeCard } from '../src/card.mjs'
import { SAMPLES } from '../src/samples.mjs'
import { loadEnv } from './lib/env.mjs'

const env = loadEnv()
let checks = 0
const check = (fn) => { fn(); checks++ }
const card = (c) => checkCard(c, env).card

const bob = card(SAMPLES.bob)
const mika = card(SAMPLES.mika)
// Bob and Mika both play Valorant, and nothing else in common.
const bm = compareCards(bob, mika, env)
check(() => assert.deepEqual(bm.shared.map((s) => s.id), ['valorant']))
check(() => assert.equal(bm.onlyMine, bob.games.length - 1))
check(() => assert.equal(bm.onlyTheirs, mika.games.length - 1))
// A card compared with itself shares every game and every headline pick.
const self = compareCards(bob, bob, env)
check(() => assert.equal(self.shared.length, bob.games.length))
check(() => assert.ok(self.shared.every((s) => s.common.length > 0), 'every game has a shared headline pick'))
check(() => assert.equal(self.onlyMine, 0))
// Shared mains: two League cards with one champion in common.
const a = card({ name: 'A', games: [{ id: 'lol', values: { mains: [{ id: 'thresh' }, { id: 'karma' }] } }] })
const b = card({ name: 'B', games: [{ id: 'lol', values: { mains: [{ id: 'karma' }, { id: 'ahri' }] } }] })
check(() => assert.deepEqual(compareCards(a, b, env).shared, [{ id: 'lol', name: 'League of Legends', common: ['Karma'] }]))
// A choice headline (StarCraft II's race) matches when both picked the same one.
const z1 = card({ name: 'Z', games: [{ id: 'sc2', values: { race: 'zerg', league: 'Gold' } }] })
const z2 = card({ name: 'Y', games: [{ id: 'sc2', values: { race: 'zerg', league: 'Master' } }] })
const p = card({ name: 'P', games: [{ id: 'sc2', values: { race: 'protoss', league: 'Master' } }] })
check(() => assert.deepEqual(compareCards(z1, z2, env).shared[0].common, ['Zerg']))
check(() => assert.deepEqual(compareCards(z1, p, env).shared[0].common, []))
// No games in common.
check(() => assert.deepEqual(compareCards(a, z1, env), { shared: [], onlyMine: 1, onlyTheirs: 1 }))

// Reading a pasted link: a full link, the code alone, or junk.
const code = encodeCard(bob, env)
check(() => assert.equal(linkCode(`https://loadoutgg.vercel.app/#card=${code}`), code))
check(() => assert.equal(linkCode(`  https://loadoutgg.vercel.app/#card=${code}  `), code))
check(() => assert.equal(linkCode(code), code))
for (const junk of ['', 'hello there', 'https://example.com', '#card=', '<script>', null, 42]) check(() => assert.equal(linkCode(junk), null, String(junk)))

console.log(`All compare checks passed (${checks} checks).`)
