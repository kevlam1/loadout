// Scenario for scripts/check-pages.mjs: measures how long common actions take, from the action until the page has
// drawn the result (two animation frames later), and throws if any is over its budget. CLAUDE.md asks for under 100 ms
// per click; opening a card link also fetches data, so it gets 600 ms. Headless Chrome on this PC, so the numbers
// are a guide, not a promise for every phone.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/speed.js --name=speed
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  const $ = (s) => document.querySelector(s)
  const $$ = (s) => [...document.querySelectorAll(s)]
  const time = async (fn) => { const t = performance.now(); await fn(); await frames(); return Math.round(performance.now() - t) }
  const results = {}
  try { localStorage.clear() } catch {}

  results.openEditor = await time(async () => { location.hash = '#edit'; while (!$('.add-btn')) await wait(5) })
  // A person reads the page for a moment before typing; the editor uses that idle time to fetch game data.
  await wait(1000)
  const name = $('.ed input[type=text]')
  results.typeName = await time(() => { name.value = 'Kev'; name.dispatchEvent(new Event('input')) })
  // Until the new game is usable: its picker is built when it comes on screen (the editor scrolls it into view).
  results.addGame = await time(async () => { $('.add-btn').click(); while (!$('.picker input[type=search]')) await wait(5) })
  const search = () => $('.picker input[type=search]')
  results.searchGrid = await time(() => { search().value = 'a'; search().dispatchEvent(new Event('input')) })
  results.clearSearch = await time(() => { search().value = ''; search().dispatchEvent(new Event('input')) })
  results.pickChampion = await time(() => { $('.pk-grid .pk').click() })
  results.pickSecond = await time(() => { $$('.pk-grid .pk')[5].click() })
  results.chooseRole = await time(() => { $('[role=radiogroup] [role=radio]').click() })
  results.chooseTier = await time(() => { $('.tier-row .tier-btn').click() })
  results.openCard = await time(async () => { $('.ed-preview-head .btn').click(); while (!$('#profile .side h3')) await wait(5) })
  await wait(200)
  location.hash = ''
  await wait(300)
  $$('.tu')[0].click()
  await wait(1200)
  results.switchTile = await time(() => { $$('#profile .tile')[1].click() })
  results.searchGames = await time(() => { const s = $('#gs'); s.value = 'smash'; s.dispatchEvent(new Event('input')) })
  const s = $('#gs'); s.value = ''; s.dispatchEvent(new Event('input'))

  const budget = { openEditor: 600, openCard: 600 }
  const over = Object.entries(results).filter(([k, ms]) => ms > (budget[k] ?? 100))
  try { localStorage.clear() } catch {}
  if (over.length) throw new Error('over budget: ' + over.map(([k, ms]) => `${k} ${ms} ms`).join(', ') + ' | all: ' + JSON.stringify(results))
  return JSON.stringify(results)
})()
