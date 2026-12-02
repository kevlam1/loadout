// The card: a player's profile plus the games they show, each with its slot values (src/slots.mjs).
// No browser code here (TextEncoder, btoa and atob exist in Node too), so scripts/test-card.mjs tests it in Node.
//
// A card in memory:
//   { name, bio?, tags?, platforms?, years?, when?, tz?, voice?, langs?, looking?,
//     games: [{ id: 'lol', ign?: 'Bob#NA1', values: { mains: [...], ... } }] }
// In a link it is compact JSON, base64url-encoded, after "#card=" (the part after # never reaches a server):
//   { v: 1, n: name, b: bio, t: [tags], p: [platforms], y: years, w: [when], z: tz, vc: voice, l: [langs], lf: [looking],
//     i: [inputs], s: setup, g: [[gameId, { slotId: encodedValue }, ign?]] }
//   (w, z, vc, l and lf were added 2026-12-01, entry 87; i and s in entry 88; a, the accent color, in entry 89;
//    hf, the hall of fame, in entry 93; fg, the all-time favorite game, in entry 94)
// (ign, the in-game name, was added 2026-11-28 as an optional third item, so links without it still read.)
//
// env (given by the page or the tests):
//   env.game(id)        the game's definition { id, name, slots: [...] } if it is ready, else undefined
//   env.has(source, id) whether a data list (like 'lol/champions') has an item
//   env.name(source, id) an item's name
//
// decodeCard never throws. A link that isn't a card at all fails; a single game or slot that is unknown or invalid
// (a game removed later, a renamed slot, a champion that no longer exists) is dropped with a warning, so old links
// keep showing everything that still makes sense.
import { checkValue, encodeValue, decodeValue, cleanText, ID_PATTERN } from './slots.mjs'

export const CARD_VERSION = 1
export const LIMITS = { name: 32, bio: 200, tags: 6, tag: 24, games: 12, years: 60, ign: 40, langs: 4, lang: 20, setup: 80, fame: 3, moment: 80, favorite: 40, link: 12000 }
// The card's accent color (entry 89); green is the default and is never stored. The colors themselves are in index.html.
export const ACCENTS = [
  { id: 'green', name: 'Green' }, { id: 'blue', name: 'Blue' }, { id: 'plum', name: 'Plum' },
  { id: 'rust', name: 'Rust' }, { id: 'gold', name: 'Gold' }, { id: 'rose', name: 'Rose' },
]
// What they play with, and their gear in a line (entry 88).
export const INPUTS = [
  { id: 'mkb', name: 'Mouse and keyboard' }, { id: 'controller', name: 'Controller' }, { id: 'stick', name: 'Fight stick or leverless' },
  { id: 'touch', name: 'Touch' }, { id: 'wheel', name: 'Wheel' },
]
// Playstyle and availability (entry 87): when they play, a UTC offset (never a place), voice chat, languages, and what
// they're looking for. Each is optional, and a link without them reads as before.
export const WHEN = [
  { id: 'mornings', name: 'Mornings' }, { id: 'afternoons', name: 'Afternoons' }, { id: 'evenings', name: 'Evenings' },
  { id: 'late-nights', name: 'Late nights' }, { id: 'weekends', name: 'Weekends' },
]
export const VOICE = [{ id: 'yes', name: 'Voice chat on' }, { id: 'sometimes', name: 'Voice chat sometimes' }, { id: 'no', name: 'No voice chat' }]
export const LOOKING = [
  { id: 'duo', name: 'A duo partner' }, { id: 'team', name: 'A team' }, { id: 'friends', name: 'Friends to play with' },
  { id: 'coaching', name: 'Coaching' }, { id: 'scrims', name: 'Scrims' },
]
// Minutes from UTC, in steps of 15 (India is +330, Nepal +345), from UTC-12 to UTC+14.
export const isTimeZone = (m) => Number.isInteger(m) && m >= -720 && m <= 840 && m % 15 === 0
export const tzLabel = (m) => `UTC${m < 0 ? '−' : '+'}${Math.floor(Math.abs(m) / 60)}${Math.abs(m) % 60 ? ':' + String(Math.abs(m) % 60).padStart(2, '0') : ''}`
export const PLATFORMS = [
  { id: 'pc', name: 'PC' },
  { id: 'playstation', name: 'PlayStation' },
  { id: 'xbox', name: 'Xbox' },
  { id: 'switch', name: 'Switch' },
  { id: 'mobile', name: 'Mobile' },
]

export const emptyCard = () => ({ name: '', games: [] })
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key)

// ---------- checking the profile part ----------
function checkProfile(input, problems) {
  const out = {}
  const name = cleanText(input.name, LIMITS.name)
  if (!name) { problems.push(`name: 1 to ${LIMITS.name} characters`); return null }
  out.name = name
  if (input.bio !== undefined && input.bio !== '') {
    const bio = cleanText(input.bio, LIMITS.bio)
    if (bio === null) { problems.push(`bio: up to ${LIMITS.bio} characters, no control characters`); return null }
    if (bio) out.bio = bio
  }
  if (input.tags !== undefined) {
    if (!Array.isArray(input.tags) || input.tags.length > LIMITS.tags) { problems.push(`tags: up to ${LIMITS.tags}`); return null }
    const tags = []
    for (const t of input.tags) {
      const tag = cleanText(t, LIMITS.tag)
      if (!tag) { problems.push(`tags: each 1 to ${LIMITS.tag} characters`); return null }
      if (!tags.some((x) => x.toLowerCase() === tag.toLowerCase())) tags.push(tag)
    }
    if (tags.length) out.tags = tags
  }
  if (input.platforms !== undefined) {
    if (!Array.isArray(input.platforms) || !input.platforms.every((p) => PLATFORMS.some((x) => x.id === p)) || new Set(input.platforms).size !== input.platforms.length) {
      problems.push('platforms: known platforms, each once'); return null
    }
    if (input.platforms.length) out.platforms = PLATFORMS.map((p) => p.id).filter((id) => input.platforms.includes(id))
  }
  if (input.years !== undefined) {
    if (!Number.isInteger(input.years) || input.years < 0 || input.years > LIMITS.years) { problems.push(`years: 0 to ${LIMITS.years}`); return null }
    out.years = input.years
  }
  // A list from a fixed set: known ids, each once, kept in the set's order.
  const fromSet = (key, set, label) => {
    if (input[key] === undefined) return true
    const v = input[key]
    if (!Array.isArray(v) || !v.every((x) => set.some((s) => s.id === x)) || new Set(v).size !== v.length) { problems.push(`${label}: known options, each once`); return false }
    if (v.length) out[key] = set.map((s) => s.id).filter((id) => v.includes(id))
    return true
  }
  if (!fromSet('when', WHEN, 'when') || !fromSet('looking', LOOKING, 'looking for') || !fromSet('inputs', INPUTS, 'inputs')) return null
  // All-time favorite game (entry 94): typed, so it can be any game, not only the catalog's.
  if (input.favorite !== undefined && input.favorite !== '') {
    const favorite = cleanText(input.favorite, LIMITS.favorite)
    if (!favorite) { problems.push(`favorite game: up to ${LIMITS.favorite} characters, no control characters`); return null }
    out.favorite = favorite
  }
  // Hall of fame (entry 93): up to three proud moments, each a line of plain text.
  if (input.fame !== undefined) {
    if (!Array.isArray(input.fame) || input.fame.length > LIMITS.fame) { problems.push(`hall of fame: up to ${LIMITS.fame} moments`); return null }
    const fame = []
    for (const m of input.fame) {
      const moment = cleanText(m, LIMITS.moment)
      if (!moment) { problems.push(`hall of fame: each 1 to ${LIMITS.moment} characters`); return null }
      fame.push(moment)
    }
    if (fame.length) out.fame = fame
  }
  if (input.accent !== undefined && input.accent !== 'green') {
    if (!ACCENTS.some((a) => a.id === input.accent)) { problems.push('accent: one of the card colors'); return null }
    out.accent = input.accent
  }
  if (input.setup !== undefined && input.setup !== '') {
    const setup = cleanText(input.setup, LIMITS.setup)
    if (!setup) { problems.push(`setup: up to ${LIMITS.setup} characters, no control characters`); return null }
    out.setup = setup
  }
  if (input.tz !== undefined) {
    if (!isTimeZone(input.tz)) { problems.push('time zone: a UTC offset in 15-minute steps'); return null }
    out.tz = input.tz
  }
  if (input.voice !== undefined) {
    if (!VOICE.some((x) => x.id === input.voice)) { problems.push('voice: yes, sometimes or no'); return null }
    out.voice = input.voice
  }
  if (input.langs !== undefined) {
    if (!Array.isArray(input.langs) || input.langs.length > LIMITS.langs) { problems.push(`languages: up to ${LIMITS.langs}`); return null }
    const langs = []
    for (const l of input.langs) {
      const lang = cleanText(l, LIMITS.lang)
      if (!lang) { problems.push(`languages: each 1 to ${LIMITS.lang} characters`); return null }
      if (!langs.some((x) => x.toLowerCase() === lang.toLowerCase())) langs.push(lang)
    }
    if (langs.length) out.langs = langs
  }
  return out
}

// ---------- checking a whole card (from the editor, or after decoding) ----------
// Returns { ok: true, card, warnings } or { ok: false, problems }.
// readSlot(slot, raw) turns one stored value into a checked one: checkValue for cards in memory, decodeValue for links.
function checkCardWith(input, env, readSlot) {
  const problems = []
  const warnings = []
  if (!isPlainObject(input)) return { ok: false, problems: ['not a card'] }
  const profile = checkProfile(input, problems)
  if (!profile) return { ok: false, problems }
  const games = []
  if (input.games !== undefined) {
    if (!Array.isArray(input.games)) return { ok: false, problems: ['games: must be a list'] }
    if (input.games.length > LIMITS.games) return { ok: false, problems: [`games: up to ${LIMITS.games}`] }
    for (const g of input.games) {
      if (!isPlainObject(g) || typeof g.id !== 'string' || !ID_PATTERN.test(g.id) || g.id.length > 40) { warnings.push('dropped a game that was not readable'); continue }
      const def = env.game(g.id)
      if (!def) { warnings.push(`dropped "${g.id}": not a ready game`); continue }
      if (games.some((x) => x.id === g.id)) { warnings.push(`dropped a second copy of "${g.id}"`); continue }
      let ign
      if (g.ign !== undefined && g.ign !== '') {
        ign = cleanText(g.ign, LIMITS.ign)
        if (!ign) warnings.push(`${def.name}: dropped the in-game name (up to ${LIMITS.ign} characters)`)
      }
      const values = {}
      const raw = isPlainObject(g.values) ? g.values : {}
      for (const slot of def.slots) {
        if (!own(raw, slot.id)) continue
        const result = readSlot(slot, raw[slot.id])
        if (result.ok) values[slot.id] = result.value
        else warnings.push(`${def.name}: dropped "${slot.label}" (${result.error})`)
      }
      for (const key of Object.keys(raw)) if (!def.slots.some((s) => s.id === key)) warnings.push(`${def.name}: dropped unknown field "${String(key).slice(0, 40)}"`)
      games.push(ign ? { id: g.id, ign, values } : { id: g.id, values })
    }
  }
  return { ok: true, card: { ...profile, games }, warnings }
}

export const checkCard = (input, env) => checkCardWith(input, env, (slot, value) => checkValue(slot, value, env))

// ---------- links ----------
function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function fromBase64Url(text) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

// The card must already be checked (checkCard). Returns the text that goes after "#card=".
export function encodeCard(card, env) {
  const compact = { v: CARD_VERSION, n: card.name }
  if (card.bio) compact.b = card.bio
  if (card.tags?.length) compact.t = card.tags
  if (card.platforms?.length) compact.p = card.platforms
  if (card.years !== undefined) compact.y = card.years
  if (card.when?.length) compact.w = card.when
  if (card.tz !== undefined) compact.z = card.tz
  if (card.voice) compact.vc = card.voice
  if (card.langs?.length) compact.l = card.langs
  if (card.looking?.length) compact.lf = card.looking
  if (card.inputs?.length) compact.i = card.inputs
  if (card.setup) compact.s = card.setup
  if (card.accent) compact.a = card.accent
  if (card.fame?.length) compact.hf = card.fame
  if (card.favorite) compact.fg = card.favorite
  if (card.games.length) {
    compact.g = card.games.map((g) => {
      const def = env.game(g.id)
      const values = {}
      for (const slot of def.slots) if (own(g.values, slot.id)) values[slot.id] = encodeValue(slot, g.values[slot.id])
      return g.ign ? [g.id, values, g.ign] : [g.id, values]
    })
  }
  return toBase64Url(JSON.stringify(compact))
}

// Reads the text after "#card=". Returns { ok: true, card, warnings } or { ok: false, problems }. Never throws.
export function decodeCard(text, env) {
  try {
    if (typeof text !== 'string' || text.length === 0) return { ok: false, problems: ['empty link'] }
    if (text.length > LIMITS.link) return { ok: false, problems: ['link too long'] }
    if (!/^[A-Za-z0-9_-]+$/.test(text)) return { ok: false, problems: ['not a card link'] }
    let compact
    try { compact = JSON.parse(fromBase64Url(text)) } catch { return { ok: false, problems: ['not a card link'] } }
    if (!isPlainObject(compact)) return { ok: false, problems: ['not a card'] }
    if (compact.v !== CARD_VERSION) return { ok: false, problems: [`unknown card version ${String(compact.v).slice(0, 10)}`] }
    const games = compact.g === undefined ? undefined
      : Array.isArray(compact.g) ? compact.g.map((e) => (Array.isArray(e) && (e.length === 2 || e.length === 3) ? { id: e[0], values: e[1], ...(e.length === 3 ? { ign: e[2] } : {}) } : null)) : compact.g
    const input = { name: compact.n, games }
    if (own(compact, 'b')) input.bio = compact.b
    if (own(compact, 't')) input.tags = compact.t
    if (own(compact, 'p')) input.platforms = compact.p
    if (own(compact, 'y')) input.years = compact.y
    if (own(compact, 'w')) input.when = compact.w
    if (own(compact, 'z')) input.tz = compact.z
    if (own(compact, 'vc')) input.voice = compact.vc
    if (own(compact, 'l')) input.langs = compact.l
    if (own(compact, 'lf')) input.looking = compact.lf
    if (own(compact, 'i')) input.inputs = compact.i
    if (own(compact, 's')) input.setup = compact.s
    if (own(compact, 'a')) input.accent = compact.a
    if (own(compact, 'hf')) input.fame = compact.hf
    if (own(compact, 'fg')) input.favorite = compact.fg
    return checkCardWith(input, env, (slot, raw) => decodeValue(slot, raw, env))
  } catch (err) {
    return { ok: false, problems: ['could not read the link'] }
  }
}

// Which games a link mentions, without checking anything else, so the page can load just their data before decoding.
// Returns only well-formed ids (at most LIMITS.games), or [] for anything unreadable. Never throws.
export function peekGameIds(text) {
  try {
    if (typeof text !== 'string' || text.length === 0 || text.length > LIMITS.link || !/^[A-Za-z0-9_-]+$/.test(text)) return []
    const compact = JSON.parse(fromBase64Url(text))
    if (!isPlainObject(compact) || !Array.isArray(compact.g)) return []
    const ids = compact.g.map((e) => (Array.isArray(e) ? e[0] : null)).filter((id) => typeof id === 'string' && id.length <= 40 && ID_PATTERN.test(id))
    return [...new Set(ids)].slice(0, LIMITS.games)
  } catch {
    return []
  }
}

// The card part of a URL hash: "#card=abc" -> "abc", anything else -> null.
export function cardFromHash(hash) {
  const m = /^#card=([A-Za-z0-9_-]*)$/.exec(hash || '')
  return m ? m[1] : null
}
