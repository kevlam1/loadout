// Checks the sample cards in src/samples.mjs: each is a valid card with no warnings and survives a link exactly.
// Run: node scripts/test-samples.mjs
import assert from 'node:assert/strict'
import { SAMPLES } from '../src/samples.mjs'
import { checkCard, encodeCard, decodeCard } from '../src/card.mjs'
import { loadEnv } from './lib/env.mjs'

const env = loadEnv()
let checks = 0
const check = (fn) => { fn(); checks++ }
check(() => assert.ok(Object.keys(SAMPLES).length >= 2))
for (const [key, card] of Object.entries(SAMPLES)) {
  check(() => assert.equal(key, card.name.toLowerCase(), `${key}: the search key is the lowercase name`))
  const result = checkCard(card, env)
  check(() => assert.equal(result.ok, true, `${key} is a valid card: ${JSON.stringify(result.problems)}`))
  check(() => assert.deepEqual(result.warnings, [], `${key} has no warnings`))
  check(() => assert.deepEqual(result.card, card, `${key} comes back unchanged`))
  check(() => assert.deepEqual(decodeCard(encodeCard(result.card, env), env).card, card, `${key} survives a link`))
}
console.log(`All sample checks passed (${checks} checks).`)
