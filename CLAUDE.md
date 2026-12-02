# CLAUDE.md: Loadout (TCSS 490 extra artifact)

Read this file first. My shared preferences are in `../CLAUDE.md` (the `TCSS 490` folder, loaded for every artifact, not in git). Keep this file under 200 lines and move anything long into `docs/`.

**Requirements are not final.** The product, security, stack and data sections below were drafted by another Claude session and given to me on 2026-11-27; I kept what fits. Treat the stack, data model and build order as proposals until we build them. When something is replaced, update this file in the same session and log it.

## What this project is
- **Loadout**: a profile site that works like a card or resume for your gaming personality. Not a win/loss tracker: it shows who a person is through the games they play, their mains, and who they play. Users sign up, link their in-game accounts per game, pick their mains, and other users look them up by Loadout username (never by in-game name).
- An **extra** artifact for TCSS 490, outside the five required ones. Artifact 5 (`../Overloaded/`) comes first: show and tell Mon Dec 7, due Sun Dec 13.
- Repo: `https://github.com/kevlam1/loadout` (public). **Live site: `https://loadoutgg.vercel.app`**, built by Vercel from `main` on every push. Build log page: `/logs/`. Once the Portfolio links to either URL, never move or rename it.
- Owner: Kevin Lam. Windows, IntelliJ IDEA Ultimate.

## Status (2026-11-28, after log entry 16)
- **Phase: card-by-link**, worked through from `docs/todo.md`. Part A (the foundation) is done: a card is built in the editor (`#edit`), saved in the browser, and shared by its link (`#card=...`); League and Valorant are ready with full slots and icons; footer, credits (`#credits`), light/dark button. Next: Part B, one game per round. Accounts and a Next.js port come later (`docs/accounts-plan.md`).
- One static site, no build step: `index.html` (layout, CSS, routing) plus ES modules in `src/`. Bob and Mika are sample cards (`src/samples.mjs`), not hard-coded markup. The prototype's look is kept; when a Next.js port starts, keep the current page as the reference.

## Product rules
- Public identity is the Loadout username. Search only matches Loadout usernames.
- A profile lists the games a user linked. Each game shows: in-game name, headline rank/stats, optional "most played", and the user's hand-picked mains.
- Mains are always user-chosen and carry a role label (Main / Secondary / Pocket, or "Favorite" where that fits).
- **No Riot API (decided 2026-11-28).** Every game is manual entry: the user types their rank and stats. Rosters, names and icons come from community data (below) so mains are picked from a real list. The "live stats" plans (adapters, `stats_cache`, verification by OAuth) are on hold in `docs/accounts-plan.md`, not deleted.
- Launch games: League of Legends and Valorant. Everything else in the catalog is "coming soon" until its manual form exists.

## Community data (checked 2026-11-28)
- **League: CommunityDragon.** Champion list `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json` (fields `id`, `name`, `description`, `alias`, `contentId`, `squarePortraitPath`, `roles`; 262 entries on 2026-11-28, the first is a placeholder `id: -1, name: "None"`, and which entries are real playable champions is **not yet checked**). Icons: `.../v1/champion-icons/{id}.png` (200, `image/png`, `Access-Control-Allow-Origin: *`, `max-age=3600`). Its docs say "Files are sometimes reorganized by Riot", and no hotlinking or rate-limit rules were found, so copy the list into the repo with a script rather than fetching it on every page view.
- **Valorant: valorant-api.com** (unofficial, no key). `https://valorant-api.com/v1/agents?isPlayableCharacter=true`: `{status: 200, data: [...]}`, 30 agents on 2026-11-28, fields used: `uuid`, `displayName`, `displayIcon`, `role.displayName`. No usage rules found on its homepage.
- **Riot's "Legal Jibber Jabber"** (riotgames.com/en/legal, last updated August 2018): free and noncommercial only (no ads beyond passive, no paywall, no donations), no Riot logos, no Riot names in the domain, and this disclaimer on the site: "Loadout was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project." Its section 3 bars Riot IP "in games and apps" with "icons" as an example and does not address websites.
- **Icons (Kevin, 2026-11-28): use free icons and images from online sources** (open-source repos, community APIs, official free CDNs) for every game; legality is not to hold work back, since this is a class project, never for profit. Claude's view, recorded once: being for a class does not by itself make reuse allowed on a public site, so every source is credited in `assets/credits.md` and on the site, which also makes a set easy to swap out if anyone objects. Prefer copying small sets into `assets/` over hotlinking.
- **Before the first download from any new source, read its `robots.txt` and terms** (log entry 29), on the exact host that serves the data, not only the project's main site (entry 35). If either disallows the path, automated access, or AI agents, do not use it, even once, and delete anything already copied. A page that asks people to contact them for bulk data goes to "Needs Kevin". **EA** (and its studios, like Respawn) reserves its content against scraping and data mining anywhere it appears, so EA games are typed in, with no copied lists or art (log entry 31). **Ubisoft**'s terms forbid "Data scraping or mining our Services", so nothing is copied from Ubisoft sites; independent community sets are fine (entry 36). **Epic**'s Fan Content Policy needs its disclaimer word for word on the site (footer and credits, tested, entry 41).
- Known free sets: `assets/icons/ffxiv/` (45 job, class and role PNGs, 76x76, added by Kevin, source not recorded); `OthelloRhin/MHW_Icons_SVG` (MIT, 168 weapon SVGs plus hunter icons); `CrimsonNynja/monster-hunter-DB` (MIT, monsters with icons across the series). More candidates per game are in `docs/todo.md`.

## Security requirements (non-negotiable)
This site stores accounts and passwords for real people. I am not a security expert and rely on you to build it safely. These rules apply to every task, even when I don't mention security. If a task would break one, stop, say so, and propose a safe alternative.

Hard rules
1. Never disable, loosen or bypass Row Level Security to "make it work". Fix the policy.
2. Never write custom password hashing, session or token code. Use Supabase Auth.
3. Never expose secrets to the browser. The service role key, SMTP credentials and API keys live only in server code and environment variables: never a `NEXT_PUBLIC_` prefix, never in Git, logs or error messages.
4. The service role key only in a few server routes (recovery codes, password reset, admin), each use commented with why.
5. Every server action and API route checks who the caller is and whether they may do this. Never trust a user id, username or role from the client.
6. Validate every input on the server with a schema (e.g. Zod): usernames, bios, tags, in-game names, regions, mains, manual stats, search queries. Length limits and allowed characters.
7. Never put emails, password hashes, recovery codes or tokens in public queries, URLs, logs, analytics or error output.
8. Treat all user text as hostile: React's default escaping, never `dangerouslySetInnerHTML` with user content, never SQL by string concatenation.
9. Treat game API data as untrusted: encode in-game names and regions in request URLs, call only hard-coded API hosts, set timeouts, validate responses before storing or rendering.
10. No dependency without checking it is well known and maintained, and asking me (license first). Fewer is better.

Defaults from day one
- Auth cookies `HttpOnly`, `Secure`, `SameSite=Lax` or stricter (Supabase SSR helpers, no tokens in `localStorage`).
- Security headers on all responses: Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame protection. (The `/logs/` page has an inline script and style, and `index.html` has inline styles and the theme script in `<head>`; a CSP must allow them by hash, or they move out.)
- Rate limits on signup, login, password reset, recovery-code use, search, and every route that calls an external API.
- Generic error messages to users; server logs without personal data. Redirects only to known internal paths.
- Uploads (avatars), if added: strict type and size limits, private-by-default bucket, never a user-controlled content type.
- `npm audit` in CI; GitHub secret scanning and Dependabot on.

Tests that must exist and pass before any feature that touches data is merged
- An anonymous client cannot read any private column or table.
- A logged-in user cannot read or modify another user's private rows (profile edits, linked games, mains, recovery codes).
- A user cannot create a profile with another user's id or a reserved username.
- Search and public profile endpoints return only the fields in `public_profiles`.
- Login, signup and reset responses are identical whether or not an account exists.
- Bio, tags and in-game names containing HTML or script tags render as plain text.

At the end of every task, review your own diff against this section. Report any rule you could not meet, every use of the service role key, and what I should check by hand. Never call the app "secure"; say what was checked and what was not.

Before public launch (real accounts): full security review of code and Supabase policies with every finding fixed; separate databases, keys and Vercel env vars for production and preview; 2FA on GitHub, Vercel and Supabase; backups and account deletion tested; a person with web security experience looks it over if possible.

## Stack (proposed, not approved: each package needs its license shown and my OK)
- Next.js (App Router) + TypeScript + React; Supabase (I have an account) for Postgres and Auth, username + password only; Tailwind with the tokens below; Zod; Vitest for adapters, Playwright for search and profile flows.
- Until then the site stays plain HTML, CSS and JavaScript, like the prototype.

## Design tokens (from the prototype)
- Calm and warm, not neon, synthwave or retrowave. No gradients on text or buttons.
- Rounded rectangles: cards 18-24px, buttons and chips 12-14px.
- Light: bg `#f3f0ea`, card `#fffdf9`, ink `#1f1d1a`, muted `#6b665d`, line `#e6e0d4`, accent `#2f6f5e`, warm `#9c5230` (muted and warm darkened for 4.5:1 contrast, entry 99). Dark: bg `#151412`, card `#201e1b`, ink `#f1ede4`, accent `#6fbba5`.
- Headings: system serif (Iowan Old Style, Palatino, Georgia). Body: Inter or system sans.
- Light and dark via `prefers-color-scheme` plus a manual toggle.

## Later phase: accounts (plans moved to docs/accounts-plan.md on 2026-11-28)
- The data model, build order, adapter rules, username-and-password auth with recovery codes, verification and privacy plans, and the Riot API notes are in `docs/accounts-plan.md`. Read it before any work on accounts, which is on the "Needs Kevin" list. The security rules above apply to everything now.

## Files
- `index.html`: the prototype and the live site (a module script). `src/catalog.mjs`: the 64 games (id, name, short label, color, category, status), imported by `index.html`. `src/slots.mjs`: slot definitions, `checkSlotDef`, `checkValue` (hostile input in, clean copy out), `encodeValue`/`decodeValue` (short arrays for links; decode never throws) and `describeValue` (one line of text); the header comment lists every type and its value shape. `src/card.mjs`: the card (name, bio, tags, platforms, years; when they play, time zone as a UTC offset, voice chat, languages and looking for, entry 87; games with slot values), `checkCard`, `encodeCard`/`decodeCard` (versioned compact JSON, base64url, after `#card=`; a bad card fails, a bad game or slot is dropped with a warning; links over 12,000 characters are refused), `cardFromHash`. Both take an `env` with `game(id)`, `has(source, id)` and `name(source, id)`. `src/compare.mjs`: `compareCards` (games two cards share and the headline picks they share) and `linkCode` (the code in a pasted link); tested by `scripts/test-compare.mjs` (entry 97). `src/games/<id>.mjs`: a ready game's slots, with the facts behind its ranks in the header comment, and `ign`, the in-game name field's hint ("Name#TAG", "Your Steam name"; default "Your name in the game"); `src/games/index.mjs` lists them (`gameDef`, `readyGames`, `sourcesFor`). `scripts/lib/env.mjs`: builds that env in Node from the data files. `src/samples.mjs`: the sample cards (Bob, Mika, Sora, Dex, Juno, Rook; made-up, ready games only, entry 92) that the home page's "Example cards" buttons open (no name search until accounts, entry 46). `src/ui/`: browser code: `dom.mjs` (`h()` builds elements, strings are always text; never `innerHTML` with card data), `data.mjs` (`envFor(gameIds)` fetches only those games' lists), `slot-view.mjs` (draws each slot type; mono icons as a CSS mask), `card-view.mjs` (`renderCard`), `card-image.mjs` ("Save as image": draws a 1200 x 630 summary on a canvas and downloads a PNG, no packages, entry 90), `share.mjs` (`shareBlock`: copy with the Clipboard API, then the old copy command, then the link in a selected box; "Share…" where the browser has a share sheet; the link's length, with a note over 2,000 characters), `catalog-view.mjs` (the home game grid: ready games first as links to `#edit/<id>`, chips with counts, search by name, short label or a nickname in `ALIASES` in `src/catalog.mjs`), `credits.mjs` (`#credits`, built from `assets/credits.md` at load), `theme.mjs` (the nav's light/dark button; saved as `loadout.theme`, applied before paint by a small inline script in `<head>`), `editor.mjs` (`renderEditor`: the form, pickers and live preview; the draft is saved under `loadout.draft.v1` in localStorage, in try/catch). `index.html` routes on the hash: `#edit` shows the editor (home hidden, `body.editing`), `#card=` shows a card under the home page, and "See an example" opens a sample's link. Icon flags: `mono: true` on an option or `iconStyle: 'mono'` on a data file means the page draws the icon as a mask in the text color (white or pale art); `iconStyle: 'backdrop'` gives dark art a light backdrop in dark mode (CS2 guns). Fighting game rosters come from a Wikipedia article's Characters section (`wikiRoster` in `scripts/fetch-data.mjs`; article pages are allowed, the API is not). Ids over 40 characters get `shortId` (cut plus a short hash) in `scripts/fetch-data.mjs`. `README.md`: what it is, credits. `docs/todo.md`: the feature backlog for working alone. `assets/icons/<game>/`: icons copied in; `assets/credits.md`: where every icon set came from.
- `log.md`: my build log (see "The log protocol"). `logs/index.html`: the `/logs/` page, **generated, never hand-edited**.
- `scripts/make-logs-page.mjs`, `scripts/log-summaries.mjs`, `scripts/logs-template.html`: copied from `../midi-companion/` (only the output path, title, intro and links changed). `fonts/`: Plus Jakarta Sans for the logs page (SIL OFL 1.1, `fonts/ofl.txt`).
- `.idea/` and `loadout.iml` are IntelliJ's and gitignored.

## Run and check
- No build step. The page uses ES modules, so it must be served, not opened from disk (`file://` blocks module imports): `python -m http.server 8000` in the repo, then `http://localhost:8000/`.
- `node scripts/check-pages.mjs <out-dir> / /logs/` loads each page in headless Chrome at 1280 and 390 px, light and dark, saves screenshots to `<out-dir>`, prints errors and sideways scrolling, and exits 1 on any problem. `--js="..."` runs an expression before each screenshot and prints what it returns (use it to click through a feature). Put `<out-dir>` in the scratchpad or Temp, never in the repo. Never pipe it (or any script that starts Chrome) into `head`: that kills it before it cleans up its Chrome profile; use `tail` or `grep`.
- `node scripts/fetch-data.mjs [game]` copies a game's data into `data/<game>/*.json` and its icons into `assets/icons/<game>/` (96 px WebP, shrunk by headless Chrome in `scripts/lib/icons.mjs`, which retries slow downloads and can `trim` empty borders, `cover`-crop wide art, `crop` a part of a picture, clip it `round`, and set `width`/`height` and `quality` per icon; `scripts/lib/chrome.mjs` starts Chrome for both this and the page checker). Run by hand; the site never calls the sources. Then update the pinned counts in `scripts/test-data.mjs` and `assets/credits.md`.
- `node scripts/test-data.mjs` checks every data file (source, date, pinned count, unique ids and names, every icon exists and is under 16 KB, under 3 MB per game) and spot-checks tricky names.
- Saved browser scenarios (they throw on a failed expectation, which makes the page FAIL): `node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/editor.js` (the editor end to end, from a clean draft), `--js-file=scripts/checks/card.js` (samples, a tile switch, sharing, hostile and broken links), `--js-file=scripts/checks/credits.js` (footer disclaimer, credits view), `--js-file=scripts/checks/theme.js` (light/dark button; it clears the saved theme when done), `--js-file=scripts/checks/catalog.js` (game grid: order, search, chips, a ready tile adds its game), `--js-file=scripts/checks/speed.js` (times 12 actions against the 100 ms budget; 600 ms for opening the editor or a card; its first, cold run sometimes spikes past 100 ms for adding a game, usually about 80 ms, so rerun once before treating a miss as real, entry 76) `--js-file=scripts/checks/big-card.js` (a card with every ready game filled in; clicks every tile) and `--js-file=scripts/checks/a11y.js` (every visible control on the home page, a card and the editor has an accessible name; focus-visible and reduced-motion styles exist; entry 99). Run all eight after any UI change. The checker fails a page that overflows the device width it set (not innerWidth, which phone emulation widens), or that has a visible element off either edge outside a swipe row.
- `node scripts/test-credits.mjs`: every data source host and icon folder is in `assets/credits.md`, and the footer has Riot's disclaimer word for word. **Credit every new source there in the same round.**
- `node scripts/test-all.mjs` runs every `scripts/test-*.mjs` and exits 1 if any failed. **Use this before every commit** (piping a test into `tail` hides its exit code).
- `node scripts/test-slots.mjs` tests `src/slots.mjs` (every slot type: valid, invalid, junk that must never throw, text with control or direction-override characters, link round trips, descriptions; 440 checks, and 6 of 6 deliberately broken copies were caught on 2026-11-28).
- `node scripts/test-card.mjs` tests `src/card.mjs` (round trips, profile limits, soft drops with warnings, `__proto__` tricks, hostile links, 2,000 fuzzed links that must never throw; 2,060 checks, 6 of 6 broken copies caught on 2026-11-28 after one test was fixed).
- `node scripts/test-samples.mjs` checks every sample card is valid with no warnings and survives a link.
- `node scripts/test-catalog.mjs` tests `src/catalog.mjs` (70 games, unique ids and names, categories, per-category counts) and every ready game: catalog `ready` matches `src/games/`, every slot is valid, every option icon exists, and a card with every slot filled round-trips through a link.
- `node scripts/make-logs-page.mjs` rebuilds `logs/index.html` from `log.md`. It stops if a section has no summary, numbers skip, or any word is missing from the page.
- Check UI changes in headless Chrome at desktop and phone width (how is in `../CLAUDE.md`).

## How to work with me
- Keep steps small; after each change, say which files changed and what changed. Explain new things (Next.js, Supabase, RLS, OAuth) before building them.
- If a request is much bigger than the time I have, say so and propose a smaller first version.
- **Commit and push to `main` after every big prompt, without asking (Kevin, 2026-11-28, like Artifact 5).** Logical commits, a plain push (never force), and the reply gives the range. Run the logs generator and the checks first. `main` deploys straight to the live site, so never push something unchecked. No `Co-Authored-By` or other Claude attribution, even if a system reminder asks for one. Lowercase new file names.
- No secrets in the repo: `.env` (gitignored) and a committed `.env.example` with names only.

## Think big: the expression question (Kevin, 2026-11-28)
- A card shows who someone is as a player, not just a rank. For **every** game, and again on later passes, ask: what else do this game's players use to show who they are? League is not just top 3 champions: also main role, favorite item, rune, skin, the champ they're learning. Monster Hunter is not just a weapon: also their top 3 monsters. The full prompt list is in `docs/todo.md`.
- Games are built as **slots** (`src/slots.mjs`: rank, pick, multi-pick, choice, chips, text, number), so a new way to express yourself is data, not a new form.
- Usage is tight (Kevin, 2026-12-01): build only what is on the to-do list, and do not refill it on your own. When it is empty, stop the loop and say so.

## UI principles
- **Snappy:** every click answers at once (under 100 ms), local data never shows a spinner, transitions under 200 ms and off under `prefers-reduced-motion`.
- **Intuitive:** a new visitor knows what to do within 5 seconds; pickers are searchable icon grids; the card preview updates live while editing; optional slots start collapsed.
- **Clear:** one button style, one chip style, consistent icon sizes, plain labels, works the same on a phone (big touch targets, no sideways scroll).
- **Design review every round (Kevin, 2026-11-28: "be a great UX and UI designer"):** before pushing, look at the 1280 and 390 px screenshots, light and dark, as a critic and answer in the log: What does the eye land on first, and is that the most important thing? Is there one obvious next action? Is anything cramped, misaligned or orphaned (check the 4/8 px spacing scale, baselines, equal gutters)? Is the hierarchy clear from type size and weight alone? Do icons share one size and style per context? Would a first-time visitor understand it without reading help text? Fix what fails before pushing. Prefer removing things over adding them.
- **Craft details:** hover, focus-visible and pressed states on everything clickable; empty, loading and error states designed, not left blank; text truncates gracefully; numbers use tabular figures; touch targets at least 44 px; color is never the only signal.

## Working alone (decided 2026-11-28)
- Kevin can start me with `/loop` to build features unattended. Each round: take the next open item in `docs/todo.md`, build it, run the tests and check it in headless Chrome (1280 and 390 px), add a log entry and summary, rebuild `/logs/`, commit, and push to `main` (Kevin chose `main`, live at once). Then mark the item done.
- Phase: **card-by-link** (see `docs/todo.md`): no accounts, no server, no packages. Stop and leave a note in `docs/todo.md` and the reply instead of building anything under "Needs Kevin".
- Log entries written while Kevin is away say so ("Claude built this on its own while I was away"), in his voice, with no claims that he tested anything. **Kevin does not review log entries (2026-11-28): never ask him to.** Nobody checks them, so they must be true as written.
- Scope for now (Kevin, 2026-11-28): site features and functionality only, nothing with databases or accounts.
- If a check fails and can't be fixed in the round, do not push; write down what broke.

## The log protocol (auto logs)
- **As we work, add to `log.md` without being asked** whenever we build, decide, check or drop something: in my first-person voice, matching the existing entries, then say what you added so I can review the diff. Never rewrite past entries without asking. List your own mistakes. Never claim a test you did not run.
- Structure (the logs script depends on it): title and tool lines, `## What I set out to build`, numbered `## N. Title (YYYY-MM-DD)` sections with bold labels (`**What I asked for**`, `**What changed**`, `**What I checked**`, `**Decisions**`), then `## Where AI misread me, or I had to correct course` and `## Decisions and abandoned ideas`. No other `##` headings.
- Every new numbered section gets a one-sentence summary in my voice in `scripts/log-summaries.mjs`, then run `node scripts/make-logs-page.mjs` and commit `logs/index.html` with the log.
- Dates come from the machine clock: run `date` before writing a dated entry. Never guess from the previous entry.
- Update the feature checklist in "What I set out to build" as items land or are dropped (name the log entry; dropped items stay, marked dropped).

## Portfolio
The Loadout card on `../Portfolio/` is added and logged from a session started in the Portfolio folder, not here. It links to the live site and `/logs/`.
