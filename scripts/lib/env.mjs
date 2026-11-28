// Builds the env that src/card.mjs and src/slots.mjs need, for Node scripts and tests: the ready games from
// src/games/index.mjs plus every data list they use, read from data/<source>.json.
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gameDef, sourcesFor } from '../../src/games/index.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))

export function loadEnv() {
  const lists = {}
  for (const source of sourcesFor()) {
    const file = `${root}data/${source}.json`
    lists[source] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).items : null
  }
  const byId = Object.fromEntries(Object.entries(lists).map(([s, items]) => [s, new Map((items ?? []).map((i) => [i.id, i]))]))
  return {
    lists,
    game: (id) => gameDef(id),
    has: (source, id) => !!byId[source]?.has(id),
    name: (source, id) => byId[source]?.get(id)?.name ?? id,
    item: (source, id) => byId[source]?.get(id),
  }
}
