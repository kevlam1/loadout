// Tests the card model and its link format in src/card.mjs. Run: node scripts/test-card.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkCard, encodeCard, decodeCard, cardFromHash, emptyCard, peekGameIds, LIMITS, CARD_VERSION } from '../src/card.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const lists = {
  'lol/champions': JSON.parse(readFileSync(root + 'data/lol/champions.json', 'utf8')).items,
  'valorant/agents': JSON.parse(readFileSync(root + 'data/valorant/agents.json', 'utf8')).items,
}
// Two stand-in game definitions (the real ones come in src/games/ later).
const GAMES = {
  lol: { id: 'lol', name: 'League of Legends', slots: [
    { id: 'solo-rank', type: 'rank', label: 'Solo/Duo', tiers: [{ id: 'gold', name: 'Gold', divisions: true }, { id: 'master', name: 'Master', divisions: false }], points: { label: 'LP', max: 5000 } },
    { id: 'mains', type: 'multi-pick', label: 'Top champions', source: 'lol/champions', max: 3, roles: ['Main', 'Secondary', 'Pocket'] },
    { id: 'position', type: 'choice', label: 'Main role', options: [{ id: 'support', name: 'Support' }, { id: 'jungle', name: 'Jungle' }] },
    { id: 'hot-take', type: 'text', label: 'Hot take', max: 80 },
  ] },
  valorant: { id: 'valorant', name: 'Valorant', slots: [
    { id: 'agents', type: 'multi-pick', label: 'Top agents', source: 'valorant/agents', max: 3 },
    { id: 'hours', type: 'number', label: 'Hours', min: 0, max: 100000, integer: true },
  ] },
}
const env = {
  game: (id) => GAMES[id],
  has: (source, id) => !!lists[source]?.some((i) => i.id === id),
  name: (source, id) => lists[source]?.find((i) => i.id === id)?.name ?? id,
}

let checks = 0
const check = (fn) => { fn(); checks++ }
const fails = (text, why) => check(() => {
  const r = decodeCard(text, env)
  assert.equal(r.ok, false, `should refuse: ${why}`)
  assert.ok(Array.isArray(r.problems) && r.problems.length > 0)
})
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64url')

// ---------- a full card round-trips exactly ----------
const full = {
  name: 'Bob 🎮',
  bio: 'Support main on the ladder, Ken main in the arcade. Always down for a set.',
  tags: ['Support main', 'Ranked grinder'],
  platforms: ['pc', 'switch'],
  years: 12,
  when: ['evenings', 'weekends'],
  tz: 330,
  voice: 'sometimes',
  langs: ['English', 'Tiếng Việt'],
  looking: ['duo', 'friends'],
  inputs: ['mkb', 'controller'],
  setup: 'Viper V2, Wooting 60HE, HD 6XX',
  accent: 'plum',
  fame: ['Top 500 in season 9', 'First local win with Ken'],
  favorite: 'Chrono Trigger',
  games: [
    { id: 'lol', values: { 'solo-rank': { tier: 'gold', division: 0, points: 72, peak: { tier: 'master' } }, mains: [{ id: 'thresh', role: 'Main' }, { id: 'karma', role: 'Pocket' }, { id: 'nunu-willump' }], position: 'support', 'hot-take': 'Yuumi is <b>fine</b> & "balanced"' } },
    { id: 'valorant', values: { agents: [{ id: 'kayo' }, { id: 'sage' }], hours: 640 } },
  ],
}
const checked = checkCard(full, env)
check(() => assert.equal(checked.ok, true))
check(() => assert.deepEqual(checked.warnings, []))
check(() => assert.deepEqual(checked.card, full, 'a valid card comes back unchanged'))
const link = encodeCard(checked.card, env)
check(() => assert.match(link, /^[A-Za-z0-9_-]+$/, 'link text is URL-safe'))
check(() => assert.deepEqual(decodeCard(link, env), { ok: true, card: full, warnings: [] }, 'round trip'))
console.log(`  a full two-game card is ${link.length} characters after #card=`)
check(() => assert.ok(link.length < 900, 'a full card stays a reasonable link'))

// A minimal card.
check(() => assert.deepEqual(decodeCard(encodeCard(checkCard({ name: 'A', games: [] }, env).card, env), env), { ok: true, card: { name: 'A', games: [] }, warnings: [] }))
check(() => assert.deepEqual(emptyCard(), { name: '', games: [] }))
check(() => assert.equal(checkCard(emptyCard(), env).ok, false, 'an empty card needs a name before it can be shared'))

// ---------- profile limits ----------
const withName = (extra) => checkCard({ name: 'Bob', games: [], ...extra }, env)
check(() => assert.equal(checkCard({ name: 'x'.repeat(LIMITS.name), games: [] }, env).ok, true))
check(() => assert.equal(checkCard({ name: 'x'.repeat(LIMITS.name + 1), games: [] }, env).ok, false))
check(() => assert.equal(checkCard({ name: '   ', games: [] }, env).ok, false))
check(() => assert.equal(checkCard({ name: 'Bob‮', games: [] }, env).ok, false, 'direction override in the name'))
check(() => assert.equal(withName({ bio: 'x'.repeat(LIMITS.bio) }).ok, true))
check(() => assert.equal(withName({ bio: 'x'.repeat(LIMITS.bio + 1) }).ok, false))
check(() => assert.deepEqual(withName({ bio: '' }).card, { name: 'Bob', games: [] }, 'an empty bio is left out'))
check(() => assert.equal(withName({ tags: Array(LIMITS.tags + 1).fill('a') }).ok, false))
check(() => assert.deepEqual(withName({ tags: ['Calm', 'calm', 'CALM'] }).card.tags, ['Calm'], 'repeated tags are merged'))
check(() => assert.equal(withName({ tags: ['x'.repeat(LIMITS.tag + 1)] }).ok, false))
check(() => assert.equal(withName({ tags: [''] }).ok, false))
check(() => assert.deepEqual(withName({ platforms: ['switch', 'pc'] }).card.platforms, ['pc', 'switch'], 'platforms in a fixed order'))
check(() => assert.equal(withName({ platforms: ['pc', 'pc'] }).ok, false))
check(() => assert.equal(withName({ platforms: ['stadia'] }).ok, false))
// Playstyle and availability (entry 87).
check(() => assert.deepEqual(withName({ when: ['weekends', 'mornings'] }).card.when, ['mornings', 'weekends'], 'when in a fixed order'))
check(() => assert.equal(withName({ when: ['always'] }).ok, false))
check(() => assert.equal(withName({ when: ['evenings', 'evenings'] }).ok, false))
check(() => assert.equal(withName({ looking: ['love'] }).ok, false))
check(() => assert.equal(withName({ tz: -720 }).card.tz, -720))
check(() => assert.equal(withName({ tz: 840 }).card.tz, 840))
check(() => assert.equal(withName({ tz: 345 }).card.tz, 345, 'Nepal, +5:45'))
for (const bad of [841, -721, 7, 1.5, '60', null]) check(() => assert.equal(withName({ tz: bad }).ok, false, `tz ${bad}`))
check(() => assert.equal(withName({ voice: 'maybe' }).ok, false))
check(() => assert.deepEqual(withName({ langs: ['English', 'english'] }).card.langs, ['English'], 'repeated languages are merged'))
check(() => assert.equal(withName({ langs: Array(LIMITS.langs + 1).fill('a').map((a, i) => a + i) }).ok, false))
check(() => assert.equal(withName({ langs: ['x'.repeat(LIMITS.lang + 1)] }).ok, false))
check(() => assert.equal(withName({ langs: ['<script>'] }).card.langs[0], '<script>', 'kept as plain text; the page never parses it as HTML'))
// All-time favorite game (entry 94).
check(() => assert.equal(withName({ favorite: 'x'.repeat(LIMITS.favorite) }).ok, true))
check(() => assert.equal(withName({ favorite: 'x'.repeat(LIMITS.favorite + 1) }).ok, false))
check(() => assert.deepEqual(withName({ favorite: '' }).card, { name: 'Bob', games: [] }, 'an empty favorite is left out'))
check(() => assert.equal(withName({ favorite: 'Zelda‮' }).ok, false, 'direction override in the favorite'))
// Hall of fame (entry 93).
check(() => assert.equal(withName({ fame: Array(LIMITS.fame + 1).fill('a') }).ok, false))
check(() => assert.equal(withName({ fame: ['x'.repeat(LIMITS.moment + 1)] }).ok, false))
check(() => assert.equal(withName({ fame: [''] }).ok, false))
check(() => assert.equal(withName({ fame: ['won‮'] }).ok, false, 'direction override in a moment'))
check(() => assert.equal(withName({ fame: ['<img src=x>'] }).card.fame[0], '<img src=x>', 'kept as plain text'))
// Accent color (entry 89): green is the default and is left out; anything unknown fails.
check(() => assert.deepEqual(withName({ accent: 'green' }).card, { name: 'Bob', games: [] }, 'the default accent is not stored'))
check(() => assert.equal(withName({ accent: 'blue' }).card.accent, 'blue'))
for (const bad of ['neon', '#ff00ff', 'url(x)', '', 3]) check(() => assert.equal(withName({ accent: bad }).ok, false, `accent ${bad}`))
// Inputs and setup (entry 88).
check(() => assert.deepEqual(withName({ inputs: ['wheel', 'mkb'] }).card.inputs, ['mkb', 'wheel'], 'inputs in a fixed order'))
check(() => assert.equal(withName({ inputs: ['joystick'] }).ok, false))
check(() => assert.equal(withName({ setup: 'x'.repeat(LIMITS.setup) }).ok, true))
check(() => assert.equal(withName({ setup: 'x'.repeat(LIMITS.setup + 1) }).ok, false))
check(() => assert.equal(withName({ setup: 'mouse‮' }).ok, false, 'direction override in the setup'))
check(() => assert.deepEqual(withName({ setup: '' }).card, { name: 'Bob', games: [] }, 'an empty setup is left out'))
check(() => assert.equal(withName({ years: 0 }).card.years, 0))
check(() => assert.equal(withName({ years: 61 }).ok, false))
check(() => assert.equal(withName({ years: 2.5 }).ok, false))
check(() => assert.equal(withName({ games: Array.from({ length: LIMITS.games + 1 }, () => ({ id: 'lol', values: {} })) }).ok, false))
check(() => assert.equal(withName({ games: 'lol' }).ok, false))

// ---------- games: soft drops with warnings ----------
const soft = withName({ games: [
  { id: 'lol', values: { mains: [{ id: 'thresh' }], position: 'mid', bogus: 1 } },
  { id: 'lol', values: {} },
  { id: 'chess', values: {} },
  { id: 'NOT VALID', values: {} },
  'junk',
] })
check(() => assert.equal(soft.ok, true))
check(() => assert.deepEqual(soft.card.games, [{ id: 'lol', values: { mains: [{ id: 'thresh' }] } }]))
check(() => assert.equal(soft.warnings.length, 6, 'invalid position, unknown field, second copy, not-ready game, bad id, junk entry'))
check(() => assert.ok(soft.warnings.some((w) => w.includes('Main role'))))
check(() => assert.ok(soft.warnings.some((w) => w.includes('"chess": not a ready game'))))

// __proto__ and constructor tricks don't reach the card or Object.prototype.
const sneaky = b64('{"v":1,"n":"Eve","g":[["lol",{"__proto__":{"polluted":true},"constructor":{"x":1},"mains":[["thresh",0]]}]],"__proto__":{"admin":true}}')
const sneakyResult = decodeCard(sneaky, env)
check(() => assert.equal(sneakyResult.ok, true))
check(() => assert.deepEqual(sneakyResult.card, { name: 'Eve', games: [{ id: 'lol', values: { mains: [{ id: 'thresh', role: 'Main' }] } }] }))
check(() => assert.equal({}.polluted, undefined))
check(() => assert.equal({}.admin, undefined))
check(() => assert.equal(Object.getPrototypeOf(sneakyResult.card.games[0].values), Object.prototype))

// ---------- hostile links ----------
fails('', 'empty')
fails(undefined, 'undefined')
fails('not base64!', 'bad characters')
fails('a'.repeat(LIMITS.link + 1), 'too long')
// A link that would be a valid card (unknown top-level fields are ignored) except for its length must be refused for
// its length, so the size limit is really tested and not just the garbage inside.
const longButValid = b64(JSON.stringify({ v: 1, n: 'Bob', pad: 'x'.repeat(LIMITS.link) }))
check(() => assert.equal(decodeCard(b64(JSON.stringify({ v: 1, n: 'Bob', pad: 'x' })), env).ok, true, 'the same card short is fine'))
check(() => assert.deepEqual(decodeCard(longButValid, env), { ok: false, problems: ['link too long'] }))
fails(b64('hello'), 'not JSON')
fails(b64('[1,2,3]'), 'JSON but an array')
fails(b64('null'), 'null')
fails(b64('{"v":2,"n":"Bob"}'), 'unknown version')
fails(b64('{"n":"Bob"}'), 'no version')
fails(b64('{"v":1}'), 'no name')
fails(b64('{"v":1,"n":"<script>alert(1)</script>' + 'x'.repeat(40) + '"}'), 'name too long')
fails(b64('{"v":1,"n":"Bob","g":{}}'), 'games not a list')
fails(Buffer.from([0xff, 0xfe, 0x00, 0x7b]).toString('base64url'), 'invalid UTF-8')
check(() => assert.equal(decodeCard(b64('{"v":1,"n":"<img src=x onerror=alert(1)>"}'), env).card.name, '<img src=x onerror=alert(1)>', 'HTML stays text; the page renders it as text'))

// Random fuzz: never throws, never returns something odd.
let seed = 42
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
for (let i = 0; i < 2000; i++) {
  const len = Math.floor(rand() * 200)
  let s = ''
  if (i % 2) for (let j = 0; j < len; j++) s += 'ABCxyz019-_'[Math.floor(rand() * 11)]
  else s = b64(JSON.stringify({ v: 1, n: 'F', g: [[['lol', 'valorant', 'x'][i % 3], { mains: [[['thresh', 'zzz', 3][i % 3], Math.floor(rand() * 5) - 1]], 'solo-rank': [['gold', 'master', 7][i % 3], Math.floor(rand() * 6) - 1] }]] }))
  check(() => {
    const r = decodeCard(s, env)
    assert.equal(typeof r.ok, 'boolean')
    if (r.ok) assert.equal(checkCard(r.card, env).ok, true, 'anything decoded is a valid card')
  })
}

// ---------- in-game names ----------
const withIgn = { name: 'Bob', games: [{ id: 'lol', ign: 'Bob#NA1', values: { position: 'support' } }, { id: 'valorant', values: {} }] }
check(() => assert.deepEqual(checkCard(withIgn, env).card, withIgn))
check(() => assert.deepEqual(decodeCard(encodeCard(withIgn, env), env).card, withIgn, 'ign round-trips, and a game without one stays without'))
check(() => assert.deepEqual(decodeCard(b64('{"v":1,"n":"Bob","g":[["lol",{}]]}'), env).card.games, [{ id: 'lol', values: {} }], 'old links without ign still read'))
check(() => {
  const r = checkCard({ name: 'Bob', games: [{ id: 'lol', ign: 'x'.repeat(LIMITS.ign + 1), values: {} }] }, env)
  assert.equal(r.ok, true)
  assert.deepEqual(r.card.games, [{ id: 'lol', values: {} }], 'a too-long ign is dropped, the game stays')
  assert.equal(r.warnings.length, 1)
})
check(() => assert.equal(checkCard({ name: 'Bob', games: [{ id: 'lol', ign: 'a‮b', values: {} }] }, env).card.games[0].ign, undefined))
check(() => assert.equal(decodeCard(b64('{"v":1,"n":"Bob","g":[["lol",{},"x","extra"]]}'), env).card.games.length, 0, 'four items is not a game'))

// ---------- peeking at the games in a link ----------
check(() => assert.deepEqual(peekGameIds(link), ['lol', 'valorant']))
check(() => assert.deepEqual(peekGameIds(b64('{"v":1,"n":"x","g":[["lol",{}],["lol",{}],["BAD ID",{}],[5,{}],"junk",["chess",{}]]}')), ['lol', 'chess'], 'unique, well-formed ids only'))
for (const junk of ['', 'not base64!', b64('[]'), b64('{"g":{}}'), b64('nope'), 'a'.repeat(LIMITS.link + 1), undefined, 42]) check(() => assert.deepEqual(peekGameIds(junk), []))

// ---------- the hash ----------
check(() => assert.equal(cardFromHash('#card=abc_-1'), 'abc_-1'))
check(() => assert.equal(cardFromHash('#card='), ''))
check(() => assert.equal(cardFromHash('#other=abc'), null))
check(() => assert.equal(cardFromHash('#card=abc&x=1'), null))
check(() => assert.equal(cardFromHash(''), null))
check(() => assert.equal(CARD_VERSION, 1))

console.log(`All card checks passed (${checks} checks).`)
