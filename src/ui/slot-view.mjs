// Draws a game's slot values on a card. Every string goes in as text (src/ui/dom.mjs).
// renderGameDetail(def, game, env) returns the inside of the game panel; headlineOf(def, game, env) gives the short line
// and main pick used on the game tiles and in "Mains across games".
import { h } from './dom.mjs'
import { describeValue, DEFAULT_DIVISIONS } from '../slots.mjs'

// An icon. mono icons (white or pale art) are drawn as a mask filled with the text color, so they show in both themes.
// Icons are decorative here: the name is always written next to them, so alt is empty.
// backdrop: a data file with iconStyle 'backdrop' (dark art, like Counter-Strike's guns) gets a light backdrop in dark mode.
// Gun and map pictures are wide (Valorant, CS2); Elden Ring's and Monster Hunter's weapon art is square, so it is not (entries 67, 74).
export const isWide = (source) => /weapons|maps/.test(source) && !/^(elden-ring|monster-hunter)\//.test(source)

export function icon(src, { mono = false, wide = false, cls = '', backdrop = false } = {}) {
  if (!src) return null
  const classes = ['ic', wide ? 'wide' : '', backdrop ? 'bd' : '', cls].filter(Boolean).join(' ')
  if (mono) return h('span', { class: classes + ' mono', 'aria-hidden': 'true' }, h('i', { style: { '--mask': `url("/${src}")` } }))
  return h('img', { class: classes, src: `/${src}`, alt: '', loading: 'lazy', decoding: 'async', width: wide ? 80 : 36, height: wide ? 32 : 36 })
}

const itemIcon = (slot, id, env) => {
  const item = env.item(slot.source, id)
  if (!item?.icon) return null
  const style = env.iconStyle(slot.source)
  return icon(item.icon, { mono: style === 'mono', backdrop: style === 'backdrop', wide: isWide(slot.source) })
}
const optionOf = (slot, id) => slot.options?.find((o) => o.id === id)

function tierText(slot, tierId, division) {
  const tier = slot.tiers.find((t) => t.id === tierId)
  const divisions = slot.divisions ?? DEFAULT_DIVISIONS
  return tier ? (division !== undefined ? `${tier.name} ${divisions[division]}` : tier.name) : tierId
}

// ---------- the pieces ----------
function rankStat(slot, value) {
  const tier = slot.tiers.find((t) => t.id === value.tier)
  return h('div', { class: 'stat rank' },
    h('span', null, slot.label),
    h('div', { class: 'rank-row' }, icon(tier?.icon, { cls: 'tier' }), h('b', null, tierText(slot, value.tier, value.division))),
    value.points !== undefined && slot.points ? h('small', null, `${value.points.toLocaleString('en-US')} ${slot.points.label}`) : null,
    value.peak ? h('small', { class: 'peak' }, `Peak ${tierText(slot, value.peak.tier, value.peak.division)}`) : null)
}

// The unit sits on the number's line: "87%", "1,200 hours" (on its own line, "%" looked orphaned; entry 78).
const withUnit = (slot, value) => value.toLocaleString('en-US') + (!slot.unit ? '' : slot.unit === '%' ? '%' : ` ${slot.unit}`)
const numberStat = (slot, value, env) => h('div', { class: 'stat' }, h('span', null, slot.label), h('b', null, withUnit(slot, value)))
// A text slot with display: 'stat' (a rank that has to be typed, like Pokémon UNITE's) is shown as a stat, not a quote.
const textStat = (slot, value) => h('div', { class: 'stat' }, h('span', null, slot.label), h('b', null, value))

// Lists of more than three (a Clash Royale deck of 8, a team of 6) use a compact grid: icon above a small name.
function mainsList(slot, value, env) {
  return h('div', { class: 'block' },
    h('h4', null, slot.label),
    // title: a compact tile may cut a long name short ("Charmand…"), so hovering shows all of it.
    h('div', { class: slot.max > 3 ? 'mains compact' : 'mains' }, value.map((e) => h('div', { class: 'm', title: slot.max > 3 ? env.name(slot.source, e.id) : null },
      itemIcon(slot, e.id, env),
      h('div', null, h('b', null, env.name(slot.source, e.id)), e.role ? h('span', null, e.role) : null)))))
}

function favRow(slot, value, env) {
  let pic = null
  let name = ''
  if (slot.type === 'pick') { pic = itemIcon(slot, value, env); name = env.name(slot.source, value) }
  else if (slot.type === 'text') name = value // typed by the player; h() always makes it plain text
  else { const o = optionOf(slot, value); pic = icon(o?.icon, { mono: o?.mono }); name = o?.name ?? value }
  return h('div', { class: 'fav' + (pic?.classList?.contains('wide') ? ' has-wide' : '') }, pic, h('div', null, h('span', null, slot.label), h('b', null, name)))
}

// A chip whose option has an icon (a Pokémon type) shows it before the name.
const chipsBlock = (slot, value, env) => h('div', { class: 'block' }, h('h4', null, slot.label), h('div', { class: 'tags' }, value.map((id) => {
  const o = optionOf(slot, id)
  return h('span', { class: o?.icon ? 'with-ic' : null }, o?.icon ? icon(o.icon, { mono: o.mono, cls: 'xs' }) : null, o?.name ?? id)
})))
const quoteBlock = (slot, value) => h('figure', { class: 'quote' }, h('figcaption', null, slot.label), h('blockquote', null, value))

// ---------- a whole game ----------
export function renderGameDetail(def, game, env) {
  const filled = def.slots.filter((s) => game.values[s.id] !== undefined)
  // A choice can be a stat too (display: 'stat', like Gran Turismo's Driver Rating letters; entry 83).
  const stats = filled.filter((s) => s.type === 'rank' || s.type === 'number' || ((s.type === 'text' || s.type === 'choice') && s.display === 'stat'))
  const lists = filled.filter((s) => s.type === 'multi-pick')
  // A typed name (display: 'fav', like a main legend or a favorite card) sits with the picked favorites, not as a quote.
  const favs = filled.filter((s) => s.type === 'pick' || (s.type === 'choice' && s.display !== 'stat') || (s.type === 'text' && s.display === 'fav'))
  const chips = filled.filter((s) => s.type === 'chips')
  const texts = filled.filter((s) => s.type === 'text' && !s.display)
  const value = (s) => game.values[s.id]
  const parts = []
  if (stats.length) parts.push(h('div', { class: 'stats' }, stats.map((s) => (s.type === 'rank' ? rankStat(s, value(s)) : s.type === 'text' ? textStat(s, value(s)) : s.type === 'choice' ? textStat(s, optionOf(s, value(s))?.name ?? value(s)) : numberStat(s, value(s), env)))))
  // Two columns: who they play (top-N lists, then tags) on the left, favorites on the right, so the columns balance.
  const favBlock = () => h('div', { class: 'block' }, h('h4', null, 'Favorites'), h('div', { class: 'favs' }, favs.map((s) => favRow(s, value(s), env))))
  if (lists.length) {
    parts.push(h('div', { class: 'two' },
      h('div', null, lists.map((s) => mainsList(s, value(s), env)), chips.map((s) => chipsBlock(s, value(s), env))),
      favs.length ? favBlock() : null))
  } else {
    // No top-N list (a typed-in game like Destiny 2): a column of two chips next to six favorites left a big hole, so
    // favorites take the full width (two to a row, see .two>.block:only-child in index.html) and the tags follow (log entry 37).
    if (favs.length) parts.push(h('div', { class: 'two' }, favBlock()))
    if (chips.length) parts.push(h('div', { class: 'chip-blocks' }, chips.map((s) => chipsBlock(s, value(s), env))))
  }
  for (const s of texts) parts.push(quoteBlock(s, value(s)))
  if (!parts.length) parts.push(h('p', { class: 'note' }, 'Nothing filled in for this game yet.'))
  return parts
}

// The headline main (first of the headline slot) and a short line for a game tile: the first rank, else the mains.
// The headline slot is a top-N pick (its first entry) or a choice (StarCraft II's race). The tile's line is the first
// rank, else a typed rank shown as a stat (a league typed in), else the headline in words.
export function headlineOf(def, game, env) {
  const mainsSlot = def.slots.find((s) => s.headline && game.values[s.id])
  let main = null
  if (mainsSlot?.type === 'multi-pick') {
    const first = game.values[mainsSlot.id][0]
    main = { name: env.name(mainsSlot.source, first.id), icon: itemIcon(mainsSlot, first.id, env), label: def.mainsLabel }
  } else if (mainsSlot?.type === 'choice') {
    const o = optionOf(mainsSlot, game.values[mainsSlot.id])
    main = { name: o?.name ?? game.values[mainsSlot.id], icon: icon(o?.icon, { mono: o?.mono }), label: def.mainsLabel }
  }
  const rankSlot = def.slots.find((s) => s.type === 'rank' && game.values[s.id])
  const typedRank = def.slots.find((s) => s.type === 'text' && s.display === 'stat' && game.values[s.id])
  const line = rankSlot ? tierText(rankSlot, game.values[rankSlot.id].tier, game.values[rankSlot.id].division)
    : typedRank ? game.values[typedRank.id]
    : mainsSlot ? describeValue(mainsSlot, game.values[mainsSlot.id], env) : ''
  return { line, main }
}
