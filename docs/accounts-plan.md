# Accounts phase plan (moved out of CLAUDE.md on 2026-11-28)

These plans are for the later phase with real accounts (Supabase, Next.js). They were written in CLAUDE.md on 2026-11-27 and 2026-11-28 and moved here unchanged to keep CLAUDE.md under 200 lines. Nothing here is built. The security rules stay in CLAUDE.md and apply to all work.

## Riot API: what was checked before it was dropped (Riot's developer docs, read 2026-11-27)
Pages read: `developer.riotgames.com/docs/portal`, `/docs/valorant`, `/policies/general` (last updated May 29, 2025).
- I have a **development key**. It "deactivate[s] every 24 hours" and is for "products that are not meant for public consumption". Quote: "You may not maintain a public product with a development API key." Fine for building locally; **not allowed on the public site**.
- **Personal key**: "just the developer or a small private community", 20 requests/1 s and 100/2 min per region, also "may not run your application for public consumption" (open alpha/beta counts). The Valorant page says "Personal Key Applications are currently not supported."
- **Production key**: for public products, "typically requires a working prototype", 500/10 s and 30,000/10 min per region, one key per product.
- **Valorant**: "All apps must include functionality requiring a player to opt-in to sharing their data... through RSO integration", and RSO "is only available to developers with Production Level API Keys". So live Valorant data on the public site needs a production key plus Riot Sign On. Personal-use-only apps are listed as an unapproved use case. No alternatives to ranked ladders (no MMR/ELO calculators), no scouting, no showing players who hide themselves.
- **Not checked yet:** account-v1 Riot ID lookup (`gameName#tagLine`) rules per key type, the League (LoL) policy page, and what each VAL endpoint needs. Read `developer.riotgames.com/apis` before building an adapter.
- Consequence: until a production key is approved, League and Valorant are **manual entry** on the live site, and adapters run only locally with the dev key. The key lives only in `.env` / Vercel env vars, never in the repo or the browser.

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
