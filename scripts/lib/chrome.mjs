// Starts headless Chrome with its own temporary profile and talks to it over the DevTools protocol (Node's built-in
// WebSocket and fetch, no packages). Used by scripts/check-pages.mjs and scripts/lib/icons.mjs.
// close() stops only the Chrome this started and deletes its profile folder (cdp-loadout-... in Temp).
import { mkdtemp, rm, readdir, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Removes this script's own old profile folders (cdp-loadout-*, older than 30 minutes, so never one in use: no run
// lasts that long). Some were left behind when a data run crashed partway (2026-11-28); this cleans up after them.
async function sweepOldProfiles() {
  try {
    const cutoff = Date.now() - 30 * 60 * 1000
    for (const name of await readdir(tmpdir())) {
      if (!name.startsWith('cdp-loadout-')) continue
      const path = join(tmpdir(), name)
      if ((await stat(path)).mtimeMs < cutoff) await rm(path, { recursive: true, force: true }).catch(() => {})
    }
  } catch { /* best effort */ }
}

export async function startChrome() {
  await sweepOldProfiles()
  const profile = await mkdtemp(join(tmpdir(), 'cdp-loadout-'))
  const debugPort = 9300 + Math.floor(Math.random() * 600)
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'])
  const exited = new Promise((resolve) => proc.once('exit', resolve))
  // Profiles were left behind twice on 2026-11-28: killing only Chrome's main process left its helper processes
  // writing into the profile after it was deleted. So: ask Chrome to quit (Browser.close on the browser connection),
  // wait for it to exit (kill only as a fallback), then delete, and check again a moment later in case a helper wrote
  // back into the folder.
  const close = async () => {
    try {
      const version = await (await fetch(`http://127.0.0.1:${debugPort}/json/version`, { signal: AbortSignal.timeout(2000) })).json()
      const browser = new WebSocket(version.webSocketDebuggerUrl)
      await new Promise((resolve, reject) => { browser.addEventListener('open', resolve); browser.addEventListener('error', reject) })
      browser.send(JSON.stringify({ id: 1, method: 'Browser.close' }))
    } catch { /* Chrome never started or already stopped */ }
    const done = await Promise.race([exited.then(() => true), sleep(4000).then(() => false)])
    if (!done) { proc.kill(); await Promise.race([exited, sleep(2000)]) }
    for (let attempt = 1; attempt <= 8; attempt++) {
      await sleep(attempt === 1 ? 300 : 600)
      try { await rm(profile, { recursive: true, force: true }) } catch { continue }
      await sleep(700)
      if (!existsSync(profile)) return
    }
    console.log(`Could not delete the Chrome profile ${profile}; delete it by hand.`)
  }
  try {
    let targets
    for (let i = 0; i < 60 && !targets; i++) {
      try { targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json() } catch { await sleep(200) }
    }
    if (!targets) throw new Error('Chrome did not start')
    const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject) })
    let id = 0
    const pending = new Map()
    const listeners = []
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data)
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
      if (m.method) for (const fn of listeners) fn(m)
    })
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
    // Runs an expression in the page and returns its value (promises are awaited). Throws if the page threw.
    const evaluate = async (expression) => {
      const m = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text)
      return m.result?.result?.value
    }
    return { send, evaluate, onEvent: (fn) => listeners.push(fn), close: async () => { ws.close(); await close() } }
  } catch (err) {
    await close()
    throw err
  }
}
