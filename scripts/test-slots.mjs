// Tests the slot system in src/slots.mjs against the real champion and agent lists. Run: node scripts/test-slots.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkSlotDef, checkValue, encodeValue, decodeValue, describeValue, cleanText, textLength, SLOT_TYPES } from '../src/slots.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const lists = {
  'lol/champions': JSON.parse(readFileSync(root + 'data/lol/champions.json', 'utf8')).items,
  'valorant/agents': JSON.parse(readFileSync(root + 'data/valorant/agents.json', 'utf8')).items,
}
const ctx = {
  has: (source, id) => !!lists[source]?.some((i) => i.id === id),
  name: (source, id) => lists[source]?.find((i) => i.id === id)?.name ?? id,
}

let checks = 0
const check = (fn) => { fn(); checks++ }
const ok = (slot, value, expected = value) => check(() => assert.deepEqual(checkValue(slot, value, ctx), { ok: true, value: expected }, `${slot.id} should accept ${JSON.stringify(value)}`))
const bad = (slot, value) => check(() => assert.equal(checkValue(slot, value, ctx).ok, false, `${slot.id} should refuse ${JSON.stringify(value)}`))
const roundTrip = (slot, value) => check(() => {
  const encoded = encodeValue(slot, value)
  const json = JSON.parse(JSON.stringify(encoded)) // what survives a link
  assert.deepEqual(decodeValue(slot, json, ctx), { ok: true, value }, `${slot.id} round trip of ${JSON.stringify(value)}`)
})

// A sample of hostile inputs every slot must refuse without throwing.
// (0 is not here: it is a real value for number slots, which test their own bounds.)
const JUNK = [undefined, null, true, -1, 1e309, NaN, '', ' ', '<script>alert(1)</script>', [], [[]], {}, { __proto__: { tier: 'gold' } }, () => 1, Symbol.for('x'), 'a'.repeat(5000), ['a'.repeat(5000)], { tier: { tier: 'gold' } }]

// ---------- slot definitions used below ----------
const rank = { id: 'solo-rank', type: 'rank', label: 'Solo/Duo', tiers: [{ id: 'gold', name: 'Gold', divisions: true }, { id: 'diamond', name: 'Diamond', divisions: true }, { id: 'master', name: 'Master', divisions: false }], points: { label: 'LP', max: 5000 } }
const pick = { id: 'fav-champ', type: 'pick', label: 'Favorite', source: 'lol/champions' }
const multi = { id: 'mains', type: 'multi-pick', label: 'Top champions', source: 'lol/champions', max: 3, roles: ['Main', 'Secondary', 'Pocket'] }
const multiNoRoles = { id: 'agents', type: 'multi-pick', label: 'Agents', source: 'valorant/agents', max: 2 }
const choice = { id: 'position', type: 'choice', label: 'Main role', options: [{ id: 'top', name: 'Top' }, { id: 'jungle', name: 'Jungle' }, { id: 'support', name: 'Support' }] }
const chips = { id: 'style', type: 'chips', label: 'Playstyle', max: 2, options: [{ id: 'aggressive', name: 'Aggressive' }, { id: 'calm', name: 'Calm' }, { id: 'shotcaller', name: 'Shotcaller' }] }
const text = { id: 'hot-take', type: 'text', label: 'Hot take', max: 20 }
const num = { id: 'hours', type: 'number', label: 'Hours', min: 0, max: 100000, integer: true, unit: 'hours' }
const decimal = { id: 'kd', type: 'number', label: 'K/D', min: 0, max: 20 }
const ALL = [rank, pick, multi, multiNoRoles, choice, chips, text, num, decimal]

for (const slot of ALL) check(() => assert.deepEqual(checkSlotDef(slot, new Set(Object.keys(lists))), [], `${slot.id} definition is valid`))
check(() => assert.deepEqual([...new Set(ALL.map((s) => s.type))].sort(), [...SLOT_TYPES].sort(), 'every type is tested'))

// Bad definitions are caught.
check(() => assert.ok(checkSlotDef({ id: 'Bad Id', type: 'text', label: 'x', max: 5 }).length > 0))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'nope', label: 'x' }).length > 0))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'text', label: '' , max: 5 }).length > 0))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'pick', label: 'x', source: 'lol/items' }, new Set(['lol/champions'])).length > 0, 'unknown source'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'choice', label: 'x', options: [{ id: 'a', name: 'A' }, { id: 'a', name: 'B' }] }).length > 0, 'repeated option ids'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'chips', label: 'x', max: 4, options: [{ id: 'a', name: 'A' }] }).length > 0, 'chips max above options'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'multi-pick', label: 'x', source: 'lol/champions', max: 0 }).length > 0))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'number', label: 'x', min: 5, max: 5 }).length > 0))
check(() => assert.deepEqual(checkSlotDef({ id: 'x', type: 'text', label: 'x', max: 5, display: 'fav' }), [], 'a text slot may show as a favorite'))
check(() => assert.deepEqual(checkSlotDef({ id: 'x', type: 'text', label: 'x', max: 5, display: 'stat' }), [], 'or as a stat'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'text', label: 'x', max: 5, display: 'big' }).length > 0, 'an unknown display is refused'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'number', label: 'x', min: 0, max: 5, display: 'fav' }).length > 0, 'display is only for text slots'))
check(() => assert.ok(checkSlotDef({ id: 'x', type: 'rank', label: 'x', tiers: [] }).length > 0))
check(() => assert.ok(checkSlotDef(null).length > 0))

// ---------- rank ----------
ok(rank, { tier: 'gold', division: 0 })
ok(rank, { tier: 'diamond', division: 2, points: 72 })
ok(rank, { tier: 'master', points: 312 })
ok(rank, { tier: 'gold', division: 3, peak: { tier: 'master' } })
ok(rank, { tier: 'gold', division: 1, peak: { tier: 'diamond', division: 0 } })
bad(rank, { tier: 'gold' }) // needs a division
bad(rank, { tier: 'master', division: 0 }) // has none
bad(rank, { tier: 'gold', division: 4 })
bad(rank, { tier: 'gold', division: 1.5 })
bad(rank, { tier: 'gold', division: '1' })
bad(rank, { tier: 'challenger' })
bad(rank, { tier: 'gold', division: 0, points: 5001 })
bad(rank, { tier: 'gold', division: 0, points: -1 })
bad(rank, { tier: 'gold', division: 0, points: 2.5 })
bad(rank, { tier: 'gold', division: 0, peak: { tier: 'gold' } })
bad(rank, { tier: 'gold', division: 0, peak: 'master' })
bad(rank, { tier: 'gold', division: 0, extra: 1 })
bad({ ...rank, points: undefined }, { tier: 'gold', division: 0, points: 5 }) // no points on this slot
roundTrip(rank, { tier: 'gold', division: 0 })
roundTrip(rank, { tier: 'master' }) // a tier with no divisions and no points
roundTrip(rank, { tier: 'diamond', division: 2, points: 72 })
roundTrip(rank, { tier: 'gold', division: 3, peak: { tier: 'master' } })
roundTrip(rank, { tier: 'gold', division: 1, points: 0, peak: { tier: 'diamond', division: 0 } })
check(() => assert.deepEqual(encodeValue(rank, { tier: 'master' }), ['master'], 'trailing defaults are dropped'))
check(() => assert.equal(describeValue(rank, { tier: 'diamond', division: 2, points: 72 }, ctx), 'Diamond II · 72 LP'))
check(() => assert.equal(describeValue(rank, { tier: 'gold', division: 3, peak: { tier: 'master' } }, ctx), 'Gold I (peak Master)'))

// ---------- pick ----------
ok(pick, 'thresh')
ok(pick, 'nunu-willump')
bad(pick, 'Thresh')
bad(pick, 'not-a-champion')
bad(pick, 'sage') // a Valorant agent, wrong list
roundTrip(pick, 'kaisa')
check(() => assert.equal(describeValue(pick, 'kaisa', ctx), "Kai'Sa"))

// ---------- multi-pick ----------
ok(multi, [{ id: 'thresh', role: 'Main' }, { id: 'karma', role: 'Pocket' }])
ok(multi, [{ id: 'thresh' }])
ok(multi, [{ id: 'thresh', role: null }], [{ id: 'thresh' }])
bad(multi, [])
bad(multi, [{ id: 'thresh' }, { id: 'karma' }, { id: 'rakan' }, { id: 'lulu' }]) // over max
bad(multi, [{ id: 'thresh' }, { id: 'thresh' }])
bad(multi, [{ id: 'thresh', role: 'Carry' }])
bad(multi, [{ id: 'thresh', extra: true }])
bad(multi, ['thresh'])
bad(multiNoRoles, [{ id: 'sage', role: 'Main' }])
ok(multiNoRoles, [{ id: 'kayo' }, { id: 'sage' }])
roundTrip(multi, [{ id: 'thresh', role: 'Main' }, { id: 'karma' }, { id: 'rakan', role: 'Pocket' }])
roundTrip(multiNoRoles, [{ id: 'kayo' }])
check(() => assert.deepEqual(encodeValue(multi, [{ id: 'thresh', role: 'Main' }, { id: 'karma' }]), [['thresh', 0], ['karma']]))
check(() => assert.equal(decodeValue(multi, [['thresh', 3]], ctx).ok, false, 'role index out of range'))
check(() => assert.equal(decodeValue(multi, [['thresh', 0, 'x']], ctx).ok, false))
check(() => assert.equal(decodeValue(multi, [{ id: 'thresh' }], ctx).ok, false, 'objects are not the link shape'))
check(() => assert.equal(describeValue(multi, [{ id: 'thresh' }, { id: 'nunu-willump' }], ctx), 'Thresh · Nunu & Willump'))

// ---------- choice ----------
ok(choice, 'support')
bad(choice, 'mid')
bad(choice, 'Support')
roundTrip(choice, 'jungle')
check(() => assert.equal(describeValue(choice, 'jungle', ctx), 'Jungle'))

// ---------- chips ----------
ok(chips, ['calm'])
ok(chips, ['aggressive', 'shotcaller'])
bad(chips, [])
bad(chips, ['calm', 'calm'])
bad(chips, ['calm', 'aggressive', 'shotcaller']) // over max
bad(chips, ['lazy'])
bad(chips, 'calm')
roundTrip(chips, ['shotcaller', 'calm'])
check(() => assert.equal(describeValue(chips, ['shotcaller', 'calm'], ctx), 'Shotcaller · Calm'))

// ---------- text ----------
ok(text, 'Yuumi is fine')
ok(text, '  spaced   out  ', 'spaced out')
ok(text, '<b>bold</b>') // kept as text; the page shows it as text, never HTML
ok(text, 'é'.repeat(20)) // 20 characters
ok(text, '🎮'.repeat(20)) // emoji count as one character each
bad(text, 'x'.repeat(21))
bad(text, '')
bad(text, '   ')
bad(text, 'line\nbreak')
bad(text, 'tab\there')
bad(text, 'nul\u0000')
bad(text, 'abc‮dcba') // right-to-left override
bad(text, '﻿bom')
roundTrip(text, 'GG <3 & "quotes"')
check(() => assert.equal(textLength('🎮é'), 2))
check(() => assert.equal(cleanText(42, 10), null))

// ---------- number ----------
ok(num, 0)
ok(num, 1200)
ok(num, 100000)
bad(num, -1)
bad(num, 100001)
bad(num, 1.5)
bad(num, '12')
bad(num, Infinity)
ok(decimal, 1.08)
bad(decimal, 20.01)
roundTrip(num, 4321)
roundTrip(decimal, 0.5)
check(() => assert.equal(describeValue(num, 4321, ctx), '4,321 hours'))
check(() => assert.equal(describeValue(decimal, 1.08, ctx), '1.08'))

// ---------- junk never throws and is never accepted ----------
for (const slot of ALL) {
  for (const value of JUNK) {
    check(() => assert.equal(checkValue(slot, value, ctx).ok, false, `${slot.id} refuses junk ${String(value).slice(0, 30)}`))
    check(() => assert.equal(decodeValue(slot, value, ctx).ok, false, `${slot.id} decode refuses junk ${String(value).slice(0, 30)}`))
  }
}

// checkValue returns a copy: changing the input afterwards does not change the accepted value.
check(() => {
  const input = [{ id: 'thresh', role: 'Main' }]
  const { value } = checkValue(multi, input, ctx)
  input[0].id = 'karma'
  assert.equal(value[0].id, 'thresh')
})

console.log(`All slot checks passed (${checks} checks).`)
