// Comparing two cards (C11 and G2, log entry 97): which games both play, and for each, the headline picks both share
// (the same main, or the same role or class). No browser code, so scripts/test-compare.mjs tests it in Node.
//
// compareCards(mine, theirs, env) -> { shared: [{ id, name, common: ['Thresh', ...] }], onlyMine, onlyTheirs }
// Both cards must already be checked (checkCard or decodeCard). shared keeps the order of the first card.

// The text after "#card=" in a pasted link, or the code itself if only that was pasted. Never throws.
export function linkCode(text) {
  if (typeof text !== 'string') return null
  const t = text.trim()
  const m = /#card=([A-Za-z0-9_-]+)\s*$/.exec(t)
  if (m) return m[1]
  return /^[A-Za-z0-9_-]+$/.test(t) && t.length > 8 ? t : null
}

export function compareCards(mine, theirs, env) {
  const theirGames = new Map(theirs.games.map((g) => [g.id, g]))
  const shared = mine.games.filter((g) => theirGames.has(g.id)).map((g) => {
    const def = env.game(g.id)
    const other = theirGames.get(g.id)
    const slot = def.slots.find((s) => s.headline)
    let common = []
    const a = slot && g.values[slot.id]
    const b = slot && other.values[slot.id]
    if (a !== undefined && b !== undefined && slot.type === 'multi-pick') {
      const theirIds = new Set(b.map((e) => e.id))
      common = a.filter((e) => theirIds.has(e.id)).map((e) => env.name(slot.source, e.id))
    } else if (a !== undefined && a === b && slot.type === 'choice') {
      common = [slot.options.find((o) => o.id === a)?.name ?? a]
    }
    return { id: g.id, name: def.name, common }
  })
  return { shared, onlyMine: mine.games.length - shared.length, onlyTheirs: theirs.games.length - shared.length }
}
