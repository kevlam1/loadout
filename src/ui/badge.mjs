// A game's badge: its icon on the game's color (GAME_ICONS in src/catalog.mjs), or its short letters when it has no
// icon or the picture fails to load. Decorative: the game's name is always shown or announced beside it.
import { h } from './dom.mjs'
import { GAME_ICONS, GAME_ICON_FIT } from '../catalog.mjs'

export function badge(g, tag = 'div', extra = '') {
  const letters = () => g.short
  const path = GAME_ICONS[g.id]
  const cls = 'dot' + (g.short.length >= 4 ? ' long' : '') + (path ? ' pic' + (GAME_ICON_FIT.has(g.id) ? ' fit' : '') : '') + (extra ? ' ' + extra : '')
  const el = h(tag, { class: cls, style: { background: g.color }, 'aria-hidden': 'true' })
  if (!path) { el.append(letters()); return el }
  const img = h('img', { src: 'assets/icons/' + path, alt: '', loading: 'lazy', decoding: 'async', width: 36, height: 36 })
  img.addEventListener('error', () => { el.classList.remove('pic', 'fit'); el.replaceChildren(letters()) }, { once: true })
  el.append(img)
  return el
}
