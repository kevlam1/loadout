// The light/dark button in the nav. The theme in use is the saved choice (data-theme on <html>, set before paint by the
// small script in index.html's <head>) or, with nothing saved, the system setting. A click switches to the opposite of
// what is showing and saves it in this browser (localStorage in try/catch; without storage it still switches).
import { replace } from './dom.mjs'

const KEY = 'loadout.theme'
const root = document.documentElement
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

export const currentTheme = () => root.getAttribute('data-theme') || (systemDark.matches ? 'dark' : 'light')

// Inline SVGs with width, height and fill set directly (no icon library).
const svg = (paths) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  for (const [k, v] of Object.entries({ width: 20, height: 20, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' })) el.setAttribute(k, v)
  for (const d of paths) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); el.append(p) }
  return el
}
const SUN = () => svg(['M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z', 'M11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 17.7l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1z'])
const MOON = () => svg(['M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 21.2 15.4a.6.6 0 0 0-.7-.8Z'])

export function setupThemeButton(button) {
  const draw = () => {
    const dark = currentTheme() === 'dark'
    // The icon shows where a click takes you, and the label says it in words.
    replace(button, dark ? SUN() : MOON())
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
    button.title = dark ? 'Light mode' : 'Dark mode'
  }
  button.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', next)
    try { localStorage.setItem(KEY, next) } catch { /* storage blocked: the switch still works for this visit */ }
    draw()
  })
  // With nothing saved, follow the system setting live.
  systemDark.addEventListener('change', () => { if (!root.hasAttribute('data-theme')) draw() })
  draw()
}
