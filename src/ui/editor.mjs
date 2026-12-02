// The card editor (#edit): a form on the left, a live preview of the real card on the right (below it on phones).
// The draft is kept in this browser (localStorage, in try/catch: the editor works without it). Half-filled values stay
// in the draft; the preview and the link use checkCard, which leaves out anything not complete or not valid.
import { h, replace } from './dom.mjs'
import { icon, isWide } from './slot-view.mjs'
import { renderCard } from './card-view.mjs'
import { shareBlock } from './share.mjs'
import { saveImageButton, withImageButton } from './card-image.mjs'
import { envFor, prefetch } from './data.mjs'
import { checkCard, encodeCard, LIMITS, PLATFORMS, WHEN, VOICE, LOOKING, INPUTS, ACCENTS, isTimeZone, tzLabel } from '../card.mjs'
import { textLength, DEFAULT_DIVISIONS } from '../slots.mjs'
import { readyGames, gameDef, READY_IDS } from '../games/index.mjs'
import { matches } from './catalog-view.mjs'

const STORE_KEY = 'loadout.draft.v1'
const FIRST_PART = 48 // picker icons drawn at once; the rest follow in idle time
const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 200 }) : setTimeout(fn, 50))
const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

// ---------- the draft in this browser ----------
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      return {
        name: typeof d.name === 'string' ? d.name : '',
        bio: typeof d.bio === 'string' ? d.bio : '',
        tags: Array.isArray(d.tags) ? d.tags.filter((t) => typeof t === 'string').slice(0, LIMITS.tags) : [],
        platforms: Array.isArray(d.platforms) ? d.platforms.filter((p) => PLATFORMS.some((x) => x.id === p)) : [],
        years: Number.isInteger(d.years) ? d.years : undefined,
        when: Array.isArray(d.when) ? d.when.filter((x) => WHEN.some((w) => w.id === x)) : [],
        tz: isTimeZone(d.tz) ? d.tz : undefined,
        voice: VOICE.some((v) => v.id === d.voice) ? d.voice : '',
        langs: Array.isArray(d.langs) ? d.langs.filter((t) => typeof t === 'string').slice(0, LIMITS.langs) : [],
        looking: Array.isArray(d.looking) ? d.looking.filter((x) => LOOKING.some((l) => l.id === x)) : [],
        inputs: Array.isArray(d.inputs) ? d.inputs.filter((x) => INPUTS.some((l) => l.id === x)) : [],
        setup: typeof d.setup === 'string' ? d.setup : '',
        accent: ACCENTS.some((a) => a.id === d.accent) ? d.accent : 'green',
        favorite: typeof d.favorite === 'string' ? d.favorite : '',
        fame: Array.from({ length: LIMITS.fame }, (_, i) => (Array.isArray(d.fame) && typeof d.fame[i] === 'string' ? d.fame[i] : '')),
        games: Array.isArray(d.games) ? d.games.filter((g) => g && READY_IDS.includes(g.id) && typeof g.values === 'object' && g.values).map((g) => ({ id: g.id, ign: typeof g.ign === 'string' ? g.ign : '', values: { ...g.values }, ...(g.off === true ? { off: true } : {}) })) : [],
      }
    }
  } catch { /* storage blocked or damaged: start fresh */ }
  return { name: '', bio: '', tags: [], platforms: [], years: undefined, when: [], tz: undefined, voice: '', langs: [], looking: [], inputs: [], setup: '', accent: 'green', favorite: '', fame: ['', '', ''], games: [] }
}
function saveDraft(draft) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(draft)) } catch { /* storage blocked: the editor still works */ }
}

// The draft as a card for checkCard: empty fields left out.
function draftToCard(d) {
  // Hidden games (off) stay in the draft only: they never reach the card or its link (entry 91).
  const card = { name: d.name, games: d.games.filter((g) => !g.off).map((g) => ({ id: g.id, ...(g.ign.trim() ? { ign: g.ign } : {}), values: g.values })) }
  if (d.bio.trim()) card.bio = d.bio
  if (d.tags.length) card.tags = d.tags
  if (d.platforms.length) card.platforms = d.platforms
  if (d.years !== undefined) card.years = d.years
  if (d.when.length) card.when = d.when
  if (d.tz !== undefined) card.tz = d.tz
  if (d.voice) card.voice = d.voice
  if (d.langs.length) card.langs = d.langs
  if (d.looking.length) card.looking = d.looking
  if (d.inputs.length) card.inputs = d.inputs
  if (d.setup.trim()) card.setup = d.setup
  if (d.accent !== 'green') card.accent = d.accent
  if (d.favorite.trim()) card.favorite = d.favorite
  const fame = d.fame.filter((m) => m.trim())
  if (fame.length) card.fame = fame
  return card
}

// ---------- small building blocks ----------
let uid = 0
const nextId = (p) => `${p}-${++uid}`

function counted(input, max) {
  const counter = h('span', { class: 'count', 'aria-live': 'polite' })
  const update = () => {
    const left = max - textLength(input.value)
    counter.textContent = left <= Math.min(20, Math.ceil(max * 0.25)) ? `${left} left` : ''
    counter.classList.toggle('over', left < 0)
  }
  input.addEventListener('input', update)
  update()
  return counter
}

function field(label, control, extra) {
  const id = control.id || (control.id = nextId('f'))
  return h('div', { class: 'field' }, h('div', { class: 'field-head' }, h('label', { for: id }, label), extra), control)
}

const toggle = (label, pressed, onClick, attrs = {}) => h('button', { type: 'button', class: 'tog', 'aria-pressed': pressed ? 'true' : 'false', on: { click: onClick }, ...attrs }, label)

// ---------- the editor ----------
// addGame: a game id to add (or open, if it is already on the card) when the editor opens, from the game grid.
export async function renderEditor(container, { onView, addGame: addOnOpen } = {}) {
  const draft = loadDraft()
  let env = await envFor(draft.games.map((g) => g.id))
  let activePreview = null
  const previewBox = h('div', { class: 'ed-preview-card' })
  const viewBtn = h('button', { type: 'button', class: 'btn' }, 'View my card')
  const status = h('p', { class: 'ed-status', 'aria-live': 'polite' })
  const share = shareBlock(() => currentLink(), { primary: false })

  function currentLink() {
    const result = checkCard(draftToCard(draft), env)
    return result.ok ? `${location.origin}${location.pathname}#card=${encodeCard(result.card, env)}` : null
  }

  let pending = 0
  function changed() {
    saveDraft(draft)
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(drawPreview)
  }

  function drawPreview() {
    const result = checkCard(draftToCard({ ...draft, name: draft.name.trim() ? draft.name : 'Your name' }), env)
    if (!result.ok) { replace(previewBox, h('p', { class: 'note' }, result.problems.join(', '))); return }
    renderCard(previewBox, result.card, env, { active: activePreview, onSelect: (id) => { activePreview = id; drawPreview() } })
    const ready = !!draft.name.trim()
    viewBtn.disabled = !ready
    status.textContent = ready ? '' : 'Add your name to share your card.'
    share.refresh()
  }

  viewBtn.addEventListener('click', () => { const link = currentLink(); if (link) onView?.(link.slice(link.indexOf('#'))) })

  // ----- profile -----
  const nameInput = h('input', { type: 'text', value: draft.name, maxlength: LIMITS.name * 2, autocomplete: 'nickname', placeholder: 'What friends call you', required: true })
  nameInput.addEventListener('input', () => { draft.name = nameInput.value; changed() })
  const bioInput = h('textarea', { rows: 3, maxlength: LIMITS.bio * 2, placeholder: 'Support main on the ladder, Ken main in the arcade…' })
  bioInput.value = draft.bio
  bioInput.addEventListener('input', () => { draft.bio = bioInput.value; changed() })

  const tagList = h('div', { class: 'tag-edit' })
  const tagInput = h('input', { type: 'text', maxlength: LIMITS.tag, placeholder: 'Type a tag and press Enter' })
  function drawTags() {
    replace(tagList, draft.tags.map((t, i) => h('span', { class: 'tag-chip' }, t, h('button', { type: 'button', 'aria-label': `Remove tag ${t}`, on: { click: () => { draft.tags.splice(i, 1); drawTags(); changed() } } }, '×'))))
    tagInput.disabled = draft.tags.length >= LIMITS.tags
    tagInput.placeholder = tagInput.disabled ? `Up to ${LIMITS.tags} tags` : 'Type a tag and press Enter'
  }
  tagInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()
    const t = tagInput.value.trim().replace(/\s+/g, ' ')
    if (t && textLength(t) <= LIMITS.tag && !draft.tags.some((x) => x.toLowerCase() === t.toLowerCase()) && draft.tags.length < LIMITS.tags) { draft.tags.push(t); drawTags(); changed() }
    tagInput.value = ''
  })
  drawTags()

  const platformRow = h('div', { class: 'tog-row', role: 'group', 'aria-label': 'Platforms' })
  function drawPlatforms() {
    replace(platformRow, PLATFORMS.map((p) => toggle(p.name, draft.platforms.includes(p.id), () => {
      draft.platforms = draft.platforms.includes(p.id) ? draft.platforms.filter((x) => x !== p.id) : [...draft.platforms, p.id]
      drawPlatforms(); changed()
    })))
  }
  drawPlatforms()

  const yearsInput = h('input', { type: 'number', min: 0, max: LIMITS.years, inputmode: 'numeric', value: draft.years ?? '', placeholder: '0' })
  yearsInput.addEventListener('input', () => {
    const n = Number(yearsInput.value)
    draft.years = yearsInput.value === '' || !Number.isInteger(n) || n < 0 || n > LIMITS.years ? undefined : n
    changed()
  })

  // ----- when and how they play (entry 87): folded away, like a game's optional slots -----
  // The fold's "2 of 7" pill follows what is filled in.
  const pill = h('span', { class: 'count-pill' })
  const playFilled = () => [draft.when.length, draft.tz !== undefined, draft.voice, draft.langs.length, draft.looking.length, draft.inputs.length, draft.setup.trim()].filter(Boolean).length
  function updatePill() { const n = playFilled(); pill.textContent = n ? `${n} of 7` : '7 more' }
  const setupInput = h('input', { type: 'text', maxlength: LIMITS.setup * 2, placeholder: 'Viper V2, Wooting 60HE, HD 6XX' })
  setupInput.value = draft.setup
  setupInput.addEventListener('input', () => { draft.setup = setupInput.value; updatePill(); changed() })
  // A row of toggles over a fixed set, for "when" and "looking for" (many) and voice chat (one).
  function setRow(label, set, get, put, single = false) {
    const row = h('div', { class: 'tog-row', role: single ? 'radiogroup' : 'group', 'aria-label': label })
    const draw = () => replace(row, set.map((o) => {
      const on = single ? get() === o.id : get().includes(o.id)
      return toggle(o.name, on, () => {
        put(single ? (on ? '' : o.id) : on ? get().filter((x) => x !== o.id) : [...get(), o.id])
        draw(); updatePill(); changed()
      })
    }))
    draw()
    return h('div', { class: 'field' }, h('div', { class: 'field-head' }, h('span', { class: 'label' }, label)), row)
  }
  const tzSelect = h('select', { 'aria-label': 'Time zone' }, h('option', { value: '' }, 'Not shown'),
    Array.from({ length: (840 + 720) / 15 + 1 }, (_, i) => -720 + i * 15).filter((m) => m % 60 === 0 || [210, 270, 330, 345, 390, 525, 570, 630, -210, -150].includes(m))
      .map((m) => h('option', { value: String(m) }, tzLabel(m))))
  tzSelect.value = draft.tz === undefined ? '' : String(draft.tz)
  tzSelect.addEventListener('change', () => { draft.tz = tzSelect.value === '' ? undefined : Number(tzSelect.value); updatePill(); changed() })
  const langInput = h('input', { type: 'text', maxlength: LIMITS.lang, placeholder: 'Type a language and press Enter' })
  const langList = h('div', { class: 'tag-edit' })
  function drawLangs() {
    replace(langList, draft.langs.map((t, i) => h('span', { class: 'tag-chip' }, t, h('button', { type: 'button', 'aria-label': `Remove language ${t}`, on: { click: () => { draft.langs.splice(i, 1); drawLangs(); changed() } } }, '×'))))
    langInput.disabled = draft.langs.length >= LIMITS.langs
    updatePill()
  }
  langInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()
    const t = langInput.value.trim().replace(/\s+/g, ' ')
    if (t && textLength(t) <= LIMITS.lang && !draft.langs.some((x) => x.toLowerCase() === t.toLowerCase()) && draft.langs.length < LIMITS.langs) { draft.langs.push(t); drawLangs(); changed() }
    langInput.value = ''
  })
  drawLangs()
  updatePill()
  const playstyle = h('details', { class: 'more', open: playFilled() > 0 },
    h('summary', null, 'When and how I play', pill),
    setRow('When I play', WHEN, () => draft.when, (v) => { draft.when = v }),
    h('div', { class: 'field narrow' }, field('Time zone', tzSelect)),
    setRow('Voice chat', VOICE, () => draft.voice, (v) => { draft.voice = v }, true),
    field('Languages', langInput), langList,
    setRow('Looking for', LOOKING, () => draft.looking, (v) => { draft.looking = v }),
    setRow('I play with', INPUTS, () => draft.inputs, (v) => { draft.inputs = v }),
    field('My setup', setupInput, counted(setupInput, LIMITS.setup)))

  // Card color (entry 89): one choice; each swatch shows its own color in both themes via data-accent.
  const accentRow = h('div', { class: 'tog-row', role: 'radiogroup', 'aria-label': 'Card color' })
  function drawAccents() {
    replace(accentRow, ACCENTS.map((a) => h('button', {
      type: 'button', class: 'tog', role: 'radio', 'aria-checked': draft.accent === a.id ? 'true' : 'false',
      on: { click: () => { draft.accent = a.id; drawAccents(); changed() } },
    }, h('span', { class: 'swatch', ...(a.id === 'green' ? {} : { 'data-accent': a.id }), 'aria-hidden': 'true' }), a.name)))
  }
  drawAccents()

  // All-time favorite game (entry 94): any game, typed.
  const favInput = h('input', { type: 'text', maxlength: LIMITS.favorite * 2, value: draft.favorite, placeholder: 'Chrono Trigger, Minecraft, Halo 3...' })
  favInput.addEventListener('input', () => { draft.favorite = favInput.value; changed() })

  // Hall of fame (entry 93): three proud moments, folded away until one is filled.
  const famePill = h('span', { class: 'count-pill' })
  const fameFilled = () => draft.fame.filter((m) => m.trim()).length
  const updateFamePill = () => { const n = fameFilled(); famePill.textContent = n ? `${n} of ${LIMITS.fame}` : `${LIMITS.fame} more` }
  const fameInputs = draft.fame.map((m, i) => {
    const input = h('input', { type: 'text', maxlength: LIMITS.moment * 2, value: m, placeholder: ['Top 500 in season 9', 'First local tournament win', 'Beat Malenia without summons'][i] })
    input.addEventListener('input', () => { draft.fame[i] = input.value; updateFamePill(); changed() })
    return field(`Moment ${i + 1}`, input, counted(input, LIMITS.moment))
  })
  updateFamePill()
  const fameFold = h('details', { class: 'more', open: fameFilled() > 0 }, h('summary', null, 'Hall of fame', famePill), fameInputs)

  const profile = h('section', { class: 'ed-section' },
    h('h3', null, 'About you'),
    field('Display name', nameInput, counted(nameInput, LIMITS.name)),
    field('Bio', bioInput, counted(bioInput, LIMITS.bio)),
    field('Tags', tagInput), tagList,
    h('div', { class: 'field' }, h('div', { class: 'field-head' }, h('span', { class: 'label' }, 'Plays on')), platformRow),
    h('div', { class: 'field narrow' }, field('Years gaming', yearsInput)),
    field('All-time favorite game', favInput, counted(favInput, LIMITS.favorite)),
    h('div', { class: 'field' }, h('div', { class: 'field-head' }, h('span', { class: 'label' }, 'Card color')), accentRow),
    playstyle,
    fameFold)

  // ----- games -----
  const gamesBox = h('div', { class: 'ed-games' })
  // Undo (entry 98): removing a game takes one click and drops everything filled in for it, so for 10 seconds a bar
  // offers it back, in the same place. A newer removal replaces the offer.
  const undoBar = h('div', { class: 'undo-bar', role: 'status', hidden: true })
  let undoTimer = 0
  function offerUndo(name, undo) {
    clearTimeout(undoTimer)
    const btn = h('button', { type: 'button', class: 'link-btn' }, 'Undo')
    btn.addEventListener('click', () => { clearTimeout(undoTimer); undoBar.hidden = true; undo() })
    replace(undoBar, h('span', null, `Removed ${name}.`), btn)
    undoBar.hidden = false
    undoTimer = setTimeout(() => { undoBar.hidden = true }, 10000)
  }
  const addRow = h('div', { class: 'add-game' })
  async function addGame(id) {
    if (draft.games.some((g) => g.id === id) || draft.games.length >= LIMITS.games) return
    draft.games.push({ id, ign: '', values: {} })
    addQuery = ''; addAll = false; addSearch.value = '' // the add row goes back to its short list
    env = await envFor(draft.games.map((g) => g.id))
    drawGames(id); changed()
    // On a phone the new game lands below the screen; bring it into view so the tap visibly did something.
    const added = container.querySelector(`.ed-game[data-game="${id}"]`)
    // Its main pickers are about to be used, so build them now (the folded "More about you" ones still wait).
    added?.querySelectorAll('.lazy').forEach((l) => { if (!l.closest('details:not([open])')) l.build() })
    if (added && added.getBoundingClientRect().top > innerHeight * 0.6) added.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  // With 30+ ready games, a button for each became a wall (1,372 px on a phone), so the row shows the first few, a
  // search box (names, short labels and nicknames, as on the home grid) and "Show all" (log entry 52).
  const ADD_FIRST = 8
  let addQuery = ''
  let addAll = false
  const addSearch = h('input', { type: 'search', class: 'add-search', autocomplete: 'off', 'aria-label': 'Search games to add', 'aria-keyshortcuts': '/' })
  addSearch.addEventListener('input', () => { addQuery = addSearch.value; drawAddList() })
  // "/" jumps to this search (entry 98), unless someone is typing somewhere already. Only while the editor is open.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || !document.body.classList.contains('editing') || e.ctrlKey || e.metaKey || e.altKey) return
    const t = e.target
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return
    if (!addSearch.isConnected || addSearch.offsetParent === null) return
    e.preventDefault()
    addSearch.focus()
    addSearch.scrollIntoView({ block: 'center' })
  })
  const addList = h('div', { class: 'tog-row' })
  const addMore = h('button', { type: 'button', class: 'link-btn', on: { click: () => { addAll = true; drawAddList() } } })
  const addButton = (g) => h('button', { type: 'button', class: 'add-btn', on: { click: () => addGame(g.id), pointerenter: () => prefetch([g.id]), focus: () => prefetch([g.id]) } },
    h('span', { class: 'dot' + (g.short.length >= 4 ? ' long' : ''), style: { background: g.color } }, g.short), g.name)
  function drawAddList() {
    const available = readyGames().filter((g) => !draft.games.some((x) => x.id === g.id))
    const q = addQuery.trim()
    const found = q ? available.filter((g) => matches(g, q)) : available
    const shown = q || addAll ? found : found.slice(0, ADD_FIRST)
    replace(addList, shown.length ? shown.map(addButton) : h('p', { class: 'note' }, `No ready game matches “${q}” yet.`))
    // A search narrows things down to what is about to be clicked, so its first few results' lists start loading.
    if (q && shown.length <= 4) prefetch(shown.map((g) => g.id))
    addMore.hidden = Boolean(q) || addAll || found.length <= ADD_FIRST
    addMore.textContent = `Show all ${found.length} games`
    addSearch.placeholder = `Search ${available.length} games…`
  }
  function drawAddRow() {
    const available = readyGames().filter((g) => !draft.games.some((x) => x.id === g.id))
    // A full card says so instead of showing buttons that would do nothing (checkCard refuses a 13th game).
    if (draft.games.length >= LIMITS.games && available.length) {
      replace(addRow, h('p', { class: 'note full-note' }, `A card holds up to ${LIMITS.games} games. Remove one to add another.`))
      return
    }
    if (!available.length) { replace(addRow, h('p', { class: 'note' }, 'More games are on the way.')); return }
    replace(addRow, h('span', { class: 'label' }, draft.games.length ? 'Add another game' : 'Add a game'), available.length > ADD_FIRST ? addSearch : null, addList, addMore)
    drawAddList()
  }
  function drawGames(openId) {
    replace(gamesBox, draft.games.map((g, i) => gameEditor(g, i, g.id === openId || draft.games.length === 1)))
    drawAddRow()
  }

  function gameEditor(game, index, open) {
    const def = gameDef(game.id)
    const ign = h('input', { type: 'text', value: game.ign, maxlength: LIMITS.ign * 2, placeholder: def.ign ?? 'Your name in the game', autocomplete: 'off' })
    ign.addEventListener('input', () => { game.ign = ign.value; changed() })
    const required = def.slots.filter((s) => !s.optional)
    const optional = def.slots.filter((s) => s.optional)
    const filledOptional = optional.filter((s) => game.values[s.id] !== undefined).length
    const remove = h('button', { type: 'button', class: 'link-btn danger', on: { click: () => {
      const [gone] = draft.games.splice(index, 1); activePreview = null; drawGames(); changed()
      offerUndo(def.name, () => { draft.games.splice(Math.min(index, draft.games.length), 0, gone); drawGames(gone.id); changed() })
    } } }, `Remove ${def.name.length <= 24 ? def.name : 'this game'}`) // the full name, not the tile label ("Remove FZ" was unclear)
    // Order and hiding (entry 91). The order here is the order on the card, so the first games lead the card and its
    // "Mains across games". A hidden game stays in this draft but is left out of the card and its link.
    const move = (to) => { const [g] = draft.games.splice(index, 1); draft.games.splice(to, 0, g); activePreview = null; drawGames(game.id); changed() }
    const up = h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${def.name} up`, disabled: index === 0 ? true : null, on: { click: () => move(index - 1) } }, '↑')
    const down = h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${def.name} down`, disabled: index === draft.games.length - 1 ? true : null, on: { click: () => move(index + 1) } }, '↓')
    const hide = h('button', { type: 'button', class: 'link-btn', on: { click: () => { game.off = !game.off; drawGames(game.id); changed() } } }, game.off ? 'Show on my card' : 'Hide from my card')
    const set = (slot) => (value) => {
      if (value === undefined) delete game.values[slot.id]
      else game.values[slot.id] = value
      changed()
    }
    return h('details', { class: 'ed-game' + (game.off ? ' off' : ''), open, 'data-game': game.id },
      h('summary', null, h('span', { class: 'dot' + (def.short.length >= 4 ? ' long' : ''), style: { background: def.color } }, def.short), h('b', null, def.name),
        game.off ? h('span', { class: 'count-pill' }, 'Hidden') : null),
      h('div', { class: 'ed-game-body' },
        field('In-game name', ign, counted(ign, LIMITS.ign)),
        required.map((s) => slotEditor(s, game.values[s.id], set(s))),
        optional.length ? h('details', { class: 'more', open: filledOptional > 0 },
          h('summary', null, 'More about you', h('span', { class: 'count-pill' }, filledOptional ? `${filledOptional} of ${optional.length}` : `${optional.length} more`)),
          optional.map((s) => slotEditor(s, game.values[s.id], set(s)))) : null,
        h('div', { class: 'ed-game-foot' }, draft.games.length > 1 ? h('span', { class: 'order' }, up, down) : null, hide, remove)))
  }

  // ----- one slot -----
  function slotEditor(slot, value, set) {
    const box = h('div', { class: 'slot-ed' })
    const head = (extra) => h('div', { class: 'field-head' }, h('span', { class: 'label' }, slot.label), slot.help ? h('span', { class: 'help' }, slot.help) : null, extra)
    const clear = (redraw) => h('button', { type: 'button', class: 'link-btn', on: { click: () => { value = undefined; set(undefined); redraw() } } }, 'Clear')
    const draw = () => {
      // Picking redraws the slot, which replaces the picker. If the person was in the picker (typing in its search or
      // clicking a result), focus goes back to the new search box, so they can type the next name straight away.
      const wasPicking = !!document.activeElement?.closest?.('.picker') && box.contains(document.activeElement)
      // A picker that was already showing is rebuilt at once (not on the next frame), so it never blinks.
      const hadPicker = !!box.querySelector('.picker')
      drawSlot()
      if (hadPicker || wasPicking) box.querySelectorAll('.lazy').forEach((l) => { if (l.closest('details:not([open])') === null) l.build() })
      if (wasPicking) box.querySelector('.picker input[type=search]')?.focus()
    }
    const drawSlot = () => {
      switch (slot.type) {
        case 'choice': {
          replace(box, head(), h('div', { class: 'tog-row', role: 'radiogroup', 'aria-label': slot.label }, slot.options.map((o) => h('button', {
            type: 'button', class: 'tog' + (o.icon ? ' with-ic' : ''), role: 'radio', 'aria-checked': value === o.id ? 'true' : 'false',
            on: { click: () => { value = value === o.id ? undefined : o.id; set(value); draw() } },
          }, icon(o.icon, { mono: o.mono, cls: 'sm' }), o.name))))
          break
        }
        case 'chips': {
          const chosen = value ?? []
          replace(box, head(h('span', { class: 'help' }, `Up to ${slot.max}`)), h('div', { class: 'tog-row', role: 'group', 'aria-label': slot.label }, slot.options.map((o) => {
            const on = chosen.includes(o.id)
            return toggle(o.icon ? [icon(o.icon, { mono: o.mono, cls: 'sm' }), o.name] : o.name, on, () => {
              const next = on ? chosen.filter((x) => x !== o.id) : [...chosen, o.id]
              value = next.length ? next : undefined; set(value); draw()
            }, { disabled: !on && chosen.length >= slot.max ? true : null, class: 'tog' + (o.icon ? ' with-ic' : '') })
          })))
          break
        }
        case 'text': {
          const input = h('input', { type: 'text', value: value ?? '', maxlength: slot.max * 2, placeholder: slot.placeholder ?? '' })
          input.addEventListener('input', () => { set(input.value.trim() ? input.value : undefined) })
          input.id = nextId('t')
          replace(box, h('div', { class: 'field-head' }, h('label', { for: input.id }, slot.label), counted(input, slot.max)), input)
          break
        }
        case 'number': {
          const input = h('input', { type: 'number', min: slot.min, max: slot.max, step: slot.integer ? 1 : 'any', inputmode: slot.integer ? 'numeric' : 'decimal', value: value ?? '' })
          input.addEventListener('input', () => { const n = Number(input.value); set(input.value === '' || !Number.isFinite(n) ? undefined : n) })
          input.id = nextId('n')
          replace(box, h('div', { class: 'field-head' }, h('label', { for: input.id }, slot.label), slot.unit ? h('span', { class: 'help' }, slot.unit) : null), h('div', { class: 'narrow' }, input))
          break
        }
        case 'rank': replace(box, rankEditor(slot, value, (v) => { value = v; set(v) }, head)); break
        case 'pick': replace(box, pickEditor(slot, value, (v) => { value = v; set(v); draw() }, head, clear(draw))); break
        case 'multi-pick': replace(box, multiEditor(slot, value ?? [], (v) => { value = v.length ? v : undefined; set(value); draw() }, head)); break
      }
    }
    draw()
    return box
  }

  // Rank: tier buttons with emblems, then divisions, points and a peak.
  function rankEditor(slot, value, set, head) {
    const box = h('div')
    let v = value ? { ...value } : {}
    const divisions = slot.divisions ?? DEFAULT_DIVISIONS
    const commit = () => { set(v.tier ? { ...v } : undefined); draw() }
    // Tiers without emblems (Overwatch, Halo, Wild Rift, 2XKO) use the plain buttons a choice uses, not small
    // emblem tiles with only a name in them (entry 58).
    const plain = !slot.tiers.some((t) => t.icon)
    function tierRow(current, onPick, label) {
      return h('div', { class: plain ? 'tog-row tiers-plain' : 'tier-row', role: 'radiogroup', 'aria-label': label }, slot.tiers.map((t) => h('button', {
        type: 'button', class: plain ? 'tog' : 'tier-btn', role: 'radio', 'aria-checked': current === t.id ? 'true' : 'false', title: t.name,
        on: { click: () => onPick(current === t.id ? undefined : t.id) },
      }, plain ? null : icon(t.icon, { cls: 'tier' }), h('span', null, t.name))))
    }
    function divRow(tierId, current, onPick, label) {
      const tier = slot.tiers.find((t) => t.id === tierId)
      if (!tier?.divisions) return null
      return h('div', { class: 'tog-row', role: 'radiogroup', 'aria-label': label }, divisions.map((d, i) => h('button', { type: 'button', class: 'tog', role: 'radio', 'aria-checked': current === i ? 'true' : 'false', on: { click: () => onPick(i) } }, d)))
    }
    function draw() {
      const points = slot.points && v.tier ? h('input', { type: 'number', min: 0, max: slot.points.max, inputmode: 'numeric', value: v.points ?? '', 'aria-label': `${slot.label} ${slot.points.label}` }) : null
      points?.addEventListener('input', () => {
        const n = Number(points.value)
        if (points.value === '' || !Number.isInteger(n) || n < 0 || n > slot.points.max) delete v.points
        else v.points = n
        set(v.tier ? { ...v } : undefined)
      })
      const peakOpen = !!v.peak
      replace(box,
        head(v.tier ? h('button', { type: 'button', class: 'link-btn', on: { click: () => { v = {}; commit() } } }, 'Clear') : null),
        tierRow(v.tier, (t) => {
          if (!t) { v = {}; return commit() }
          const tier = slot.tiers.find((x) => x.id === t)
          v.tier = t
          if (tier.divisions) { if (v.division === undefined) v.division = 0 } else delete v.division
          commit()
        }, slot.label),
        v.tier ? h('div', { class: 'rank-extra' },
          divRow(v.tier, v.division, (i) => { v.division = i; commit() }, `${slot.label} division`),
          points ? h('label', { class: 'pts' }, points, h('span', null, slot.points.label)) : null) : null,
        v.tier ? h('details', { class: 'peak-ed', open: peakOpen },
          h('summary', null, v.peak ? 'Peak rank' : 'Add your peak rank'),
          tierRow(v.peak?.tier, (t) => {
            if (!t) delete v.peak
            else {
              const tier = slot.tiers.find((x) => x.id === t)
              v.peak = tier.divisions ? { tier: t, division: v.peak?.division ?? 0 } : { tier: t }
            }
            commit()
            box.querySelector('.peak-ed')?.setAttribute('open', '')
          }, `${slot.label} peak`),
          v.peak ? divRow(v.peak.tier, v.peak.division, (i) => { v.peak.division = i; commit(); box.querySelector('.peak-ed')?.setAttribute('open', '') }, `${slot.label} peak division`) : null) : null)
    }
    draw()
    return box
  }

  // A searchable icon grid over a data list. Role chips appear when the items have a role.
  function pickerGrid(slot, { isOn, isFull, onPick }) {
    const items = env.list(slot.source)
    const roleOf = (it) => it.role ?? it.category ?? it.tree ?? (it.roles ? it.roles[0] : null)
    const roles = [...new Set(items.map(roleOf).filter(Boolean))]
    let q = ''
    let role = null
    let drawn = 0
    const search = h('input', { type: 'search', placeholder: `Search ${items.length}…`, 'aria-label': `Search for ${slot.label}`, autocomplete: 'off' })
    // A list with no pictures (chess openings) gets wider cells with the full name, instead of names cut off.
    const textOnly = items.length > 0 && !items.some((it) => it.icon)
    const grid = h('div', { class: 'pk-grid' + (isWide(slot.source) ? ' wide' : '') + (textOnly ? ' text' : '') })
    const chipRow = roles.length > 1 && roles.length <= 12 ? h('div', { class: 'tog-row pk-roles' }) : null
    const mono = env.iconStyle(slot.source) === 'mono'
    const backdrop = env.iconStyle(slot.source) === 'backdrop'
    function drawChips() {
      if (!chipRow) return
      replace(chipRow, roles.map((r) => toggle(r[0].toUpperCase() + r.slice(1), role === r, () => { role = role === r ? null : r; drawChips(); drawGrid() })))
    }
    function drawGrid() {
      const f = fold(q)
      // The search also matches an item's group ("fatal fury" finds Team Fatal Fury), which matters when there are too
      // many groups for filter chips (KOF XV has 19 teams; log entry 51).
      const inGroup = (it) => [roleOf(it), ...(it.roles ?? [])].some((g) => g && fold(g).includes(f))
      const shown = items.filter((it) => (!f || fold(it.name).includes(f) || inGroup(it)) && (!role || roleOf(it) === role || it.roles?.includes(role)))
      const tile = (it) => {
        const on = isOn(it.id)
        return h('button', { type: 'button', class: 'pk', 'aria-pressed': on ? 'true' : 'false', disabled: !on && isFull() ? true : null, title: it.name, on: { click: () => onPick(it.id) } },
          icon(it.icon, { mono, backdrop, wide: isWide(slot.source) }), h('span', null, it.name))
      }
      // Big lists draw in two parts: what fits on screen now, the rest when the browser is idle (at most 200 ms later), so
      // a click or keystroke never waits for 100+ icons (log entry 21). The second part used to come on the next frame,
      // which still put it inside the click's own paint (log entry 29). drawn counts redraws so a stale part is dropped.
      const run = ++drawn
      if (!shown.length) return replace(grid, h('p', { class: 'note' }, `No match for “${q}”.`))
      replace(grid, shown.slice(0, FIRST_PART).map(tile))
      if (shown.length > FIRST_PART) later(() => { if (run === drawn) grid.append(...shown.slice(FIRST_PART).map(tile)) })
    }
    search.addEventListener('input', () => { q = search.value; drawGrid() })
    search.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return
      e.preventDefault()
      const first = grid.querySelector('.pk:not([disabled])')
      first?.click()
    })
    drawChips(); drawGrid()
    return h('div', { class: 'picker' }, search, chipRow, grid)
  }

  // A picker grid can hold 100+ icons, and a game has several (most folded away under "More about you"). Building them
  // all when a game is added took ~100 ms (log entry 21), so each one is built the first time it shows on screen.
  // el.build() builds it at once (used when focus has to go back into it after a pick).
  function lazy(build) {
    const el = h('div', { class: 'lazy' })
    let built = false
    el.build = () => { if (!built) { built = true; observer.disconnect(); replace(el, build()) } }
    const observer = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) el.build() }, { rootMargin: '200px' })
    observer.observe(el)
    return el
  }

  function pickEditor(slot, value, set, head, clearBtn) {
    const chosen = value ? h('div', { class: 'picked' }, icon(env.item(slot.source, value)?.icon, { mono: env.iconStyle(slot.source) === 'mono', backdrop: env.iconStyle(slot.source) === 'backdrop', wide: isWide(slot.source) }), h('b', null, env.name(slot.source, value)), clearBtn) : null
    const open = !value
    return h('div', null, head(), chosen,
      h('details', { class: 'pick-more', open }, h('summary', null, value ? 'Change' : 'Choose'),
        lazy(() => pickerGrid(slot, { isOn: (id) => id === value, isFull: () => false, onPick: (id) => set(id === value ? undefined : id) }))))
  }

  function multiEditor(slot, value, set, head) {
    const list = value.map((e) => ({ ...e }))
    const rows = list.length ? h('ol', { class: 'picked-list' }, list.map((e, i) => h('li', null,
      icon(env.item(slot.source, e.id)?.icon, { mono: env.iconStyle(slot.source) === 'mono', backdrop: env.iconStyle(slot.source) === 'backdrop' }),
      h('b', null, env.name(slot.source, e.id)),
      slot.roles ? h('select', { 'aria-label': `Role for ${env.name(slot.source, e.id)}`, on: { change: (ev) => { if (ev.target.value) list[i].role = ev.target.value; else delete list[i].role; set(list) } } },
        h('option', { value: '' }, 'No label'), slot.roles.map((r) => { const o = h('option', { value: r }, r); if (e.role === r) o.selected = true; return o })) : null,
      h('span', { class: 'row-btns' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${env.name(slot.source, e.id)} up`, disabled: i === 0 ? true : null, on: { click: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; set(list) } } }, '↑'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Move ${env.name(slot.source, e.id)} down`, disabled: i === list.length - 1 ? true : null, on: { click: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; set(list) } } }, '↓'),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Remove ${env.name(slot.source, e.id)}`, on: { click: () => { list.splice(i, 1); set(list) } } }, '×'))))) : null
    const full = list.length >= slot.max
    return h('div', null, head(h('span', { class: 'help' }, `${list.length} of ${slot.max}`)), rows,
      h('details', { class: 'pick-more', open: !full }, h('summary', null, full ? 'Swap someone in' : list.length ? 'Add another' : 'Choose'),
        lazy(() => pickerGrid(slot, {
          isOn: (id) => list.some((e) => e.id === id),
          isFull: () => full,
          onPick: (id) => {
            const at = list.findIndex((e) => e.id === id)
            if (at >= 0) list.splice(at, 1)
            else if (list.length < slot.max) list.push(slot.roles?.[list.length] ? { id, role: slot.roles[list.length] } : { id })
            set(list)
          },
        }))))
  }

  drawGames()
  replace(container, h('div', { class: 'ed' },
    h('div', { class: 'ed-head' }, h('h2', null, 'Make your card'), h('p', { class: 'lead' }, 'Fill in what you like. Your card updates as you go, and it stays in this browser.')),
    h('div', { class: 'ed-grid' },
      h('div', { class: 'ed-form' }, profile, h('section', { class: 'ed-section' }, h('h3', null, 'Your games'), undoBar, gamesBox, addRow)),
      h('aside', { class: 'ed-preview', 'aria-label': 'Preview' }, h('div', { class: 'ed-preview-head' }, h('span', { class: 'label' }, 'Preview'), viewBtn), status, withImageButton(share.el, saveImageButton(() => { const r = checkCard(draftToCard(draft), env); return r.ok ? { card: r.card, env } : null })), previewBox))))
  drawPreview()
  // Snappy adding: fetch, in idle time, the lists of the games the add row shows first, so "Add a game" rarely waits on
  // the network. Every other game's lists come when its button is pointed at or focused, or it shows up in a search.
  // (Prefetching all 64 games' lists cost 1,086 KB on every visit to the editor; entry 100.)
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 400))
  idle(() => prefetch(readyGames().slice(0, ADD_FIRST).map((g) => g.id)))
  if (addOnOpen && READY_IDS.includes(addOnOpen)) {
    if (draft.games.some((g) => g.id === addOnOpen)) drawGames(addOnOpen)
    else await addGame(addOnOpen)
    const opened = container.querySelector(`.ed-game[data-game="${addOnOpen}"]`)
    if (opened) { opened.open = true; opened.scrollIntoView({ block: 'start' }) }
    else addRow.scrollIntoView({ block: 'center' }) // the card was full: show why nothing was added
  }
}
