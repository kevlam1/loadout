// Starts headless Chrome with its own temporary profile and talks to it over the DevTools protocol (Node's built-in
// WebSocket and fetch, no packages). Used by scripts/check-pages.mjs and scripts/lib/icons.mjs.
// close() stops only the Chrome this started and deletes its profile folder (cdp-loadout-... in Temp).
import { mkdtemp, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function startChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'cdp-loadout-'))
  const debugPort = 9300 + Math.floor(Math.random() * 600)
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', 'about:blank'])
  const close = async () => {
    proc.kill()
    await sleep(800)
    await rm(profile, { recursive: true, force: true }).catch((e) => console.log(`Could not delete the Chrome profile ${profile}: ${e.message}`))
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
