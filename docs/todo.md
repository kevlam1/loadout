# Loadout to-do (card-by-link phase)

Decided 2026-11-28: before accounts, Loadout is a card you build in your browser and share by link. No server, no accounts, no packages. Work top to bottom; one item per loop round. When an item lands, mark it `[x]` with its log entry number. Dropped items stay, marked dropped, with the reason.

## Rules for this phase
- Plain HTML, CSS and JavaScript (ES modules, no build step). Logic with no browser code goes in `src/*.mjs` so `node scripts/test-*.mjs` can test it.
- A shared link is hostile input: decode it with a strict validator (types, lengths, allowed characters, known game and character ids only) and render every string as text, never HTML.
- Roster data is copied into `data/` by a script, never fetched from the community sites on page view. Icons are loaded from the community hosts (CommunityDragon, valorant-api media) until decided otherwise.
- Keep the prototype's look (tokens in `CLAUDE.md`). Check every change in headless Chrome at 1280 and 390 px, light and dark.

## Backlog
- [ ] 1. Roster script: `scripts/fetch-rosters.mjs` writes `data/lol-champions.json` and `data/valorant-agents.json` (id, name, icon URL, roles). Work out which of CommunityDragon's 262 entries are real champions (print and check, e.g. Annie, Ahri, the newest champion; no "None", no bots). Test that the files have the expected counts and no duplicates.
- [ ] 2. The card model: `src/card.mjs` with the card shape (display name, bio, tags, games; each game: game id, in-game name, region, typed rank and stats, mains with roles), limits, `validateCard`, and `encodeCard`/`decodeCard` for the link (UTF-8 JSON to base64url in the `#` part of the URL, so the card never reaches a server log). `scripts/test-card.mjs` covers round trips, limits, junk, and HTML in every field.
- [ ] 3. Card view: open a link like `/#card=...` and see the card in the prototype's profile layout. Bob and Mika become sample cards built through the same code.
- [ ] 4. Card editor: name, bio, tags; add League or Valorant; type rank and stats (fields from the game's `manualFields`); pick mains from the roster with search, icons and a role (Main / Secondary / Pocket), reorder them. Saved in the browser (localStorage in try/catch; works without it).
- [ ] 5. Share: a "Copy link" button, and a preview of the link's length. Opening a broken or tampered link shows a friendly message, never a broken page.
- [ ] 6. Footer: Riot's "Legal Jibber Jabber" disclaimer (exact text in `CLAUDE.md`) and the not-affiliated line.
- [ ] 7. Light/dark toggle (manual, remembered), on top of `prefers-color-scheme`.
- [ ] 8. Manual forms for more games from the catalog, one at a time, with rosters where a source with clear terms exists (otherwise mains are typed in). Check each source's terms first and log it.
- [ ] 9. Polish: empty states, keyboard use, focus styles, `prefers-reduced-motion`, a card that looks good when screenshotted.

## Needs Kevin (do not start alone)
- Accounts, username search, Supabase, Next.js, any npm package, anything paid, a custom domain.
- Anything legal beyond what `CLAUDE.md` already records (e.g. if Riot's policy on icons needs a decision).
