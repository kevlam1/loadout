# CLAUDE.md: Loadout (TCSS 490 extra artifact)

Read this file first. My shared preferences are in `../CLAUDE.md` (the `TCSS 490` folder, loaded for every artifact, not in git). Keep this file under 200 lines and move anything long into `docs/`.

**Requirements are not final.** The product, security, stack and data sections below were drafted by another Claude session and given to me on 2026-11-27; I kept what fits. Treat the stack, data model and build order as proposals until we build them. When something is replaced, update this file in the same session and log it.

## What this project is
- **Loadout**: a profile site that works like a card or resume for your gaming personality. Not a win/loss tracker: it shows who a person is through the games they play, their mains, and who they play. Users sign up, link their in-game accounts per game, pick their mains, and other users look them up by Loadout username (never by in-game name).
- An **extra** artifact for TCSS 490, outside the five required ones. Artifact 5 (`../Overloaded/`) comes first: show and tell Mon Dec 7, due Sun Dec 13.
- Repo: `https://github.com/kevlam1/loadout` (public). **Live site: `https://loadoutgg.vercel.app`**, built by Vercel from `main` on every push. Build log page: `/logs/`. Once the Portfolio links to either URL, never move or rename it.
- Owner: Kevin Lam. Windows, IntelliJ IDEA Ultimate.

## Status (2026-11-27)
- The site is one static page, `index.html` at the repo root: the visual prototype, all data hard-coded (users Bob and Mika, the game catalog), a mock login. It was at `index/index.html` (so `/` was a 404) until 2026-11-27.
- `index.html` is the visual reference. When the Next.js port starts, move it to `prototype/loadout.html` and keep it. Match its look and behavior, then replace the hard-coded data with the real thing.
- Nothing from "Build order" is started. **Current phase: card-by-link** (build your card in the browser, share it by link; no accounts yet), worked through from `docs/todo.md`. Accounts and the Next.js port come after it.

## Product rules
- Public identity is the Loadout username. Search only matches Loadout usernames.
- A profile lists the games a user linked. Each game shows: in-game name, headline rank/stats, optional "most played", and the user's hand-picked mains.
- Mains are always user-chosen and carry a role label (Main / Secondary / Pocket, or "Favorite" where that fits).
- **No Riot API (decided 2026-11-28).** Every game is manual entry: the user types their rank and stats. Rosters, names and icons come from community data (below) so mains are picked from a real list. The "live stats" parts of this file (adapters, `stats_cache`, verification by OAuth) are on hold, not deleted.
- Launch games: League of Legends and Valorant. Everything else in the catalog is "coming soon" until its manual form exists.

## Community data (checked 2026-11-28)
- **League: CommunityDragon.** Champion list `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json` (fields `id`, `name`, `description`, `alias`, `contentId`, `squarePortraitPath`, `roles`; 262 entries on 2026-11-28, the first is a placeholder `id: -1, name: "None"`, and which entries are real playable champions is **not yet checked**). Icons: `.../v1/champion-icons/{id}.png` (200, `image/png`, `Access-Control-Allow-Origin: *`, `max-age=3600`). Its docs say "Files are sometimes reorganized by Riot", and no hotlinking or rate-limit rules were found, so copy the list into the repo with a script rather than fetching it on every page view.
- **Valorant: valorant-api.com** (unofficial, no key). `https://valorant-api.com/v1/agents?isPlayableCharacter=true`: `{status: 200, data: [...]}`, 30 agents on 2026-11-28, fields used: `uuid`, `displayName`, `displayIcon`, `role.displayName`. No usage rules found on its homepage.
- **Riot's "Legal Jibber Jabber"** (riotgames.com/en/legal, last updated August 2018): free and noncommercial only (no ads beyond passive, no paywall, no donations), no Riot logos, no Riot names in the domain, and this disclaimer on the site: "Loadout was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project." Its section 3 bars Riot IP "in games and apps" with "icons" as an example and does not address websites.
- **Icons (Kevin, 2026-11-28): use free icons and images from online sources** (open-source repos, community APIs, official free CDNs) for every game; legality is not to hold work back, since this is a class project, never for profit. Claude's view, recorded once: being for a class does not by itself make reuse allowed on a public site, so every source is credited in `assets/credits.md` and on the site, which also makes a set easy to swap out if anyone objects. Prefer copying small sets into `assets/` over hotlinking.
- Known free sets: `assets/icons/ffxiv/` (45 job, class and role PNGs, 76x76, added by Kevin, source not recorded); `OthelloRhin/MHW_Icons_SVG` (MIT, 168 weapon SVGs plus hunter icons); `CrimsonNynja/monster-hunter-DB` (MIT, monsters with icons across the series). More candidates per game are in `docs/todo.md`.

## Riot API: what was checked before it was dropped (Riot's developer docs, read 2026-11-27)
Pages read: `developer.riotgames.com/docs/portal`, `/docs/valorant`, `/policies/general` (last updated May 29, 2025).
- I have a **development key**. It "deactivate[s] every 24 hours" and is for "products that are not meant for public consumption". Quote: "You may not maintain a public product with a development API key." Fine for building locally; **not allowed on the public site**.
- **Personal key**: "just the developer or a small private community", 20 requests/1 s and 100/2 min per region, also "may not run your application for public consumption" (open alpha/beta counts). The Valorant page says "Personal Key Applications are currently not supported."
- **Production key**: for public products, "typically requires a working prototype", 500/10 s and 30,000/10 min per region, one key per product.
- **Valorant**: "All apps must include functionality requiring a player to opt-in to sharing their data... through RSO integration", and RSO "is only available to developers with Production Level API Keys". So live Valorant data on the public site needs a production key plus Riot Sign On. Personal-use-only apps are listed as an unapproved use case. No alternatives to ranked ladders (no MMR/ELO calculators), no scouting, no showing players who hide themselves.
- **Not checked yet:** account-v1 Riot ID lookup (`gameName#tagLine`) rules per key type, the League (LoL) policy page, and what each VAL endpoint needs. Read `developer.riotgames.com/apis` before building an adapter.
- Consequence: until a production key is approved, League and Valorant are **manual entry** on the live site, and adapters run only locally with the dev key. The key lives only in `.env` / Vercel env vars, never in the repo or the browser.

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
- Light: bg `#f3f0ea`, card `#fffdf9`, ink `#1f1d1a`, muted `#7a746a`, line `#e6e0d4`, accent `#2f6f5e`, warm `#c0653b`. Dark: bg `#151412`, card `#201e1b`, ink `#f1ede4`, accent `#6fbba5`.
- Headings: system serif (Iowan Old Style, Palatino, Georgia). Body: Inter or system sans.
- Light and dark via `prefers-color-scheme` plus a manual toggle.

## Data model (proposed)
```
users        id, username (unique, case-insensitive), display_name, bio, tags[], created_at
accounts     user_id, provider, provider_user_id          -- auth
user_games   id, user_id, game_id, ign, region, verified bool, source ('api'|'manual'), manual_stats jsonb
user_mains   user_game_id, character_id, role, sort_order
stats_cache  user_game_id, payload jsonb, fetched_at, expires_at
```
The game catalog lives in code, not the database: `GameDef { id, name, category, source: 'api'|'manual', roles, characters?, manualFields?, adapter? }`, `StatsAdapter { resolve(ign, region?) -> { externalId }, fetchStats(externalId) -> GameStats }`, `GameStats { headline, stats: {label, value, sub?}[], mostPlayed?: {name, label, pct}[] }`. The prototype's `USERS` object already has this shape (`ign`, `src`, `head`, `stats`, `top`, `mains`); keep UI props aligned with `GameStats`. The prototype's `src` flags are guesses until an adapter works.

## Build order (proposed; each step works and is deployed before the next)
1. Port the prototype to Next.js: landing, search, profile at `/u/[username]`, game catalog with chips and search.
2. Auth and onboarding: pick a username, edit bio and tags.
3. "Link a game" with a manual form driven by `manualFields`, plus the mains picker (reorderable, with roles).
4. Rosters for the fighting and Smash games, so mains come from a list.
5. ~~League and Valorant adapters~~ dropped 2026-11-28 (no Riot API); champion and agent rosters from community data instead.
6. Account verification. 7. Remaining API games, one adapter per PR.

Definition of done for v1: sign up, pick a username, add League and Valorant with ranks typed in, pick mains from the real rosters; another user searches that username and sees the full profile; looks like the prototype in light and dark, on phone and desktop.

## API adapters
All calls server-side; never ship keys to the client. Cache every response in `stats_cache` (15-60 min), back off on rate limits (Riot sends 429 with `Retry-After`), show the last cached data with a "last updated" time if the API fails. Verify current terms, access and rate limits before building each: Riot (above), Chess.com and Lichess, OpenDota, Steam Web API (TF2, CS2), Bungie (Destiny 2), Blizzard (StarCraft II), Clash Royale and Brawl Stars portals, Enka.Network (Genshin, HSR, ZZZ). Fighting games and Smash: manual, maybe start.gg or Parry.gg later.

## Auth (username + password only; details unverified until built)
- Supabase Auth identifies password users by email, so sign up with `email = <username lowercased>@<placeholder domain>`. Check which domain Supabase accepts before relying on it. Turn off "Confirm email". Log in builds the same email from the typed username.
- A `profiles` row (id = auth user id, `username` unique on `lower(username)`) made on signup, ideally by a database trigger. The placeholder email never shows in the UI or public queries. Usernames can't change in v1.
- Usernames: 3-20 characters, letters, numbers, `_` and `-`, a reserved-names list. Passwords: at least 8-10 characters, no composition rules; leaked-password checks if the plan has them.
- No email means no reset: at signup, 8-10 one-time recovery codes, shown once, stored hashed, redeemed through a server route (service role). Build before public launch. CAPTCHA (hCaptcha or Turnstile) and rate limits on signup and login.
- Optional email for recovery only, via Supabase's sender (custom SMTP before launch). If a real email becomes the auth email, username login needs a server route that never returns the email.
- Never leak emails: only in `auth.users`, never copied to public tables; public pages read a `public_profiles` view of safe columns; never `select *` on a table with private fields; no account enumeration; never in logs, analytics or URLs.

## Verification, safety and privacy
- API games offer a "verified" badge: OAuth where possible (Riot Sign On needs a production key), else a short code the user puts in a profile field. Unverified entries show, labeled "unverified".
- Public by default, with a per-game visibility toggle and a hide-from-search option. Block impersonation of well-known usernames. Store only ign, region and cached stats. Account and data deletion.
- Footer: not affiliated with any game publisher. Follow each publisher's branding and API terms; no official character art without checking its license.

## Files
- `index.html`: the prototype and the live site (a module script). `src/catalog.mjs`: the 70 games (id, name, short label, color, category, status), imported by `index.html`. `src/slots.mjs`: slot definitions, `checkSlotDef`, `checkValue` (hostile input in, clean copy out), `encodeValue`/`decodeValue` (short arrays for links; decode never throws) and `describeValue` (one line of text); the header comment lists every type and its value shape. `src/card.mjs`: the card (name, bio, tags, platforms, years, games with slot values), `checkCard`, `encodeCard`/`decodeCard` (versioned compact JSON, base64url, after `#card=`; a bad card fails, a bad game or slot is dropped with a warning; links over 12,000 characters are refused), `cardFromHash`. Both take an `env` with `game(id)`, `has(source, id)` and `name(source, id)`. `src/games/<id>.mjs`: a ready game's slots, with the facts behind its ranks in the header comment; `src/games/index.mjs` lists them (`gameDef`, `readyGames`, `sourcesFor`). `scripts/lib/env.mjs`: builds that env in Node from the data files. `src/samples.mjs`: the sample cards (Bob, Mika; made-up, ready games only) that search finds. `src/ui/`: browser code: `dom.mjs` (`h()` builds elements, strings are always text; never `innerHTML` with card data), `data.mjs` (`envFor(gameIds)` fetches only those games' lists), `slot-view.mjs` (draws each slot type; mono icons as a CSS mask), `card-view.mjs` (`renderCard`), `share.mjs` (`shareBlock`: copy with the Clipboard API, then the old copy command, then the link in a selected box; "Share…" where the browser has a share sheet; the link's length, with a note over 2,000 characters), `credits.mjs` (`#credits`, built from `assets/credits.md` at load), `theme.mjs` (the nav's light/dark button; saved as `loadout.theme`, applied before paint by a small inline script in `<head>`), `editor.mjs` (`renderEditor`: the form, pickers and live preview; the draft is saved under `loadout.draft.v1` in localStorage, in try/catch). `index.html` routes on the hash: `#edit` shows the editor (home hidden, `body.editing`), `#card=` shows a card under the home page, and search opens a sample's link. Icon flags: `mono: true` on an option or `iconStyle: 'mono'` on a data file means the page draws the icon as a mask in the text color (white or pale art). `README.md`: what it is, credits. `docs/todo.md`: the feature backlog for working alone. `assets/icons/<game>/`: icons copied in; `assets/credits.md`: where every icon set came from.
- `log.md`: my build log (see "The log protocol"). `logs/index.html`: the `/logs/` page, **generated, never hand-edited**.
- `scripts/make-logs-page.mjs`, `scripts/log-summaries.mjs`, `scripts/logs-template.html`: copied from `../midi-companion/` (only the output path, title, intro and links changed). `fonts/`: Plus Jakarta Sans for the logs page (SIL OFL 1.1, `fonts/ofl.txt`).
- `.idea/` and `loadout.iml` are IntelliJ's and gitignored.

## Run and check
- No build step. The page uses ES modules, so it must be served, not opened from disk (`file://` blocks module imports): `python -m http.server 8000` in the repo, then `http://localhost:8000/`.
- `node scripts/check-pages.mjs <out-dir> / /logs/` loads each page in headless Chrome at 1280 and 390 px, light and dark, saves screenshots to `<out-dir>`, prints errors and sideways scrolling, and exits 1 on any problem. `--js="..."` runs an expression before each screenshot and prints what it returns (use it to click through a feature). Put `<out-dir>` in the scratchpad or Temp, never in the repo.
- `node scripts/fetch-data.mjs [game]` copies a game's data into `data/<game>/*.json` and its icons into `assets/icons/<game>/` (96 px WebP, shrunk by headless Chrome in `scripts/lib/icons.mjs`; `scripts/lib/chrome.mjs` starts Chrome for both this and the page checker). Run by hand; the site never calls the sources. Then update the pinned counts in `scripts/test-data.mjs` and `assets/credits.md`.
- `node scripts/test-data.mjs` checks every data file (source, date, pinned count, unique ids and names, every icon exists and is under 16 KB, under 3 MB per game) and spot-checks tricky names.
- Saved browser scenarios (they throw on a failed expectation, which makes the page FAIL): `node scripts/check-pages.mjs <out-dir> / --js-file=scripts/checks/editor.js` (the editor end to end, from a clean draft), `--js-file=scripts/checks/card.js` (samples, a tile switch, sharing, hostile and broken links), `--js-file=scripts/checks/credits.js` (footer disclaimer, credits view) and `--js-file=scripts/checks/theme.js` (light/dark button; it clears the saved theme when done). Run all four after any UI change.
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
- Work carefully and slowly. The to-do list is meant to outlast a night; keep it full (Part F of `docs/todo.md`).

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
