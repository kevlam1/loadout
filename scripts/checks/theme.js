// Scenario for scripts/check-pages.mjs: the light/dark button. Throws on any failed expectation, and leaves the browser
// with no saved theme so the next screenshot follows the emulated system setting again.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/theme.js --name=theme
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('theme check failed: ' + what) }
  const root = document.documentElement
  const bg = () => getComputedStyle(document.body).backgroundColor
  const btn = document.getElementById('theme')
  try { localStorage.removeItem('loadout.theme') } catch {}
  window.__applyStoredTheme()
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches
  expect(!root.hasAttribute('data-theme'), 'with nothing saved, the system setting is used')
  expect(btn.getAttribute('aria-label') === (systemDark ? 'Switch to light mode' : 'Switch to dark mode'), 'the button says where a click goes')
  expect(btn.querySelector('svg[width="20"][height="20"][fill="currentColor"]'), 'the icon is an inline SVG with size and fill set')
  const before = bg()

  btn.click()
  await wait(100)
  const flipped = systemDark ? 'light' : 'dark'
  expect(root.getAttribute('data-theme') === flipped, `a click switches to ${flipped}`)
  expect(bg() !== before, 'the page background changes')
  expect(localStorage.getItem('loadout.theme') === flipped, 'the choice is saved')

  // What the <head> script does on the next visit: the saved choice wins over the system setting.
  root.removeAttribute('data-theme')
  window.__applyStoredTheme()
  expect(root.getAttribute('data-theme') === flipped, 'the saved choice is applied on load')

  btn.click()
  await wait(100)
  expect(root.getAttribute('data-theme') === (systemDark ? 'dark' : 'light'), 'a second click switches back')

  // Show the flipped theme in the screenshot, then forget it so other checks are not affected.
  btn.click()
  await wait(100)
  try { localStorage.removeItem('loadout.theme') } catch {}
  return `theme passed (screenshot shows ${flipped})`
})()
