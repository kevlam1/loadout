// Scenario for scripts/check-pages.mjs: opens sample cards and hostile links, and throws on any failed expectation.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/card.js --name=card
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('card check failed: ' + what) }
  const $ = (s) => document.querySelector(s)
  const $$ = (s) => [...document.querySelectorAll(s)]
  const b64 = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  $('.tu').click() // Bob
  await wait(1200)
  expect(location.hash.startsWith('#card=') && !$('#profile').hidden, 'looking up Bob opens his card')
  expect($('#profile .side h3').textContent === 'Bob', 'it is Bob')
  expect($$('#profile .tile').length === 2, 'two game tiles')
  expect($$('#profile img').every((i) => !i.complete || i.naturalWidth > 0), 'no broken icons')
  $$('#profile .tile')[1].click()
  await wait(300)
  expect($('#profile .dh h3').textContent === 'Valorant', 'a tile switches the game')

  const evil = b64({ v: 1, n: '<img src=x onerror=alert(1)>', b: '<script>alert(2)</script>', g: [['valorant', { 'hot-take': '<svg onload=alert(3)>' }, '<i>x</i>'], ['chess', {}]] })
  location.hash = '#card=' + evil
  await wait(1000)
  expect($('#profile .side h3').textContent === '<img src=x onerror=alert(1)>', 'markup in a name is text')
  expect($$('#profile img:not(.ic), #profile script, #profile svg').length === 0, 'nothing injected')
  expect(!!$('#profile .note.warn'), 'a game that is not ready leaves a note')

  location.hash = '#card=bm9wZQ'
  await wait(700)
  expect(!!$('#profile .bad-link'), 'a broken link says so')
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
