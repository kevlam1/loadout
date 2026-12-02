// Draws a whole card into the profile section, in the prototype's layout: a side panel (name, bio, tags, platforms,
// counts, copy link), "Mains across games", the game tiles, and the chosen game's detail.
import { h, replace, initial } from './dom.mjs'
import { renderGameDetail, headlineOf } from './slot-view.mjs'
import { PLATFORMS, WHEN, LOOKING, INPUTS, tzLabel, decodeCard, peekGameIds } from '../card.mjs'
import { compareCards, linkCode } from '../compare.mjs'
import { envFor } from './data.mjs'
import { shareBlock } from './share.mjs'
import { saveImageButton, withImageButton } from './card-image.mjs'

// "How do you match?" (C11 and G2, entry 97): paste your own card link to see the games you both play and the mains
// you share. The pasted card goes through decodeCard like any link, and everything from it is shown as text.
function matchPanel(card, env) {
  const input = h('input', { type: 'text', placeholder: 'Paste your card link', 'aria-label': 'Your card link', autocomplete: 'off' })
  const out = h('div', { class: 'match-out', 'aria-live': 'polite' })
  async function run(e) {
    e.preventDefault()
    const code = linkCode(input.value)
    if (!code) { replace(out, h('p', { class: 'note' }, 'That doesn’t look like a card link.')); return }
    const ids = [...new Set([...card.games.map((g) => g.id), ...peekGameIds(code)])]
    const env2 = await envFor(ids)
    const theirs = decodeCard(code, env2)
    if (!theirs.ok) { replace(out, h('p', { class: 'note' }, 'That link doesn’t open a card.')); return }
    const result = compareCards(card, theirs.card, env2)
    const who = theirs.card.name
    replace(out, result.shared.length
      ? [h('p', null, `You and ${card.name} both play ${result.shared.length} ${result.shared.length === 1 ? 'game' : 'games'}`, who !== card.name ? ` (as ${who})` : '', '.'),
        h('ul', { class: 'match-list' }, result.shared.map((s) => h('li', null, h('b', null, s.name), s.common.length ? ` · both pick ${s.common.join(', ')}` : '')))]
      : h('p', null, `No games in common with ${card.name} yet.`))
  }
  return h('div', { class: 'panel match' }, h('h4', null, 'How do you match?'),
    h('form', { class: 'match-form', on: { submit: run } }, input, h('button', { type: 'submit', class: 'btn ghost' }, 'Compare')), out)
}

const line = (label, text) => h('p', { class: 'platforms' }, h('span', { class: 'label' }, label), text)
const names = (set, ids) => ids.map((id) => set.find((o) => o.id === id)?.name ?? id)
const facts = (lines) => { const shown = lines.filter(Boolean); return shown.length ? h('div', { class: 'facts' }, shown) : null }

// card: a checked card. options: { active: game id, warnings: [], onSelect: (id) => void,
// link: the card's full link for the share block (src/ui/share.mjs); leave it out to show no share block
// (the editor's preview has its own) }
export function renderCard(container, card, env, { active, warnings = [], onSelect, link = null } = {}) {
  // The card's accent color (entry 89) recolors only this card: buttons, selected tiles, chips.
  if (card.accent) container.dataset.accent = card.accent
  else delete container.dataset.accent
  const games = card.games.map((g) => ({ g, def: env.game(g.id) })).filter((x) => x.def)
  const current = games.find((x) => x.g.id === active) ?? games[0]
  const heads = new Map(games.map(({ g, def }) => [g.id, headlineOf(def, g, env)]))

  const platformNames = (card.platforms ?? []).map((id) => PLATFORMS.find((p) => p.id === id)?.name ?? id)
  const side = h('aside', { class: 'side' },
    h('div', { class: 'who' }, h('div', { class: 'av', 'aria-hidden': 'true' }, initial(card.name)), h('h3', null, card.name)),
    card.bio ? h('p', null, card.bio) : null,
    card.tags?.length ? h('div', { class: 'tags' }, card.tags.map((t) => h('span', null, t))) : null,
    h('div', { class: 'counts' },
      h('div', null, h('b', null, String(games.length)), h('span', null, games.length === 1 ? 'Game' : 'Games')),
      card.years !== undefined ? h('div', null, h('b', null, String(card.years)), h('span', null, card.years === 1 ? 'Year gaming' : 'Years gaming')) : null),
    // All-time favorite game (entry 94) leads the facts: it says the most about who they are.
    card.favorite ? line('All-time favorite', card.favorite) : null,
    facts([
      platformNames.length ? line('Plays on', platformNames.join(' · ')) : null,
      // When and how they play (entry 87): short facts, two to a row so the share button stays in reach.
      card.when?.length ? line('Usually plays', names(WHEN, card.when).join(' · ')) : null,
      card.tz !== undefined ? line('Time zone', tzLabel(card.tz)) : null,
      card.voice ? line('Voice chat', { yes: 'Yes', sometimes: 'Sometimes', no: 'No' }[card.voice]) : null,
      card.langs?.length ? line('Speaks', card.langs.join(' · ')) : null,
      card.looking?.length ? line('Looking for', names(LOOKING, card.looking).join(' · ')) : null,
      card.inputs?.length ? line('Plays with', names(INPUTS, card.inputs).join(' · ')) : null,
    ]),
    // The setup line can be long ("Viper V2, Wooting 60HE, HD 6XX"), so it gets the full width under the facts.
    card.setup ? line('Setup', card.setup) : null,
    link ? withImageButton(shareBlock(() => link).el, saveImageButton(() => ({ card, env }))) : null)

  // With one game this panel would only repeat the first main shown right below it, so it needs two or more.
  const mainsPanel = games.filter(({ g }) => heads.get(g.id).main).length >= 2
    ? h('div', { class: 'panel' }, h('h4', null, 'Mains across games'), h('div', { class: 'mains rail' },
        games.filter(({ g }) => heads.get(g.id).main).map(({ g, def }) => {
          const m = heads.get(g.id).main
          // A main with no picture (StarCraft II's race) shows the game's own badge, so every tile has one.
          const pic = m.icon ?? h('div', { class: 'dot m-dot' + (def.short.length >= 4 ? ' long' : ''), style: { background: def.color }, 'aria-hidden': 'true' }, def.short)
          return h('div', { class: 'm' }, pic, h('div', null, h('b', null, m.name), h('span', null, `${/^[A-Za-z0-9]/.test(def.short) ? def.short : def.name} main`)))
        })))
    : null

  const tiles = games.length > 1 ? h('div', { class: 'panel' }, h('h4', null, 'Games'), h('div', { class: 'tiles', role: 'tablist', 'aria-label': 'Games on this card' },
    games.map(({ g, def }) => h('button', {
      class: 'tile' + (g === current.g ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': g === current.g ? 'true' : 'false',
      on: { click: () => onSelect?.(g.id) },
    }, h('div', { class: 'dot' + (def.short.length >= 4 ? ' long' : ''), style: { background: def.color } }, def.short), h('b', null, def.name), h('span', null, heads.get(g.id).line || ' '))))) : null

  const detail = current ? h('div', { class: 'panel', role: games.length > 1 ? 'tabpanel' : null },
    h('div', { class: 'dh' }, h('h3', null, current.def.name), h('span', { class: 'badge man', title: 'Everything on a card is filled in by the player' }, 'Self-reported')),
    current.g.ign ? h('div', { class: 'handle ign' }, 'In-game name: ', h('b', null, current.g.ign)) : null,
    renderGameDetail(current.def, current.g, env)) : h('div', { class: 'panel' }, h('p', { class: 'note' }, 'No games on this card yet.'))

  const note = warnings.length ? h('p', { class: 'note warn' }, `Some parts of this card couldn't be shown (${warnings.length}). It may have been made with an older version of Loadout.`) : null

  // Hall of fame (entry 93): up to three proud moments, as a short list with a star in the card's color.
  const famePanel = card.fame?.length
    ? h('div', { class: 'panel fame' }, h('h4', null, 'Hall of fame'), h('ul', null, card.fame.map((m) => h('li', null, m))))
    : null
  replace(container, h('div', { class: 'pg' }, side, h('div', null, note, famePanel, mainsPanel, tiles, detail, link ? matchPanel(card, env) : null)))
}
