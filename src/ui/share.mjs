// Sharing a card's link. A card lives only in its link, so copying must work everywhere:
// 1. the Clipboard API, 2. the older copy command, 3. if both are blocked, the link is shown in a selected box to copy
// by hand. On phones that support it, "Share…" opens the system share sheet.
import { h, replace } from './dom.mjs'

// Some chat apps and older tools cut very long links. Not a hard limit, just a friendly heads-up.
export const LONG_LINK = 2000

// Tries to copy text. Returns 'copied' or 'blocked'.
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return 'copied' }
  } catch { /* fall through to the older way */ }
  try {
    const area = h('textarea', { readonly: true, 'aria-hidden': 'true', style: { position: 'fixed', top: '-1000px', opacity: '0' } })
    area.value = text
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    if (ok) return 'copied'
  } catch { /* blocked too */ }
  return 'blocked'
}

const lengthWords = (n) => `${n.toLocaleString('en-US')} characters`

// The share block: buttons, the link's length, and (only when copying is blocked) the link in a box.
// getLink() returns the full link, or null when the card can't be shared yet (then a reason is shown).
export function shareBlock(getLink, { primary = true, whyNot = 'Add your name to share your card.' } = {}) {
  const status = h('p', { class: 'share-status', 'aria-live': 'polite' })
  const manual = h('div', { class: 'share-manual', hidden: true })
  const copyBtn = h('button', { type: 'button', class: primary ? 'btn' : 'btn ghost', id: primary ? 'cp' : null }, 'Copy card link')
  const shareBtn = typeof navigator.share === 'function' ? h('button', { type: 'button', class: 'btn ghost' }, 'Share…') : null
  const info = h('p', { class: 'share-info' })
  let resetTimer = 0

  function showManual(link) {
    const box = h('input', { type: 'text', readonly: true, value: link, 'aria-label': 'Your card link', on: { focus: (e) => e.target.select() } })
    replace(manual, h('label', null, 'Copying is blocked here. Press Ctrl+C (or long-press and Copy) to copy your link:'), box)
    manual.hidden = false
    box.focus()
    box.select()
  }

  copyBtn.addEventListener('click', async () => {
    const link = getLink()
    if (!link) { status.textContent = whyNot; return }
    const result = await copyText(link)
    clearTimeout(resetTimer)
    if (result === 'copied') {
      manual.hidden = true
      copyBtn.textContent = 'Link copied'
      status.textContent = 'Link copied. Paste it anywhere to share your card.'
      resetTimer = setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = 'Copy card link' }, 2000)
    } else {
      status.textContent = ''
      showManual(link)
    }
  })
  shareBtn?.addEventListener('click', async () => {
    const link = getLink()
    if (!link) { status.textContent = whyNot; return }
    try { await navigator.share({ title: 'My Loadout card', url: link }) } catch { /* the person closed the share sheet */ }
  })

  // Call when the card changes (the editor) so the length and the disabled state stay right.
  function refresh() {
    const link = getLink()
    copyBtn.disabled = !link
    if (shareBtn) shareBtn.disabled = !link
    // "Save as image" sits inside this block (entry 90) and has the same rule: nothing to save until there's a card.
    const imageBtn = el.querySelector('.save-image button')
    if (imageBtn) imageBtn.disabled = !link
    if (!link) { info.textContent = ''; return }
    manual.hidden = true
    info.textContent = link.length > LONG_LINK
      ? `Your link is ${lengthWords(link.length)}, which is long. Some chat apps may cut it off, so check it opens after you paste it.`
      : `Your link is ${lengthWords(link.length)}. Everything on your card is inside it.`
    info.classList.toggle('long', link.length > LONG_LINK)
  }
  const el = h('div', { class: 'share' }, h('div', { class: 'share-btns' }, copyBtn, shareBtn), status, manual, info)
  refresh()
  return { el, refresh }
}
