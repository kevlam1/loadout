// Scenario for scripts/check-pages.mjs: opens sample cards and hostile links, and throws on any failed expectation.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/card.js --name=card
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('card check failed: ' + what) }
  const $ = (s) => document.querySelector(s)
  const $$ = (s) => [...document.querySelectorAll(s)]
  const b64 = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  $('.tu').click() // Bob
  // Wait for the card itself, not a fixed time: a cold start sometimes took longer than 1.2 s (entries 88 and 91).
  for (let i = 0; i < 80 && !($('#profile .side h3') && !$('#profile').hidden); i++) await wait(50)
  expect(location.hash.startsWith('#card=') && !$('#profile').hidden, 'looking up Bob opens his card')
  expect($('#profile .side h3').textContent === 'Bob', 'it is Bob')
  const { SAMPLES } = await import('/src/samples.mjs')
  expect($$('#profile .tile').length === SAMPLES.bob.games.length, `one tile per game on Bob's sample (${$$('#profile .tile').length})`)
  expect($$('#profile img').every((i) => !i.complete || i.naturalWidth > 0), 'no broken icons')
  $$('#profile .tile')[1].click()
  await wait(300)
  expect($('#profile .dh h3').textContent === 'Valorant', 'a tile switches the game')

  // Sharing: the clipboard works...
  let copied = null
  const realClipboard = Object.getOwnPropertyDescriptor(Navigator.prototype, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { copied = t } } })
  $('#cp').click()
  await wait(200)
  expect(copied === location.href, 'Copy card link copies this exact link')
  expect($('#cp').textContent === 'Link copied', 'the button says it worked')
  expect(/Your link is [\d,]+ characters/.test($('#profile .share-info').textContent), 'the link length is shown')
  // "Save as image" (entry 90) draws the card and starts a download; the status line says so.
  $('#profile .save-image button').click()
  for (let i = 0; i < 60 && !/Saved/.test($('#profile .save-image .share-status').textContent); i++) await wait(50)
  expect(/Saved/.test($('#profile .save-image .share-status').textContent), 'Save as image draws and downloads the card')
  // "How do you match?" (entry 97): Bob's own link matches every game; junk says it isn't a card.
  $('.match-form input').value = location.href
  $('.match-form button').click()
  for (let i = 0; i < 60 && !$('.match-out li'); i++) await wait(50)
  expect(/both play \d+ games/.test($('.match-out').textContent), 'pasting a card link shows the games in common')
  $('.match-form input').value = 'not a link'
  $('.match-form button').click()
  await wait(100)
  expect(/look like a card link/.test($('.match-out').textContent), 'junk in the compare box gets a plain message')
  // ...and when every way of copying is blocked, the link is shown to copy by hand.
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('blocked') } } })
  const realExec = document.execCommand
  document.execCommand = () => false
  $('#cp').click()
  await wait(200)
  const manual = $('#profile .share-manual input')
  expect(manual && !$('#profile .share-manual').hidden && manual.value === location.href, 'blocked copying shows the link in a box')
  expect(document.activeElement === manual, 'the box is focused and selected')
  document.execCommand = realExec
  if (realClipboard) delete navigator.clipboard

  // 'not-a-real-game' is an id no game will ever have, so it stays "not ready" as games are added (it was 'chess').
  const evil = b64({ v: 1, n: '<img src=x onerror=alert(1)>', b: '<script>alert(2)</script>', g: [['valorant', { crosshair: '<svg onload=alert(3)>' }, '<i>x</i>'], ['not-a-real-game', {}]] })
  location.hash = '#card=' + evil
  await wait(1000)
  expect($('#profile .side h3').textContent === '<img src=x onerror=alert(1)>', 'markup in a name is text')
  expect($$('#profile img:not(.ic), #profile script, #profile svg').length === 0, 'nothing injected')
  expect(!!$('#profile .note.warn'), 'a game that is not ready leaves a note')

  location.hash = '#card=bm9wZQ'
  await wait(700)
  expect(!!$('#profile .bad-link'), 'a broken link says so')
  expect($('#profile .bad-link a[href="#edit"]'), 'and offers to make your own card')
  location.hash = ''
  await wait(400)
  expect($('#profile').hidden, 'clearing the address hides the card')

  $$('.tu')[1].click() // Mika
  await wait(1200)
  expect($('#profile .side h3').textContent === 'Mika', 'looking up Mika opens her card')
  expect($$('#profile .ic.mono').length >= 2, 'her white role icon and pale weapon are drawn as masks')
  window.scrollTo(0, $('#profile').offsetTop - 10)
  return 'card scenario passed'
})()
