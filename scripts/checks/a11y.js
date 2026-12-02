// Scenario for scripts/check-pages.mjs (log entry 99): an accessibility check of the home page, a card and the editor.
// Every visible button, link and form field needs a name a screen reader can say (its text, aria-label,
// aria-labelledby, a <label>, or a title; a placeholder alone does not count). The page needs visible focus styles
// and must honor prefers-reduced-motion. Throws with the list of problems.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/a11y.js --name=a11y
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const $ = (s) => document.querySelector(s)
  const problems = []
  const visible = (el) => el.offsetParent !== null || el.getClientRects().length > 0
  function nameOf(el) {
    if (el.getAttribute('aria-label')?.trim()) return el.getAttribute('aria-label')
    const by = el.getAttribute('aria-labelledby')
    if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim()
    if (el.labels?.length) return [...el.labels].map((l) => l.textContent).join(' ').trim()
    if (/^(input|select|textarea)$/i.test(el.tagName)) return (el.title || '').trim()
    return (el.textContent || el.title || '').trim()
  }
  function audit(where) {
    for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=radio]')) {
      if (!visible(el) || el.closest('[hidden], [aria-hidden=true]')) continue
      if (!nameOf(el)) problems.push(`${where}: <${el.tagName.toLowerCase()} class="${el.className}"> has no accessible name`)
    }
  }
  // The stylesheet must have focus-visible styles and a reduced-motion rule.
  const css = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules].map((r) => r.cssText) } catch { return [] } }).join('\n')
  if (!/:focus-visible/.test(css)) problems.push('no :focus-visible styles')
  if (!/prefers-reduced-motion/.test(css)) problems.push('no prefers-reduced-motion rule')

  try { localStorage.removeItem('loadout.draft.v1') } catch {}
  await wait(500)
  audit('home')
  $('[data-sample=bob]').click()
  for (let i = 0; i < 80 && !$('#profile .side h3'); i++) await wait(50)
  await wait(300)
  audit('card')
  location.hash = '#edit/lol'
  for (let i = 0; i < 80 && !$('.ed-game'); i++) await wait(50)
  await wait(800)
  for (const d of document.querySelectorAll('.ed details')) d.open = true
  await wait(300)
  audit('editor')
  try { localStorage.removeItem('loadout.draft.v1') } catch {}
  location.hash = ''
  await wait(200)
  if (problems.length) throw new Error(`${problems.length} accessibility problems:\n` + [...new Set(problems)].slice(0, 25).join('\n'))
  return 'a11y scenario passed'
})()
