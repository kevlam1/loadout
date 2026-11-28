// Tests the copied game data in data/<game>/*.json and the icons they point to. Run: node scripts/test-data.mjs
// Counts are pinned on purpose: when a game adds a character and the data is fetched again, this test fails until the
// new count is written here, so a broken fetch (half a list) can't slip through.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const EXPECTED = {
  'data/lol/champions.json': 173, // 2026-11-28, same as Riot's Data Dragon 16.23.1
  'data/valorant/agents.json': 30, // 2026-11-28
}
const MAX_ICON_BYTES = 16 * 1024
const MAX_GAME_ICON_BYTES = 3 * 1024 * 1024

let checks = 0
const check = (fn) => { fn(); checks++ }

const files = readdirSync(join(root, 'data')).flatMap((game) => readdirSync(join(root, 'data', game)).filter((f) => f.endsWith('.json')).map((f) => `data/${game}/${f}`))
check(() => assert.deepEqual(files.sort(), Object.keys(EXPECTED).sort(), 'every data file has an expected count here'))

const iconBytesByGame = {}
for (const path of files) {
  const data = JSON.parse(readFileSync(join(root, path), 'utf8'))
  check(() => assert.match(data.source, /^https:\/\//, `${path} records its source`))
  check(() => assert.match(data.checked, /^\d{4}-\d{2}-\d{2}$/, `${path} records the date`))
  check(() => assert.equal(data.items.length, data.count, `${path} count matches its items`))
  check(() => assert.equal(data.count, EXPECTED[path], `${path} has ${EXPECTED[path]} items (update EXPECTED if the game really changed)`))
  check(() => assert.equal(new Set(data.items.map((i) => i.id)).size, data.items.length, `${path} ids are unique`))
  check(() => assert.equal(new Set(data.items.map((i) => i.name)).size, data.items.length, `${path} names are unique`))
  const game = path.split('/')[1]
  for (const item of data.items) {
    check(() => assert.match(item.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${path}: id "${item.id}"`))
    check(() => assert.ok(item.name && item.name.trim() === item.name, `${path}: name of ${item.id}`))
    if (item.icon) {
      const file = join(root, item.icon)
      check(() => assert.ok(existsSync(file), `${path}: icon for ${item.id} exists (${item.icon})`))
      const bytes = statSync(file).size
      check(() => assert.ok(bytes > 200 && bytes <= MAX_ICON_BYTES, `${path}: icon for ${item.id} is ${bytes} bytes`))
      iconBytesByGame[game] = (iconBytesByGame[game] || 0) + bytes
    }
  }
}
for (const [game, bytes] of Object.entries(iconBytesByGame)) check(() => assert.ok(bytes <= MAX_GAME_ICON_BYTES, `${game} icons total ${bytes} bytes`))

// Spot checks against names that are easy to get wrong (accents, apostrophes, ampersands, slashes, renamed ids).
const lol = JSON.parse(readFileSync(join(root, 'data/lol/champions.json'), 'utf8')).items
const val = JSON.parse(readFileSync(join(root, 'data/valorant/agents.json'), 'utf8')).items
const byId = (list, id) => list.find((i) => i.id === id)
check(() => assert.equal(byId(lol, 'wukong')?.name, 'Wukong'))
check(() => assert.equal(byId(lol, 'nunu-willump')?.name, 'Nunu & Willump'))
check(() => assert.equal(byId(lol, 'kaisa')?.name, "Kai'Sa"))
check(() => assert.equal(byId(lol, 'annie')?.riotId, 1))
check(() => assert.ok(!lol.some((c) => c.name === 'None'), 'no "None" placeholder'))
check(() => assert.equal(byId(val, 'kayo')?.name, 'KAY/O'))
check(() => assert.deepEqual([...new Set(val.map((a) => a.role))].sort(), ['Controller', 'Duelist', 'Initiator', 'Sentinel']))

console.log(`All data checks passed (${checks} checks).`)
