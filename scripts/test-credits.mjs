// Keeps the credits complete. Run: node scripts/test-credits.mjs
// Every data file's source host and every icon folder must be named in assets/credits.md, and the page footer must carry
// Riot's disclaimer word for word (the text is recorded in CLAUDE.md). Adding a game without crediting it fails here.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseCredits } from '../src/ui/credits.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const credits = readFileSync(join(root, 'assets/credits.md'), 'utf8')
const page = readFileSync(join(root, 'index.html'), 'utf8')
let checks = 0
const check = (fn) => { fn(); checks++ }

const RIOT = 'Loadout was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.'
check(() => assert.ok(page.includes(RIOT), 'the footer has Riot\'s disclaimer word for word'))
check(() => assert.ok(credits.includes(RIOT), 'the credits repeat it'))
check(() => assert.match(page, /not affiliated with or endorsed by any game publisher/, 'the footer says Loadout is not affiliated'))
// Supercell's Fan Content Policy asks for this text wherever its games' art is used (Clash Royale, Brawl Stars).
check(() => assert.ok(page.includes('This content is not affiliated with, endorsed, sponsored, or specifically approved by Supercell and Supercell is not responsible for it.'), 'the footer has Supercell\x27s disclaimer'))
check(() => assert.ok(page.includes('https://supercell.com/en/fan-content-policy/'), 'and links to the policy'))
// Epic's Fan Content Policy (1.10) asks for this text word for word on any page with Fortnite content (log entry 41).
const EPIC = 'Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.'
check(() => assert.ok(page.includes(EPIC), 'the footer has Epic\x27s disclaimer word for word'))
check(() => assert.ok(credits.includes(EPIC), 'and so does assets/credits.md'))
check(() => assert.match(page, /href="#credits"/, 'the footer links to the credits'))

// Every data file's source host is credited.
for (const game of readdirSync(join(root, 'data'))) {
  for (const file of readdirSync(join(root, 'data', game)).filter((f) => f.endsWith('.json'))) {
    const host = new URL(JSON.parse(readFileSync(join(root, 'data', game, file), 'utf8')).source).host
    check(() => assert.ok(credits.includes(host), `data/${game}/${file}: its source ${host} is in assets/credits.md`))
    check(() => assert.ok(credits.includes(`data/${game}/`) || credits.includes(`${file}`), `data/${game}/${file} is named in the credits`))
  }
}
// Every icon folder is credited.
for (const game of readdirSync(join(root, 'assets/icons'))) {
  if (!statSync(join(root, 'assets/icons', game)).isDirectory()) continue
  check(() => assert.ok(credits.includes(`assets/icons/${game}/`), `assets/icons/${game}/ is in assets/credits.md`))
}

// The credits page reads the file: every row has all five columns filled.
const { rows, paragraphs } = parseCredits(credits)
check(() => assert.ok(rows.length >= 7 && paragraphs.length >= 3))
for (const r of rows) {
  check(() => assert.ok(r.game && r.what && r.source && r['license or terms'], `credits row "${r.game}: ${r.what.slice(0, 30)}" is complete`))
  check(() => assert.match(r.copied, /^\d{4}-\d{2}-\d{2}$/, `credits row "${r.game}" has a date`))
  check(() => assert.ok(!/^as above$/i.test(r['license or terms']), 'each row stands on its own (no "As above")'))
}

console.log(`All credits checks passed (${checks} checks).`)
