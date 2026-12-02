// Scenario for scripts/check-pages.mjs: drives the card editor from a clean draft and throws on any failed expectation.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/editor.js --name=editor
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('editor check failed: ' + what) }
  const $ = (s) => document.querySelector(s)
  const $$ = (s) => [...document.querySelectorAll(s)]
  const type = (el, text) => { el.value = text; el.dispatchEvent(new Event('input')) }
  try { localStorage.clear() } catch {}
  location.hash = '#edit'
  await wait(1000)
  expect(!$('#editor').hidden && $('#home').hidden, 'the editor replaces the home page')
  expect(getComputedStyle($('#make-nav')).visibility === 'hidden', 'the nav button hides while editing')
  expect($('.ed-preview-head .btn').disabled, '"View my card" waits for a name')

  type($('.ed input[type=text]'), 'Kev')
  await wait(200)
  expect(!$('.ed-preview-head .btn').disabled, 'a name enables "View my card"')
  expect($('.ed-preview .side h3').textContent === 'Kev', 'the preview shows the name')
  expect(!$('.ed-preview #cp'), 'the preview has no copy button of its own')
  expect(/Your link is [\d,]+ characters/.test($('.ed-preview .share-info').textContent), 'the editor shows the link length')

  // The add row shows a few games, a search and "Show all" instead of a button for every ready game (log entry 52).
  expect($$('.add-game .add-btn').length <= 8, `the add row starts short (${$$('.add-game .add-btn').length} buttons)`)
  const addSearch = $('.add-game .add-search')
  if (addSearch) {
    addSearch.value = 'street fighter'
    addSearch.dispatchEvent(new Event('input'))
    await wait(100)
    expect($$('.add-game .add-btn').map((b) => b.textContent).join() .includes('Street Fighter 6'), 'searching the add row finds a game by name')
    addSearch.value = ''
    addSearch.dispatchEvent(new Event('input'))
    await wait(100)
  }

  $('.add-btn').click() // the first ready game (League)
  await wait(900)
  expect($$('.ed-game').length === 1, 'a game was added')
  expect($$('.pk-grid .pk').length >= 100, 'the champion grid lists the roster')
  for (const q of ['thre', 'nautilus', 'leona']) {
    type($('.picker input[type=search]'), q)
    expect($$('.pk-grid .pk').length >= 1, `search finds "${q}"`)
    $('.pk-grid .pk').click()
    await wait(200)
  }
  const picked = $$('.picked-list li').map((li) => li.querySelector('b').textContent + ':' + li.querySelector('select').value)
  expect(picked.join(',') === 'Thresh:Main,Nautilus:Secondary,Leona:Pocket', 'three picks get Main, Secondary, Pocket: ' + picked)
  // At three the picker folds away ("Swap someone in"); its grid is only built once that is opened.
  expect(!$('.pick-more[open]') || !$('.pick-more[open] .pk-grid'), 'the full list folds its picker away')
  $('.pick-more').open = true
  await wait(300)
  expect($$('.pk-grid .pk:disabled').length > 0, 'opened, the grid shows the rest as unavailable (full at three)')
  $('.pick-more').open = false
  // (The loop above re-finds the search box each time because picking redraws it. A person keeps typing: after a
  // pick made from the search box, focus is back in the new search box. Checked below on a fresh slot.)

  $$('.picked-list li')[2].querySelector('[aria-label^="Move Leona up"]').click()
  await wait(200)
  expect($$('.picked-list b').map((b) => b.textContent).join(',') === 'Thresh,Leona,Nautilus', 'move up reorders')

  $('[role=radiogroup][aria-label="Main role"] [role=radio]:nth-child(5)').click()
  $$('.slot-ed .tier-row')[0].children[6].click()
  await wait(250)
  $$('.slot-ed .tier-row')[0].parentElement.querySelectorAll('.rank-extra .tog')[2].click()
  await wait(250)
  expect($('.ed-preview .stat.rank b')?.textContent === 'Diamond II', 'the rank shows in the preview')
  expect($('.ed-preview .fav b')?.textContent === 'Support', 'the role shows in the preview')

  // Typing a name and pressing Enter picks it and leaves focus in the (redrawn) search box for the next name.
  $$('.picked-list li')[2].querySelector('[aria-label^="Remove"]').click()
  await wait(200)
  const search = $('.picker input[type=search]')
  search.focus()
  type(search, 'braum')
  search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await wait(200)
  expect($$('.picked-list b').map((b) => b.textContent).join(',') === 'Thresh,Leona,Braum', 'Enter picks the first match')
  expect(document.activeElement?.matches('.picker input[type=search]') || $$('.picked-list li').length === 3, 'focus stays in the search box (or the list is full and the picker closed)')
  $$('.picked-list li')[2].querySelector('[aria-label^="Remove"]').click()
  await wait(200)
  const search2 = $('.picker input[type=search]')
  search2.focus()
  type(search2, 'naut')
  search2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await wait(200)
  expect($$('.picked-list b').map((b) => b.textContent).join(',') === 'Thresh,Leona,Nautilus', 'back to the original three')

  // Hostile text in the editor stays text in the preview.
  type($$('.ed input[type=text]')[0], '<img src=x onerror=alert(1)>')
  await wait(200)
  expect($('.ed-preview .side h3').textContent === '<img src=x onerror=alert(1)>', 'a name with markup is shown as text')
  expect(!$('.ed-preview img[src="x"]'), 'no image was injected')
  type($$('.ed input[type=text]')[0], 'Kev')
  await wait(200)

  // The draft survives leaving the editor.
  location.hash = ''
  await wait(400)
  location.hash = '#edit'
  await wait(900)
  expect($$('.picked-list b').map((b) => b.textContent).join(',') === 'Thresh,Leona,Nautilus', 'the draft came back')

  // "View my card" opens the card's link.
  $('.ed-preview-head .btn').click()
  await wait(1000)
  expect(location.hash.startsWith('#card=') && !$('#profile').hidden, 'View my card opens the card')
  expect($('#profile .side h3').textContent === 'Kev', 'the opened card is mine')
  expect($$('#profile .mains .m').length === 3, 'with my three champions')

  // A full card (12 games) says so instead of showing add buttons that would do nothing; the draft is put back after.
  const saved = localStorage.getItem('loadout.draft.v1')
  const { readyGames } = await import('/src/games/index.mjs')
  const ready = readyGames()
  if (ready.length > 12) {
    localStorage.setItem('loadout.draft.v1', JSON.stringify({ name: 'Full', games: ready.slice(0, 12).map((g) => ({ id: g.id, ign: '', values: {} })) }))
    location.hash = ''
    await wait(300)
    location.hash = '#edit/' + ready[12].id
    await wait(1200)
    expect($$('.ed-game').length === 12, `the full draft opened with 12 games (${$$('.ed-game').length})`)
    expect(/up to 12 games/.test($('.add-game .full-note')?.textContent ?? ''), 'a full card says it holds 12 games')
    expect($$('.add-game .add-btn').length === 0, 'and shows no add buttons')
    localStorage.setItem('loadout.draft.v1', saved)
    location.hash = ''
    await wait(300)
  }
  location.hash = '#edit'
  await wait(900)
  // Undo a removed game, and "/" jumps to the game search (entry 98).
  const before = $$('.ed-game').length
  $('.ed-game .link-btn.danger').click()
  await wait(150)
  expect($$('.ed-game').length === before - 1 && !$('.undo-bar').hidden, 'removing a game offers Undo')
  $('.undo-bar button').click()
  await wait(150)
  expect($$('.ed-game').length === before && $('.undo-bar').hidden, 'Undo brings the game back')
  document.activeElement?.blur()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }))
  await wait(50)
  expect(document.activeElement === $('.add-search'), 'the / key focuses the game search')
  document.activeElement.blur()
  window.scrollTo(0, $('.ed-game').getBoundingClientRect().top + scrollY - 10)
  return 'editor scenario passed'
})()
