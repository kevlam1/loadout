// Scenario for scripts/check-pages.mjs: the footer and the credits view. Throws on any failed expectation.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/credits.js --name=credits
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('credits check failed: ' + what) }
  const $ = (s) => document.querySelector(s)
  const footer = $('footer').textContent
  expect(footer.includes('Loadout was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.'), 'the footer shows Riot\'s disclaimer')
  $('footer a[href="#credits"]').click()
  await wait(900)
  expect(!$('#credits').hidden && $('#home').hidden, 'the credits replace the home page')
  expect(document.title.startsWith('Credits'), 'the page title says Credits')
  const md = await (await fetch('/assets/credits.md')).text()
  const tableRows = md.split('\n').filter((l) => l.trim().startsWith('|')).length - 2 // minus the header and the --- line
  expect(document.querySelectorAll('.credit').length === tableRows, `every credits row shows (${document.querySelectorAll('.credit').length} of ${tableRows})`)
  expect(document.querySelectorAll('.credit code').length > 5, 'file paths show as code')
  expect(!!$('footer'), 'the footer stays on the credits page')
  const shot = 'credits passed'
  if (innerWidth < 800) window.scrollTo(0, 300)
  return shot
})()
