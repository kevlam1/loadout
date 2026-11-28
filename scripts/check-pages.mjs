// Checks pages in real headless Chrome and saves screenshots to look at.
// Usage: node scripts/check-pages.mjs <out-dir> [path ...] [--name=prefix] [--js="expression run before each shot"]
//   e.g. node scripts/check-pages.mjs ../shots / /logs/
// For each path it loads the page at 1280x900 and 390x844, in light and in dark, and prints the title, whether the page
// scrolls sideways, and every page error or failed request. Screenshots go to <out-dir>/<prefix>-<page>-<width>-<theme>.png.
// --js runs an expression (promises awaited) before each screenshot and prints what it returns.
// --js-file=scripts/checks/<name>.js runs a saved scenario the same way; a scenario throws on any failed expectation,
// which makes that page FAIL (see scripts/checks/).
// It serves this folder itself on a free port and uses scripts/lib/chrome.mjs, which gives Chrome its own temporary
// profile, stops only that Chrome and deletes the profile. Exits with code 1 if any page had an error or scrolled sideways.
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startChrome, sleep } from './lib/chrome.mjs'

const args = process.argv.slice(2)
const outDir = args.find((a) => !a.startsWith('--') && !a.startsWith('/'))
if (!outDir) {
  console.error('Usage: node scripts/check-pages.mjs <out-dir> [path ...] [--name=prefix] [--js=expression]')
  process.exit(2)
}
const paths = args.filter((a) => a.startsWith('/'))
if (paths.length === 0) paths.push('/')
const prefix = (args.find((a) => a.startsWith('--name=')) || '--name=shot').slice(7)
const jsFile = (args.find((a) => a.startsWith('--js-file=')) || '').slice(10)
const beforeShot = jsFile ? readFileSync(jsFile, 'utf8') : (args.find((a) => a.startsWith('--js=')) || '--js=').slice(5)

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '')
const types = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg' }
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (p.endsWith('/')) p += 'index.html'
  const file = resolve(root, '.' + p)
  if (!file.startsWith(root)) { res.writeHead(403); res.end(); return }
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404); res.end('404')
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const port = server.address().port
await mkdir(outDir, { recursive: true })

let failed = false
let chrome
try {
  chrome = await startChrome()
  let problems = []
  chrome.onEvent((m) => {
    if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon\.ico/.test(m.params.entry.url || '')) problems.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''))
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  })
  const { send, evaluate } = chrome
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable')

  for (const path of paths) {
    const pageName = path === '/' ? 'home' : path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
    for (const [w, h, mobile] of [[1280, 900, false], [390, 844, true]]) {
      for (const theme of ['light', 'dark']) {
        problems = []
        await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile })
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] })
        await send('Page.navigate', { url: `http://127.0.0.1:${port}${path}` })
        await sleep(900)
        let jsResult
        if (beforeShot) {
          try { jsResult = await evaluate(beforeShot) } catch (e) { problems.push('--js threw: ' + e.message) }
          await sleep(500)
        }
        // "sideways": the page scrolls sideways, OR a visible element sticks out past the right edge of the window and is not
        // inside something that scrolls sideways on purpose (a swipe row). The second catches content pushed off-screen
        // even when the page itself doesn't scroll (a grid column that would not shrink, log entry 28). It compares with the
        // device width set here, not innerWidth: with phone emulation Chrome widens the layout to fit overflow, so innerWidth
        // grew along with the page and the old check never fired.
        const parsed = JSON.parse((await evaluate(`JSON.stringify((() => {
          const inScroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false }
          const off = [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.right > ${w} + 1 || r.left < -1) && getComputedStyle(el).visibility !== 'hidden' && !inScroller(el) })
          return { title: document.title, sideways: document.documentElement.scrollWidth > ${w} || scrollX > 0 || off.length > 0, offscreen: off.slice(0, 3).map((el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '')), height: document.documentElement.scrollHeight }
        })())`)) || '{}')
        const shot = await send('Page.captureScreenshot', { format: 'png' })
        await writeFile(join(outDir, `${prefix}-${pageName}-${w}-${theme}.png`), Buffer.from(shot.result.data, 'base64'))
        const bad = problems.length > 0 || parsed.sideways
        if (bad) failed = true
        console.log(`${bad ? 'FAIL' : 'ok  '} ${path} ${w}px ${theme}: "${parsed.title}", height ${parsed.height}px${parsed.sideways ? `, SIDEWAYS OVERFLOW (${(parsed.offscreen ?? []).join(', ') || 'page'})` : ''}`)
        if (jsResult !== undefined) console.log('       --js returned: ' + (typeof jsResult === 'string' ? jsResult : JSON.stringify(jsResult)))
        for (const p of problems) console.log('       ' + p)
      }
    }
  }
} catch (err) {
  failed = true
  console.error('check-pages failed:', err.message)
} finally {
  if (chrome) await chrome.close()
  server.close()
}
console.log(failed ? 'Some pages had problems.' : 'All pages loaded with no errors and no sideways scrolling.')
process.exit(failed ? 1 : 0)
