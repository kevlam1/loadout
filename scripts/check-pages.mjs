// Checks pages in real headless Chrome and saves screenshots to look at.
// Usage: node scripts/check-pages.mjs <out-dir> [path ...] [--name=prefix] [--js="expression run before each shot"]
//   e.g. node scripts/check-pages.mjs ../shots / /logs/
// For each path it loads the page at 1280x900 and 390x844, in light and in dark, and prints the title, whether the page
// scrolls sideways, and every page error or failed request. Screenshots go to <out-dir>/<prefix>-<page>-<width>-<theme>.png.
// It serves this folder itself on a free port, gives Chrome its own temporary profile folder (cdp-loadout-...), stops only
// that Chrome, and deletes the profile. Exits with code 1 if any page had an error or scrolled sideways.
import { createServer } from 'node:http'
import { readFile, mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { join, extname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const outDir = args.find((a) => !a.startsWith('--') && !a.startsWith('/'))
if (!outDir) {
  console.error('Usage: node scripts/check-pages.mjs <out-dir> [path ...] [--name=prefix] [--js=expression]')
  process.exit(2)
}
const paths = args.filter((a) => a.startsWith('/'))
if (paths.length === 0) paths.push('/')
const prefix = (args.find((a) => a.startsWith('--name=')) || '--name=shot').slice(7)
const beforeShot = (args.find((a) => a.startsWith('--js=')) || '--js=').slice(5)
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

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

const profile = await mkdtemp(join(tmpdir(), 'cdp-loadout-'))
const debugPort = 9300 + Math.floor(Math.random() * 600)
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let failed = false

try {
  let targets
  for (let i = 0; i < 60 && !targets; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json() } catch { await sleep(200) }
  }
  if (!targets) throw new Error('Chrome did not start')
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  let id = 0
  const pending = new Map()
  let problems = []
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text))
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon\.ico/.test(m.params.entry.url || '')) problems.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''))
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  })
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable')
  const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value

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
        if (beforeShot) { jsResult = await evalJs(beforeShot); await sleep(500) }
        const info = await evalJs(`JSON.stringify({ title: document.title, sideways: document.documentElement.scrollWidth > innerWidth, height: document.documentElement.scrollHeight })`)
        const parsed = JSON.parse(info || '{}')
        const shot = await send('Page.captureScreenshot', { format: 'png' })
        const file = join(outDir, `${prefix}-${pageName}-${w}-${theme}.png`)
        await writeFile(file, Buffer.from(shot.result.data, 'base64'))
        const bad = problems.length > 0 || parsed.sideways
        if (bad) failed = true
        console.log(`${bad ? 'FAIL' : 'ok  '} ${path} ${w}px ${theme}: "${parsed.title}", height ${parsed.height}px${parsed.sideways ? ', SCROLLS SIDEWAYS' : ''}`)
        if (jsResult !== undefined) console.log('       --js returned: ' + (typeof jsResult === 'string' ? jsResult : JSON.stringify(jsResult)))
        for (const p of problems) console.log('       ' + p)
      }
    }
  }
  ws.close()
} catch (err) {
  failed = true
  console.error('check-pages failed:', err.message)
} finally {
  chrome.kill()
  server.close()
  await sleep(800)
  await rm(profile, { recursive: true, force: true }).catch((e) => console.log('Could not delete the Chrome profile ' + profile + ': ' + e.message))
}
console.log(failed ? 'Some pages had problems.' : 'All pages loaded with no errors and no sideways scrolling.')
process.exit(failed ? 1 : 0)
