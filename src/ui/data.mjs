// Loads the data lists a card needs (data/<source>.json) and builds the env that src/card.mjs and src/slots.mjs use.
// Only the lists for the games on a card are fetched, and each list once per page visit.
import { gameDef, sourcesFor, READY_IDS } from '../games/index.mjs'

const loaded = new Map() // source -> Promise<{ items, iconStyle, byId }>

function loadSource(source) {
  if (!loaded.has(source)) {
    const url = new URL(`../../data/${source}.json`, import.meta.url)
    loaded.set(source, fetch(url).then((res) => {
      if (!res.ok) throw new Error(`Could not load ${source} (${res.status})`)
      return res.json()
    }).then((file) => ({ items: file.items, iconStyle: file.iconStyle ?? null, byId: new Map(file.items.map((i) => [i.id, i])) })))
  }
  return loaded.get(source)
}

// Starts downloading a game's lists without waiting for them, so a later envFor() is instant (the editor calls this
// when the pointer reaches an "Add a game" button and in idle time after it opens). Errors are left for envFor.
export function prefetch(gameIds) {
  for (const s of sourcesFor(gameIds.filter((id) => READY_IDS.includes(id)))) loadSource(s).catch(() => loaded.delete(s))
}

// Returns an env for the given game ids (only ready ones are loaded; others are simply unknown to the env).
export async function envFor(gameIds) {
  const ids = gameIds.filter((id) => READY_IDS.includes(id))
  const sources = sourcesFor(ids)
  const lists = Object.fromEntries(await Promise.all(sources.map(async (s) => [s, await loadSource(s)])))
  return {
    game: (id) => gameDef(id),
    has: (source, id) => !!lists[source]?.byId.has(id),
    name: (source, id) => lists[source]?.byId.get(id)?.name ?? id,
    item: (source, id) => lists[source]?.byId.get(id),
    iconStyle: (source) => lists[source]?.iconStyle ?? null,
    list: (source) => lists[source]?.items ?? [],
  }
}
