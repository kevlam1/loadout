// Scenario for scripts/check-pages.mjs: builds a card with the first 12 ready games (a card holds 12) filled in (picks, ranks, choices, tags,
// numbers, text) through the site's own modules, opens its link, and checks the layout holds. Throws on a failure.
// Run: node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/big-card.js --name=big
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const expect = (ok, what) => { if (!ok) throw new Error('big card check failed: ' + what) }
  const { readyGames } = await import('/src/games/index.mjs')
  const { envFor } = await import('/src/ui/data.mjs')
  const { checkCard, encodeCard } = await import('/src/card.mjs')
  const games = readyGames()
  const env = await envFor(games.map((g) => g.id))
  const fill = (slot) => {
    switch (slot.type) {
      case 'rank': { const t = slot.tiers.find((x) => x.divisions) ?? slot.tiers[0]; return t.divisions ? { tier: t.id, division: 1, ...(slot.points ? { points: 64 } : {}) } : { tier: t.id } }
      case 'multi-pick': return env.list(slot.source).slice(0, slot.max).map((it, i) => (slot.roles?.[i] ? { id: it.id, role: slot.roles[i] } : { id: it.id }))
      case 'pick': return env.list(slot.source)[3]?.id
      case 'choice': return slot.options[1]?.id ?? slot.options[0].id
      case 'chips': return slot.options.slice(0, Math.min(2, slot.max)).map((o) => o.id)
      case 'number': return Math.min(slot.max, Math.max(slot.min, 1234))
      case 'text': return 'A fairly long line of text to see how it wraps on a card'.slice(0, slot.max)
    }
  }
  const card = {
    name: 'Everything Everywhere', bio: 'A test card with every ready game filled in, to see the layout at its fullest.',
    tags: ['Completionist', 'Night owl', 'Ranked grinder'], platforms: ['pc', 'playstation', 'switch', 'mobile'], years: 15,
    games: games.slice(0, 12).map((g) => ({ id: g.id, ign: `Tester#${g.short}`, values: Object.fromEntries(g.slots.map((s) => [s.id, fill(s)]).filter(([, v]) => v !== undefined)) })),
  }
  const checked = checkCard(card, env)
  expect(checked.ok && checked.warnings.length === 0, 'the test card is valid: ' + JSON.stringify(checked.warnings ?? checked.problems).slice(0, 200))
  const link = encodeCard(checked.card, env)
  location.hash = '#card=' + link
  await wait(1500)
  expect($('#profile .side h3')?.textContent === 'Everything Everywhere', 'the card opened')
  function $(s) { return document.querySelector(s) }
  const tiles = document.querySelectorAll('#profile .tile').length
  expect(tiles === Math.min(12, games.length), `one tile per game (${tiles})`)
  const mains = document.querySelectorAll('#profile .panel .mains .m').length
  expect(mains >= Math.min(12, games.length), `mains across games lists every game on the card (${mains})`)
  // Click through every game tile; each must show its detail with no page errors.
  for (let i = 0; i < tiles; i++) {
    document.querySelectorAll('#profile .tile')[i].click()
    await wait(120)
    expect($('#profile .dh h3')?.textContent === games[i].name, `tile ${i + 1} shows ${games[i].name}`)
  }
  document.querySelectorAll('#profile .tile')[0].click()
  await wait(200)
  window.scrollTo({ top: $('#profile').getBoundingClientRect().top + scrollY - 10, behavior: 'instant' })
  return `big card: ${tiles} games, link ${link.length} characters, mains ${mains}`
})()
