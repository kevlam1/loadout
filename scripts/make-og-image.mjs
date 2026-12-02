// Makes og.png (log entry 101): the 1200 x 630 picture chat apps show when someone shares a Loadout link. Drawn once,
// in headless Chrome, from a small page in the site's own style; run again only if the look changes.
// Run: node scripts/make-og-image.mjs
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { startChrome } from './lib/chrome.mjs'
import { GAMES } from '../src/catalog.mjs'

const out = fileURLToPath(new URL('../og.png', import.meta.url))
// A row of game badges in their catalog colors, like the home page's game grid.
const badges = ['lol', 'valorant', 'sf6', 'ssbu', 'genshin', 'overwatch-2', 'chess', 'minecraft']
  .map((id) => GAMES.find((g) => g.id === id)).filter(Boolean)
  .map((g) => `<span style="background:${g.color}">${g.short}</span>`).join('')
const html = `<style>
  body{margin:0;width:1200px;height:630px;background:#f3f0ea;font-family:Inter,system-ui,"Segoe UI",sans-serif;color:#1f1d1a}
  .card{position:absolute;inset:40px;background:#fffdf9;border:1px solid #e6e0d4;border-radius:32px;padding:64px 72px;box-sizing:border-box}
  .logo{font-family:"Iowan Old Style",Palatino,Georgia,serif;font-weight:700;font-size:40px}.logo b{color:#2f6f5e}
  h1{font-family:"Iowan Old Style",Palatino,Georgia,serif;font-size:84px;line-height:1.05;margin:40px 0 0;font-weight:700}
  h1 i{color:#2f6f5e}
  p{font-size:30px;color:#6b665d;margin:24px 0 0}
  .row{position:absolute;left:72px;bottom:56px;display:flex;gap:14px}
  .row span{width:64px;height:64px;border-radius:16px;color:#fff;font-weight:700;font-size:18px;display:flex;align-items:center;justify-content:center}
</style><div class="card"><div class="logo">Load<b>out</b></div><h1>Your games.<br><i>One profile.</i></h1>
<p>Your mains, your ranks, how you play. One link.</p><div class="row">${badges}</div></div>`

const chrome = await startChrome()
try {
  await chrome.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
  await chrome.evaluate(`(async () => { document.documentElement.innerHTML = ${JSON.stringify(html)}; await document.fonts.ready })()`)
  const shot = await chrome.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } })
  await writeFile(out, Buffer.from(shot.result.data, 'base64'))
  console.log(`Wrote og.png (${Math.round(Buffer.from(shot.result.data, 'base64').length / 1024)} KB)`)
} finally {
  await chrome.close()
}
