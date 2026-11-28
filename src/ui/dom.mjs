// A tiny helper for building page elements safely. Strings always become text, never HTML, so card text from a link
// (names, bios, hot takes) can't inject markup. Never use innerHTML with card data.
//   h('div', { class: 'stat', title: 'x', on: { click: fn } }, 'text', h('b', null, 'bold'), [more, children], null)
// props: class, any attribute (id, title, src, alt, aria-*, data-*, type, loading...), style (an object of CSS
// properties set with style.setProperty, for values made by our code), on (event listeners).
export function h(tag, props, ...children) {
  const el = document.createElement(tag)
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue
      if (key === 'class') el.className = value
      else if (key === 'style') for (const [p, v] of Object.entries(value)) el.style.setProperty(p, v)
      else if (key === 'on') for (const [ev, fn] of Object.entries(value)) el.addEventListener(ev, fn)
      else el.setAttribute(key, value === true ? '' : String(value))
    }
  }
  append(el, children)
  return el
}

function append(el, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue
    if (Array.isArray(child)) append(el, child)
    else if (child instanceof Node) el.append(child)
    else el.append(document.createTextNode(String(child)))
  }
}

// Replaces everything inside an element.
export function replace(el, ...children) {
  el.replaceChildren()
  append(el, children)
}

// The first character of a name for an avatar, counting an emoji or accented letter as one character.
export const initial = (name) => (Array.from(String(name).trim())[0] || '?').toUpperCase()
