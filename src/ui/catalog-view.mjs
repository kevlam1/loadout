// The "Supported games" grid on the home page: category chips with counts, a search that also matches short names and
// nicknames ("lol", "ssbu", "csgo", "ff14"), ready games first as buttons that open the editor with that game added,
// and the rest shown quieter as "Coming soon".
import { h, replace } from './dom.mjs'
import { GAMES, CATEGORIES } from '../catalog.mjs'

export const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

// Whether a game matches a search: its name, short label, id or any nickname contains the query (spaces and
// punctuation ignored, so "ff 14", "FF14" and "ff-14" are the same).
export function matches(game, query) {
  const q = fold(query)
  if (!q) return true
  return [game.name, game.short, game.id, ...(game.aliases ?? [])].some((s) => fold(s).includes(q))
}

// Ready games first, otherwise in catalog order.
export const ordered = (games) => [...games.filter((g) => g.status === 'ready'), ...games.filter((g) => g.status !== 'ready')]

// "League of Legends, Valorant and TFT are ready." (the names joined in plain English)
// With more than four ready games, the first four are named and the rest counted, so the sentence stays short:
// "8 games are ready, including League of Legends, Valorant, TFT and Dota 2. 62 more are on the way."
export function readySentence(games = GAMES) {
  const names = games.filter((g) => g.status === 'ready').map((g) => g.name)
  const rest = games.length - names.length
  const join = (list) => (list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`)
  const lead = names.length > 4 ? `${names.length} games are ready, including ${join(names.slice(0, 4))}.` : `${join(names)} ${names.length === 1 ? 'is' : 'are'} ready.`
  return rest > 0 ? `${lead} ${rest} more ${rest === 1 ? 'is' : 'are'} on the way.` : lead // every Smash is ready now (entry 71)
}

export function setupCatalog({ search, chips, grid, lead }) {
  if (lead) lead.textContent = readySentence()
  let category = null
  let query = ''

  function tile(g) {
    const ready = g.status === 'ready'
    const badge = h('div', { class: 'dot' + (g.short.length >= 4 ? ' long' : ''), style: { background: g.color }, 'aria-hidden': 'true' }, g.short)
    // Almost every game is ready now, so only the exceptions get a label (a "Ready" on 63 of 64 tiles said nothing; entry 85).
    if (!ready) return h('div', { class: 'g soon' }, badge, h('b', null, g.name), h('small', null, 'Coming soon'))
    return h('a', { class: 'g ready', href: `#edit/${g.id}`, 'aria-label': `${g.name}: add it to your card` }, badge, h('b', null, g.name), h('span', { class: 'g-go', 'aria-hidden': 'true' }, 'Add to my card →'))
  }

  function draw() {
    const inSearch = GAMES.filter((g) => matches(g, query))
    replace(chips, [{ id: null, label: 'All' }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))].map((c) => {
      const count = inSearch.filter((g) => !c.id || g.category === c.id).length
      return h('button', { type: 'button', class: 'chip' + (category === c.id ? ' on' : ''), 'aria-pressed': category === c.id ? 'true' : 'false', on: { click: () => { category = c.id; draw() } } },
        c.label, h('span', { class: 'chip-count' }, String(count)))
    }))
    const shown = ordered(inSearch.filter((g) => !category || g.category === category))
    replace(grid, shown.length ? shown.map(tile) : h('p', { class: 'lead empty' }, `No games match “${query.trim()}”. Try a shorter name, like “smash” or “lol”.`))
  }

  search.addEventListener('input', () => { query = search.value; draw() })
  draw()
}
