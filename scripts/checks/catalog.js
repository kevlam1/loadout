// Scenario for scripts/check-pages.mjs: the "Supported games" grid. Throws on any failed expectation.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/catalog.js --name=catalog
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('catalog check failed: ' + what) }
  const $ = (s) => document.querySelector(s)
  const $$ = (s) => [...document.querySelectorAll(s)]
  const type = (text) => { const s = $('#gs'); s.value = text; s.dispatchEvent(new Event('input')) }
  try { localStorage.clear() } catch {}

  // The grid can still be drawing its last tiles; wait until the count stops changing (it failed twice, entry 63).
  for (let n = -1, i = 0; i < 40 && n !== $$('#games .g').length; i++) { n = $$('#games .g').length; await wait(50) }
  const tiles = $$('#games .g')
  expect(tiles.length === 64, 'all 64 games show')
  // Counted from the page, so this keeps working as games become ready.
  const readyCount = $$('#games a.g.ready').length
  expect(readyCount >= 2, 'at least League and Valorant are ready')
  expect(tiles.slice(0, readyCount).every((t) => t.matches('a.g.ready')), 'the ready games come first, as links')
  // Every game is ready since Smite 2 (entry 86); if one is ever coming soon again, it must not be a link.
  expect(!tiles[readyCount] || !tiles[readyCount].matches('a'), 'coming-soon games are not links')
  expect($$('#games a.g').length === readyCount, 'only ready games are links')
  expect($('#chips .chip.on').textContent.startsWith('All') && $('#chips .chip.on .chip-count').textContent === '64', 'All is chosen and counts 64')

  type('ssbu')
  expect($$('#games .g').length === 1 && $('#games .g b').textContent === 'Smash Ultimate', 'a short label finds its game')
  type('ff14')
  expect($('#games .g b')?.textContent === 'FFXIV', 'a nickname finds its game')
  type('zzzzqq')
  expect($$('#games .g').length === 0 && $('#games .empty'), 'no match says so')
  expect($$('#chips .chip-count').every((c) => c.textContent === '0'), 'chip counts follow the search')
  type('')
  $$('#chips .chip')[3].click() // Fighting
  expect($$('#games .g').length === 16, 'a category chip filters to 16 fighting games')
  $$('#chips .chip')[0].click()

  expect(getComputedStyle($$('#games .dot.long')[0]).fontSize === '10px', 'four-letter badges use smaller text')

  // A ready tile opens the editor with that game added, once.
  $$('#games a.g')[0].click()
  await wait(1300)
  expect(!$('#editor').hidden && location.hash === '#edit', 'the editor opens and the address is tidied to #edit')
  expect($$('.ed-game').length === 1 && $('.ed-game').dataset.game === 'lol', 'League was added')
  location.hash = ''
  await wait(400)
  $$('#games a.g')[0].click()
  await wait(1300)
  expect($$('.ed-game').length === 1, 'clicking it again does not add it twice')
  try { localStorage.clear() } catch {}
  location.hash = ''
  await wait(400)
  window.scrollTo({ top: $('#games').getBoundingClientRect().top + scrollY - 140, behavior: 'instant' })
  return 'catalog passed'
})()
