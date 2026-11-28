// Shrinks icons for the site: downloads each picture in Node, then lets headless Chrome draw it onto a square canvas and
// save it as WebP. No image packages needed. Used by scripts/fetch-data.mjs.
//   await shrinkIcons([{ url, out, width?, height?, trim? }], { size: 96 })  ->  [{ out, bytes }]
// trim: true cuts away fully transparent borders first (League's rank emblems are mostly empty space).
// crop: [x, y, w, h] as fractions of the picture cuts out one part first (the symbol at the left end of a Pokémon
// type banner). trim then works inside that part.
// quality: WebP quality for this icon (0.86 by default; 1,025 Pokémon sprites need less to fit the budget).
// round: true clips the result to a circle (that type symbol, whose banner is only rounded on one side).
// cover: true fills the whole box and crops the middle instead of fitting inside it (wide art like TFT Little Legends).
// svg: true reads the file as an SVG even when the server calls it text (raw.githubusercontent.com does), shows it in an
// <img> at 512 px and takes a PNG screenshot of it first (see below). Scripts in an SVG loaded as an image never run, so
// a hostile file can't do anything here (Rainbow Six operator icons, log entry 36).
// The picture is scaled to fit inside size x size, or width x height when an item gives them (wide weapon or map art),
// keeping its shape, centred, transparent around it.
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { startChrome } from './chrome.mjs'

export async function shrinkIcons(items, { size = 96, quality: defaultQuality = 0.86 } = {}) {
  const chrome = await startChrome()
  const results = []
  try {
    for (const { url, out, width = size, height = size, trim = false, cover = false, crop = null, round = false, quality = defaultQuality, svg = false } of items) {
      // Up to three tries: one slow file once stopped a whole run (TFT, 2026-11-28).
      let res
      for (let attempt = 1; ; attempt++) {
        try {
          res = await fetch(url, { signal: AbortSignal.timeout(30000) })
          if (res.ok || res.status === 404 || attempt === 3) break
        } catch (err) {
          if (attempt === 3) throw new Error(`${url}: ${err.message} (3 tries)`)
        }
        await new Promise((r) => setTimeout(r, 1500 * attempt))
      }
      if (!res.ok) throw new Error(`${res.status} for ${url}`)
      const body = Buffer.from(await res.arrayBuffer())
      let type = svg ? 'image/svg+xml' : res.headers.get('content-type') || 'image/png'
      if (!type.startsWith('image/')) throw new Error(`${url} is ${type}, not an image`)
      let base64 = body.toString('base64')
      if (svg) {
        // Drawing an SVG <img> onto a canvas on this blank page taints the canvas (its origin is opaque), so the SVG is
        // shown at 512 px on a transparent page and screenshotted as a PNG, which then goes through the normal path.
        if (!/<svg[\s>]/.test(body.toString('utf8'))) throw new Error(`${url} is not an SVG`)
        await chrome.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
        await chrome.evaluate(`(async () => {
          document.documentElement.style.background = 'transparent'
          document.body.style.cssText = 'margin:0;background:transparent'
          const img = new Image()
          img.style.cssText = 'display:block;width:512px;height:512px;object-fit:contain'
          img.src = 'data:image/svg+xml;base64,${base64}'
          document.body.replaceChildren(img)
          await img.decode()
        })()`)
        const shot = await chrome.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 512, height: 512, scale: 1 }, captureBeyondViewport: true })
        base64 = shot.result.data
        type = 'image/png'
      }
      const webp = await chrome.evaluate(`(async () => {
        const bytes = Uint8Array.from(atob(${JSON.stringify(base64)}), (c) => c.charCodeAt(0))
        const bitmap = await createImageBitmap(new Blob([bytes], { type: ${JSON.stringify(type)} }))
        const crop = ${JSON.stringify(crop)}
        let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height
        if (crop) { sx = Math.round(crop[0] * bitmap.width); sy = Math.round(crop[1] * bitmap.height); sw = Math.round(crop[2] * bitmap.width); sh = Math.round(crop[3] * bitmap.height) }
        if (${trim}) {
          const probe = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
          probe.drawImage(bitmap, 0, 0)
          const px = probe.getImageData(0, 0, bitmap.width, bitmap.height).data
          let x0 = bitmap.width, y0 = bitmap.height, x1 = -1, y1 = -1
          for (let y = sy; y < sy + sh; y++) for (let x = sx; x < sx + sw; x++) {
            if (px[(y * bitmap.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
          }
          if (x1 >= x0) { sx = x0; sy = y0; sw = x1 - x0 + 1; sh = y1 - y0 + 1 }
        }
        const scale = (${cover} ? Math.max : Math.min)(${width} / sw, ${height} / sh)
        const w = Math.round(sw * scale), h = Math.round(sh * scale)
        const canvas = new OffscreenCanvas(${width}, ${height})
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        if (${round}) { ctx.beginPath(); ctx.arc(${width} / 2, ${height} / 2, Math.min(${width}, ${height}) / 2, 0, Math.PI * 2); ctx.clip() }
        ctx.drawImage(bitmap, sx, sy, sw, sh, Math.round((${width} - w) / 2), Math.round((${height} - h) / 2), w, h)
        const blob = await canvas.convertToBlob({ type: 'image/webp', quality: ${quality} })
        if (blob.type !== 'image/webp') throw new Error('This Chrome cannot write WebP')
        const buf = new Uint8Array(await blob.arrayBuffer())
        let s = ''
        for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
        return btoa(s)
      })()`)
      const data = Buffer.from(webp, 'base64')
      await mkdir(dirname(out), { recursive: true })
      await writeFile(out, data)
      results.push({ out, bytes: data.length })
    }
  } finally {
    await chrome.close()
  }
  return results
}
