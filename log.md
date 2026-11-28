# Build log: Loadout (TCSS 490 extra artifact)

**AI:** Claude Code | **Editor:** IntelliJ IDEA Ultimate | **Host:** Vercel (`loadoutgg.vercel.app`)
**Stack:** plain HTML, CSS and JavaScript for now (one prototype page). Next.js and Supabase are proposed, not started.

---

## What I set out to build

A profile site that works like a resume for your gaming personality. It is mostly a personal "card" site, much less a win/loss tracker, and more about what a person is based on their games and who they play. People sign up, link their in-game accounts per game, pick their mains, and others look them up by their Loadout username, never their in-game name. This is an extra artifact, outside the five the class requires.

**Planned features** (checked off as they land, with the log entry; dropped items stay on the list, marked dropped)
- [x] A visual prototype page with search, profiles for two sample users and the game catalog (before this log, in the first commits)
- [ ] Port the prototype to Next.js: landing, search, profile at `/u/[username]`, game catalog with chips and search
- [ ] Sign up and log in with a username and password (Supabase Auth), pick a username, edit bio and tags
- [ ] Recovery codes, CAPTCHA and rate limits before real people sign up
- [ ] Link a game with a manual form, and a mains picker with roles (Main, Secondary, Pocket, Favorite)
- [ ] Character rosters for the fighting and Smash games
- [ ] League of Legends and Valorant stats from the Riot API, cached on the server
- [ ] A "verified" badge for linked accounts
- [ ] More API-backed games, one at a time
- [ ] Light and dark mode with a manual toggle, on phone and desktop

---

## 1. Setting up the repo and the build log (2026-11-27)

**What I asked for**
- My local `loadout` folder only had IntelliJ's default Java project, so I asked Claude Code to replace it with my GitHub repo `kevlam1/loadout`.
- Asked for a `CLAUDE.md`, this log, and a `/logs/` page like MIDI Companion's, with Claude adding log entries as we go.
- Gave Claude a plan another Claude session wrote for this project (product rules, security rules, stack, data model, build order, auth) and asked it to keep what fits in `CLAUDE.md`. Claude also read Overloaded's `CLAUDE.md` for its layout and log protocol.

**What changed**
- Removed the IntelliJ Hello World template (`src/Main.java` and its `.gitignore`) and put my repo in its place, with its history. Kept `.idea/` and `loadout.iml` so IntelliJ still opens the folder, and gitignored them.
- My live site gave a 404 at `loadoutgg.vercel.app/` because the page was at `index/index.html`, so it only loaded at `/index/`. Moved it to `index.html` at the root.
- Added `CLAUDE.md` with the plan, the security rules, and what Riot's docs actually say about API keys.
- Copied `make-logs-page.mjs` and `logs-template.html` from MIDI Companion into `scripts/`, plus its font files, and changed only the output path (`logs/index.html`, since this site has no build step), the title, the intro and the links. Wrote `scripts/log-summaries.mjs` for this log.

**What I checked**
- Claude read Riot's developer portal, Valorant and general policy pages. My development key expires every 24 hours, and Riot says "You may not maintain a public product with a development API key." Valorant data needs players to opt in through Riot Sign On, which needs a production key. So on the live site, League and Valorant start as manual entry, and the dev key is only for building locally.

**Decisions**
- Moved the page to the root so the main URL works. `/index/` stops working, which is fine because nothing linked to it.
- Claude logs as we go, through a rule in `CLAUDE.md`, the same as MIDI Companion. I chose that over a git hook.
- The stack in the plan (Next.js, Supabase, Tailwind, Zod, Vitest, Playwright) is a proposal. Each package still needs its license checked and my OK.

---

## Where AI misread me, or I had to correct course

- Nothing yet.

---

## Decisions and abandoned ideas

- Kept the prototype as the visual reference. When the Next.js port starts it moves to `prototype/loadout.html`.
- Didn't add a git hook for the logs page. The page is rebuilt by hand with `node scripts/make-logs-page.mjs` before each commit.
