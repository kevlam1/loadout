// Shrinks icons for the site: downloads each picture in Node, then lets headless Chrome draw it onto a square canvas and
// save it as WebP. No image packages needed. Used by scripts/fetch-data.mjs.
//   await shrinkIcons([{ url, out }], { size: 96 })  ->  [{ out, bytes }]
// The picture is scaled to fit inside size x size (keeping its shape, centred, transparent around it).
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { startChrome } from './chrome.mjs'

export async function shrinkIcons(items, { size = 96, quality = 0.86 } = {}) {
  const chrome = await startChrome()
  const results = []
  try {
    for (const { url, out } of items) {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
      if (!res.ok) throw new Error(`${res.status} for ${url}`)
      const type = res.headers.get('content-type') || 'image/png'
      if (!type.startsWith('image/')) throw new Error(`${url} is ${type}, not an image`)
      const base64 = Buffer.from(await res.arrayBuffer()).toString('base64')
      const webp = await chrome.evaluate(`(async () => {
        const bytes = Uint8Array.from(atob(${JSON.stringify(base64)}), (c) => c.charCodeAt(0))
        const bitmap = await createImageBitmap(new Blob([bytes], { type: ${JSON.stringify(type)} }))
        const scale = Math.min(${size} / bitmap.width, ${size} / bitmap.height)
        const w = Math.round(bitmap.width * scale), h = Math.round(bitmap.height * scale)
        const canvas = new OffscreenCanvas(${size}, ${size})
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(bitmap, Math.round((${size} - w) / 2), Math.round((${size} - h) / 2), w, h)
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
