// The credits view (#credits). It reads assets/credits.md, the one list of every icon set, data source and font, so the
// page can never drift from the file. Only the small bits of markdown that file uses are read: paragraphs and one table.
import { h, replace } from './dom.mjs'

// Splits a markdown table row into cells, and turns `code` into plain text (the page shows paths as code).
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
function inline(text) {
  return text.split(/(`[^`]+`)/).filter(Boolean).map((part) => (part.startsWith('`') ? h('code', null, part.slice(1, -1)) : part))
}

export function parseCredits(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const paragraphs = []
  const rows = []
  let header = null
  let buffer = []
  const flush = () => { if (buffer.length) paragraphs.push(buffer.join(' ')); buffer = [] }
  for (const line of lines) {
    if (line.startsWith('#')) { flush(); continue }
    if (line.trim().startsWith('|')) {
      flush()
      const c = cells(line)
      if (!header) header = c
      else if (!c.every((x) => /^-+$/.test(x))) rows.push(Object.fromEntries(header.map((name, i) => [name.toLowerCase(), c[i] ?? ''])))
      continue
    }
    if (!line.trim()) flush()
    else buffer.push(line.trim())
  }
  flush()
  return { paragraphs, rows }
}

export async function renderCredits(container) {
  let text
  try {
    const res = await fetch(new URL('../../assets/credits.md', import.meta.url))
    if (!res.ok) throw new Error(String(res.status))
    text = await res.text()
  } catch {
    replace(container, h('div', { class: 'panel' }, h('h2', null, 'Credits'), h('p', { class: 'note' }, 'The credits could not be loaded. They are also in assets/credits.md in the source on GitHub.')))
    return
  }
  const { paragraphs, rows } = parseCredits(text)
  replace(container, h('div', { class: 'credits' },
    h('h2', null, 'Credits'),
    paragraphs.map((p) => h('p', { class: 'lead' }, inline(p))),
    h('ul', { class: 'credit-list' }, rows.map((r) => h('li', { class: 'credit' },
      h('div', { class: 'credit-head' }, h('b', null, r.game), h('span', { class: 'credit-date' }, `Copied ${r.copied}`)),
      h('p', null, inline(r.what)),
      h('dl', null,
        h('dt', null, 'Source'), h('dd', null, inline(r.source)),
        h('dt', null, 'License or terms'), h('dd', null, inline(r['license or terms'])))))),
    h('p', null, h('a', { class: 'btn ghost', href: '#' }, 'Back to home'))))
}
