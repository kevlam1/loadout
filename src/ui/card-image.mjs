// "Save as image" (entry 90): draws a summary of a card on a canvas, 1200 x 630 (the usual size for a shared picture),
// and downloads it as a PNG. No packages. Icons are the site's own copies (same origin), so the canvas stays exportable.
// The picture always uses the light palette with the card's own accent, so it looks the same wherever it's posted.
import { h, initial } from './dom.mjs'
import { headlineOf } from './slot-view.mjs'

const W = 1200
const H = 630
const INK = '#1f1d1a'
const MUTE = '#7a746a'
const CARD = '#fffdf9'
const BG = '#f3f0ea'
const CHIP = '#f3f0ea'
// The light-mode accents from index.html ([data-accent] rules); green is the site's own.
const ACCENT = { green: ['#2f6f5e', '#e1eee9'], blue: ['#2f5f8f', '#e1e9f2'], plum: ['#6a4a7a', '#ece3f0'], rust: ['#a5532f', '#f5e6dd'], gold: ['#82631c', '#f2ead6'], rose: ['#9a3f55', '#f4e1e6'] }
const SERIF = '"Iowan Old Style", Palatino, Georgia, serif'
const SANS = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif'

function roundRect(x, X, Y, w, hgt, r) {
  x.beginPath()
  x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hgt, r); x.arcTo(X + w, Y + hgt, X, Y + hgt, r)
  x.arcTo(X, Y + hgt, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath()
}
// Cuts text to fit a width, with an ellipsis.
function fit(x, text, max) {
  if (x.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && x.measureText(t + '…').width > max) t = t.slice(0, -1)
  return t.trimEnd() + '…'
}
// The first two lines of a paragraph that fit a width.
function twoLines(x, text, max) {
  const words = text.split(/\s+/)
  const lines = ['']
  for (const w of words) {
    const tryLine = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w
    if (x.measureText(tryLine).width <= max) lines[lines.length - 1] = tryLine
    else if (lines.length < 2) lines.push(w)
    else { lines[1] = fit(x, `${lines[1]} ${w}`, max); break }
  }
  return lines.filter(Boolean)
}
const loadImage = (src) => new Promise((resolve) => {
  if (!src) return resolve(null)
  const img = new Image()
  img.onload = () => resolve(img)
  img.onerror = () => resolve(null) // a missing icon just leaves its spot blank
  img.src = src
})

export async function drawCardImage(card, env) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const x = canvas.getContext('2d')
  const [acc, accSoft] = ACCENT[card.accent] ?? ACCENT.green
  await document.fonts?.ready

  x.fillStyle = BG; x.fillRect(0, 0, W, H)
  x.fillStyle = CARD; roundRect(x, 32, 32, W - 64, H - 64, 28); x.fill()

  // Who: avatar, name, bio.
  x.fillStyle = accSoft; roundRect(x, 72, 72, 96, 96, 22); x.fill()
  x.fillStyle = acc; x.font = `600 52px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillText(initial(card.name), 120, 123)
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'
  x.fillStyle = INK; x.font = `700 46px ${SERIF}`
  x.fillText(fit(x, card.name, 860), 196, 116)
  if (card.bio) {
    x.fillStyle = MUTE; x.font = `24px ${SANS}`
    twoLines(x, card.bio, 900).forEach((l, i) => x.fillText(l, 196, 154 + i * 32))
  }

  // Games: up to six, two columns, each with the main's icon, the game, and its headline.
  const games = card.games.map((g) => ({ g, def: env.game(g.id) })).filter((v) => v.def).slice(0, 6)
  const icons = await Promise.all(games.map(({ g, def }) => {
    const el = headlineOf(def, g, env).main?.icon
    return loadImage(el && el.tagName === 'IMG' && !el.classList.contains('mono') ? el.src : null)
  }))
  games.forEach(({ g, def }, i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const X = 72 + col * 536
    const Y = 236 + row * 104
    x.fillStyle = CHIP; roundRect(x, X, Y, 520, 88, 18); x.fill()
    if (icons[i]) {
      x.save(); roundRect(x, X + 14, Y + 14, 60, 60, 12); x.clip(); x.drawImage(icons[i], X + 14, Y + 14, 60, 60); x.restore()
    } else {
      x.fillStyle = def.color || acc; roundRect(x, X + 14, Y + 14, 60, 60, 12); x.fill()
      x.fillStyle = '#fff'; x.font = `700 18px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'
      x.fillText(fit(x, def.short, 54), X + 44, Y + 44)
      x.textAlign = 'left'; x.textBaseline = 'alphabetic'
    }
    const head = headlineOf(def, g, env)
    x.fillStyle = INK; x.font = `700 24px ${SANS}`
    x.fillText(fit(x, def.name, 410), X + 92, Y + 40)
    x.fillStyle = MUTE; x.font = `20px ${SANS}`
    // With no rank, the headline line is the picks themselves ("Furina · Xiangling"), so the main isn't repeated.
    const sub = !head.main ? head.line : head.line && head.line.startsWith(head.main.name) ? head.line : [head.main.name, head.line].filter(Boolean).join(' · ')
    x.fillText(fit(x, sub || '', 410), X + 92, Y + 70)
  })
  // Bottom left: the card's tags as chips, or how many more games there are.
  let tx = 72
  x.font = `600 20px ${SANS}`
  for (const tag of card.tags ?? []) {
    const label = fit(x, tag, 240)
    const wd = x.measureText(label).width + 32
    if (tx + wd > 860) break
    x.fillStyle = accSoft; roundRect(x, tx, 530, wd, 40, 12); x.fill()
    x.fillStyle = acc; x.fillText(label, tx + 16, 557)
    tx += wd + 10
  }
  if (card.games.length > 6) {
    x.fillStyle = MUTE; x.font = `20px ${SANS}`
    x.fillText(`and ${card.games.length - 6} more on the card`, 72, card.tags?.length ? 510 : 562)
  }

  // Footer: where the card lives.
  x.fillStyle = acc; x.font = `700 26px ${SERIF}`; x.textAlign = 'right'
  x.fillText('Loadout', W - 72, 566)
  x.fillStyle = MUTE; x.font = `18px ${SANS}`
  x.fillText('loadoutgg.vercel.app', W - 72, 540)
  x.textAlign = 'left'
  return canvas
}

// Puts the image button with the share buttons, above the link-length note (entry 90's design review).
export function withImageButton(shareEl, imageEl) {
  shareEl.insertBefore(imageEl, shareEl.querySelector('.share-info'))
  return shareEl
}

// A button that draws the card and downloads it. getCard() returns { card, env }, or null when there's nothing to save.
export function saveImageButton(getCard, { whyNot = 'Add your name first.' } = {}) {
  const status = h('p', { class: 'share-status', 'aria-live': 'polite' })
  const btn = h('button', { type: 'button', class: 'btn ghost' }, 'Save as image')
  btn.addEventListener('click', async () => {
    const got = getCard()
    if (!got) { status.textContent = whyNot; return }
    btn.disabled = true
    btn.textContent = 'Drawing…'
    try {
      const canvas = await drawCardImage(got.card, got.env)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('no image')
      const url = URL.createObjectURL(blob)
      const name = (got.card.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my') + '-loadout.png'
      const a = h('a', { href: url, download: name })
      document.body.append(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      status.textContent = 'Saved. Check your downloads.'
    } catch {
      status.textContent = 'Could not draw the image in this browser.'
    } finally {
      btn.disabled = false
      btn.textContent = 'Save as image'
    }
  })
  return h('div', { class: 'save-image' }, btn, status)
}
