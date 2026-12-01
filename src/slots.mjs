// The slot system: a game is a list of slots, and each slot is one way a player shows who they are (a rank, their top 3
// champions, a favorite item, a playstyle...). This file has no browser code, so scripts/test-slots.mjs tests it in Node.
//
// A slot definition (written in src/games/<id>.mjs):
//   { id: 'mains', type: 'multi-pick', label: 'Top champions', source: 'lol/champions', max: 3, roles: ['Main', 'Secondary', 'Pocket'] }
// Types and the value each one holds in a card:
//   rank        { tier, division?, points?, peak?: { tier, division? } }   tiers: [{ id, name, divisions: true|false }]
//   pick        'item-id'                                                  source: data list ('lol/items')
//   multi-pick  [{ id, role }]  (in order, at most max)                     source, max, roles
//   choice      'option-id'                                                options: [{ id, name, icon? }]
//   chips       ['option-id', ...]  (at most max)                          options, max
//   text        'a short line'                                             max (characters), placeholder?, display?
//               (no display: a quote, for a hot take; display: 'stat': a stat, for a rank that has to be typed in;
//               display: 'fav': a Favorites row, for a typed name like a main legend or a favorite card)
//   number      42                                                         min, max, integer?, unit?
// Every slot may set optional: true (shown collapsed in the editor) and help: 'a hint'.
//
// Card values come from shared links, so they are hostile: checkValue() accepts only exact shapes, known ids, and
// length-limited text with no control or direction-override characters, and returns a clean copy.
// encodeValue()/decodeValue() turn values into short arrays for links; decodeValue() never throws.

export const SLOT_TYPES = ['rank', 'pick', 'multi-pick', 'choice', 'chips', 'text', 'number']
export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const DEFAULT_DIVISIONS = ['IV', 'III', 'II', 'I']
const MAX_ID_LENGTH = 40
const MAX_POINTS = 1_000_000
const MAX_MULTI = 10
const MAX_TEXT = 300

// ---------- text ----------
// Control characters, and the bidi controls that can make text display in a misleading order.
const BAD_CHARS = /[\u0000-\u001f\u007f-\u009f‎‏‪-‮⁦-⁩﻿]/
export const textLength = (s) => Array.from(s).length // counts emoji and accented letters as one character

// Returns the cleaned text (trimmed, inner runs of spaces collapsed) or null if it can't be accepted.
export function cleanText(value, max) {
  if (typeof value !== 'string') return null
  if (BAD_CHARS.test(value)) return null
  const cleaned = value.trim().replace(/\s{2,}/g, ' ')
  if (textLength(cleaned) > max) return null
  return cleaned
}

const isId = (v) => typeof v === 'string' && v.length <= MAX_ID_LENGTH && ID_PATTERN.test(v)
const fail = (error) => ({ ok: false, error })
const pass = (value) => ({ ok: true, value })

// ---------- slot definitions ----------
// Checks a slot definition (used by the catalog test on every game). Returns a list of problems, empty when fine.
export function checkSlotDef(slot, knownSources = null) {
  const problems = []
  const p = (msg) => problems.push(`${slot?.id ?? '?'}: ${msg}`)
  if (!slot || typeof slot !== 'object') return ['slot is not an object']
  if (!isId(slot.id)) p('id must be lowercase words joined by dashes')
  if (!SLOT_TYPES.includes(slot.type)) p(`unknown type "${slot.type}"`)
  if (typeof slot.label !== 'string' || !slot.label.trim()) p('needs a label')
  const optionList = (list, what) => {
    if (!Array.isArray(list) || list.length === 0) return p(`needs ${what}`)
    for (const o of list) {
      if (!isId(o?.id)) p(`${what}: bad id "${o?.id}"`)
      if (typeof o?.name !== 'string' || !o.name.trim()) p(`${what}: "${o?.id}" needs a name`)
    }
    if (new Set(list.map((o) => o.id)).size !== list.length) p(`${what}: ids repeat`)
  }
  if (slot.type === 'rank') {
    optionList(slot.tiers, 'tiers')
    const divisions = slot.divisions ?? DEFAULT_DIVISIONS
    if (!Array.isArray(divisions) || divisions.length === 0 || divisions.some((d) => typeof d !== 'string')) p('divisions must be a list of names')
    if (slot.points && (typeof slot.points.label !== 'string' || !(slot.points.max > 0))) p('points needs a label and a max')
  }
  if (slot.type === 'pick' || slot.type === 'multi-pick') {
    if (typeof slot.source !== 'string' || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(slot.source)) p('needs a source like "lol/champions"')
    else if (knownSources && !knownSources.has(slot.source)) p(`source "${slot.source}" has no data file`)
  }
  if (slot.type === 'multi-pick') {
    if (!Number.isInteger(slot.max) || slot.max < 1 || slot.max > MAX_MULTI) p(`max must be 1 to ${MAX_MULTI}`)
    if (slot.roles !== undefined && (!Array.isArray(slot.roles) || slot.roles.length === 0 || slot.roles.some((r) => typeof r !== 'string' || !r.trim()))) p('roles must be a list of labels')
  }
  if (slot.type === 'choice') optionList(slot.options, 'options')
  if (slot.type === 'chips') {
    optionList(slot.options, 'options')
    if (!Number.isInteger(slot.max) || slot.max < 1 || slot.max > (slot.options?.length ?? 0)) p('max must be at least 1 and at most the number of options')
  }
  if (slot.type === 'text' && (!Number.isInteger(slot.max) || slot.max < 1 || slot.max > MAX_TEXT)) p(`max must be 1 to ${MAX_TEXT}`)
  if (slot.display !== undefined && !((slot.type === 'text' && (slot.display === 'stat' || slot.display === 'fav')) || (slot.type === 'choice' && slot.display === 'stat'))) p('display must be "stat" or "fav" on a text slot, or "stat" on a choice')
  if (slot.type === 'number') {
    if (typeof slot.min !== 'number' || typeof slot.max !== 'number' || !(slot.min < slot.max)) p('needs min below max')
  }
  return problems
}

// ---------- checking values ----------
// ctx.has(source, id) says whether a data list contains an id (the editor and the tests load the lists).
export function checkValue(slot, value, ctx) {
  switch (slot.type) {
    case 'rank': return checkRank(slot, value)
    case 'pick': return isId(value) && ctx.has(slot.source, value) ? pass(value) : fail('unknown item')
    case 'multi-pick': {
      if (!Array.isArray(value) || value.length === 0 || value.length > slot.max) return fail(`pick 1 to ${slot.max}`)
      const out = []
      for (const entry of value) {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return fail('bad entry')
        if (Object.keys(entry).some((k) => k !== 'id' && k !== 'role')) return fail('unexpected field')
        if (!isId(entry.id) || !ctx.has(slot.source, entry.id)) return fail('unknown item')
        if (out.some((e) => e.id === entry.id)) return fail('picked twice')
        const clean = { id: entry.id }
        if (entry.role !== undefined && entry.role !== null) {
          if (!slot.roles || !slot.roles.includes(entry.role)) return fail('unknown role')
          clean.role = entry.role
        }
        out.push(clean)
      }
      return pass(out)
    }
    case 'choice': return isId(value) && slot.options.some((o) => o.id === value) ? pass(value) : fail('unknown option')
    case 'chips': {
      if (!Array.isArray(value) || value.length === 0 || value.length > slot.max) return fail(`choose 1 to ${slot.max}`)
      if (!value.every((v) => isId(v) && slot.options.some((o) => o.id === v))) return fail('unknown option')
      if (new Set(value).size !== value.length) return fail('chosen twice')
      return pass([...value])
    }
    case 'text': {
      const cleaned = cleanText(value, slot.max)
      if (cleaned === null) return fail(`text up to ${slot.max} characters, no control characters`)
      return cleaned === '' ? fail('empty') : pass(cleaned)
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) return fail('not a number')
      if (value < slot.min || value > slot.max) return fail(`between ${slot.min} and ${slot.max}`)
      if (slot.integer && !Number.isInteger(value)) return fail('whole numbers only')
      return pass(value)
    }
    default: return fail('unknown slot type')
  }
}

function checkTierDivision(slot, tierId, division) {
  const tier = slot.tiers.find((t) => t.id === tierId)
  if (!isId(tierId) || !tier) return 'unknown tier'
  const divisions = slot.divisions ?? DEFAULT_DIVISIONS
  if (tier.divisions) {
    if (!Number.isInteger(division) || division < 0 || division >= divisions.length) return 'pick a division'
  } else if (division !== undefined) return 'this tier has no divisions'
  return null
}

function checkRank(slot, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail('bad rank')
  if (Object.keys(value).some((k) => !['tier', 'division', 'points', 'peak'].includes(k))) return fail('unexpected field')
  const problem = checkTierDivision(slot, value.tier, value.division)
  if (problem) return fail(problem)
  const out = { tier: value.tier }
  if (value.division !== undefined) out.division = value.division
  if (value.points !== undefined) {
    const max = slot.points?.max ?? MAX_POINTS
    if (!slot.points || !Number.isInteger(value.points) || value.points < 0 || value.points > max) return fail('bad points')
    out.points = value.points
  }
  if (value.peak !== undefined) {
    const pk = value.peak
    if (!pk || typeof pk !== 'object' || Array.isArray(pk) || Object.keys(pk).some((k) => k !== 'tier' && k !== 'division')) return fail('bad peak')
    const peakProblem = checkTierDivision(slot, pk.tier, pk.division)
    if (peakProblem) return fail('peak: ' + peakProblem)
    out.peak = { tier: pk.tier, ...(pk.division !== undefined ? { division: pk.division } : {}) }
  }
  return pass(out)
}

// ---------- links: compact encoding ----------
// rank -> [tier, division|-1, points|-1, peakTier|'', peakDivision|-1] with trailing defaults dropped;
// multi-pick -> [[id, roleIndex], ...] (roleIndex -1 or left out for none); choice/pick -> id; chips -> [ids].
export function encodeValue(slot, value) {
  switch (slot.type) {
    case 'rank': {
      const arr = [value.tier, value.division ?? -1, value.points ?? -1, value.peak?.tier ?? '', value.peak?.division ?? -1]
      const defaults = [null, -1, -1, '', -1]
      while (arr.length > 1 && arr[arr.length - 1] === defaults[arr.length - 1]) arr.pop()
      return arr
    }
    case 'multi-pick': return value.map((e) => (e.role ? [e.id, slot.roles.indexOf(e.role)] : [e.id]))
    default: return value
  }
}

// Turns a compact value back into a checked value. Returns { ok, value } or { ok: false, error }; never throws.
export function decodeValue(slot, raw, ctx) {
  try {
    let value = raw
    if (slot.type === 'rank') {
      if (!Array.isArray(raw) || raw.length < 1 || raw.length > 5) return fail('bad rank')
      const [tier, division = -1, points = -1, peakTier = '', peakDivision = -1] = raw
      value = { tier }
      if (division !== -1) value.division = division
      if (points !== -1) value.points = points
      if (peakTier !== '') value.peak = { tier: peakTier, ...(peakDivision !== -1 ? { division: peakDivision } : {}) }
    } else if (slot.type === 'multi-pick') {
      if (!Array.isArray(raw)) return fail('bad list')
      value = raw.map((e) => {
        if (!Array.isArray(e) || e.length < 1 || e.length > 2) throw new Error('bad entry')
        const [id, roleIndex = -1] = e
        if (roleIndex === -1) return { id }
        if (!Number.isInteger(roleIndex) || !slot.roles || roleIndex < 0 || roleIndex >= slot.roles.length) throw new Error('bad role')
        return { id, role: slot.roles[roleIndex] }
      })
    }
    return checkValue(slot, value, ctx)
  } catch (err) {
    return fail(err.message || 'bad value')
  }
}

// ---------- words ----------
// A short line for a value, for card tiles and the one-line player summary. ctx.name(source, id) gives an item's name.
export function describeValue(slot, value, ctx) {
  const optionName = (id) => slot.options?.find((o) => o.id === id)?.name ?? id
  switch (slot.type) {
    case 'rank': {
      const divisions = slot.divisions ?? DEFAULT_DIVISIONS
      const tierText = (t, d) => {
        const tier = slot.tiers.find((x) => x.id === t)
        return tier ? (d !== undefined ? `${tier.name} ${divisions[d]}` : tier.name) : t
      }
      let s = tierText(value.tier, value.division)
      if (value.points !== undefined && slot.points) s += ` · ${value.points} ${slot.points.label}`
      if (value.peak) s += ` (peak ${tierText(value.peak.tier, value.peak.division)})`
      return s
    }
    case 'pick': return ctx.name(slot.source, value)
    case 'multi-pick': return value.map((e) => ctx.name(slot.source, e.id)).join(' · ')
    case 'choice': return optionName(value)
    case 'chips': return value.map(optionName).join(' · ')
    case 'text': return value
    case 'number': return `${value.toLocaleString('en-US')}${slot.unit ? ' ' + slot.unit : ''}`
    default: return ''
  }
}
