// Runs every scripts/test-*.mjs and exits with code 1 if any of them failed. Run: node scripts/test-all.mjs
// (Each test is a separate Node process, so one crashing doesn't hide the others.)
import { readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('.', import.meta.url))
const tests = readdirSync(dir).filter((f) => /^test-.+\.mjs$/.test(f) && f !== 'test-all.mjs').sort()
let failed = 0
for (const file of tests) {
  const run = spawnSync(process.execPath, [dir + file], { encoding: 'utf8' })
  const output = (run.stdout + run.stderr).trim()
  const last = output.split('\n').pop()
  if (run.status === 0) console.log(`ok    ${file}: ${last}`)
  else {
    failed++
    console.log(`FAIL  ${file} (exit ${run.status})`)
    console.log(output.split('\n').slice(0, 20).map((l) => '      ' + l).join('\n'))
  }
}
console.log(failed ? `${failed} of ${tests.length} test files failed.` : `All ${tests.length} test files passed.`)
process.exit(failed ? 1 : 0)
