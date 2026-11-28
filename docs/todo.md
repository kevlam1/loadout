# Loadout to-do

Phase (decided 2026-11-28): **site features only, no databases or accounts.** A card is built in the browser and shared by link. Work top to bottom, **one item per loop round**. When an item lands, mark it `[x]` with its log entry number. Dropped or blocked items stay, marked, with the reason.

## Rules for every round
- Plain HTML, CSS and JavaScript (ES modules, no build step, no npm packages). Logic with no browser code goes in `src/*.mjs` so `node scripts/test-*.mjs` can test it. Run every `scripts/test-*.mjs` before pushing.
- A shared link is hostile input: decode it with a strict validator (types, lengths, allowed characters, known game and character ids only) and render every string as text, never HTML.
- Check every UI change in headless Chrome at 1280 and 390 px, light and dark, and look at the screenshots. Keep the prototype's look (tokens in `CLAUDE.md`).
- Then: log entry (it says Claude did it alone), summary, `node scripts/make-logs-page.mjs`, commit, push to `main`.
- **Never stall a round.** If a source is down, unclear or slow, use the fallback and note it in the log; do not wait or retry in a loop.

## How a game is added (the Part B recipe, set up by Part A)
1. **Facts first.** Find the game's official site (or official wiki/patch notes) for its ranks and its roster. Print the raw page or data you used. Never write ranks or characters from memory.
2. **Roster source**, in this order:
   - a community data source with an API and stated terms (CommunityDragon, valorant-api.com, and similar), copied into `data/rosters/<id>.json` by `scripts/fetch-rosters.mjs` (one function per game). Icons only if the source serves them for reuse;
   - otherwise names typed from the official roster page into `data/rosters/<id>.json`, **names only, no icons**, with `source` (URL) and `checked` (date) fields;
   - otherwise (no roster makes sense, or none found) the mains are free text.
3. **Game file** `src/games/<id>.mjs`: what a "main" is called (Champion, Agent, Legend, Character, Job, Deck, Car...), the role labels, the typed-in fields (`manualFields`: rank as a `select` of the real tiers where they are verified, else `text`; plus a few stats that game's players actually show off), and limits.
4. **Catalog**: mark the game `ready` in `src/catalog.mjs`, so it leaves "coming soon" and appears in the editor.
5. **Tests**: `scripts/test-catalog.mjs` checks every ready game automatically (roster non-empty, unique ids, fields valid, a card using it round-trips through a link). Add a sample main to one sample card if it helps the screenshots.
6. Screenshot the editor and a card with that game, at 1280 and 390 px.
- If a game is no longer sold or played much, still add it: people main characters in old games.
- Riot games (League, TFT, Valorant, Wild Rift, 2XKO) fall under Riot's fan policy in `CLAUDE.md`; other publishers: check for a fan content policy, note it in the log, and use names only if there is none.

---

## Part A: the foundation (do these first, in order)
- [ ] A1. **Catalog in code**: move the prototype's `GAMES` list into `src/catalog.mjs` (id, name, short label, color, category, status `soon`), loaded by `index.html` as a module. The page looks exactly as before (screenshot before and after). Test: 70 games, unique ids and names.
- [ ] A2. **Roster script**: `scripts/fetch-rosters.mjs` (run by hand, writes `data/rosters/*.json`) with League (CommunityDragon) and Valorant (valorant-api.com). Work out which of CommunityDragon's 262 entries are real champions (print them; no "None", no bots or test entries; compare the count with the official champion page). Test counts and no duplicates.
- [ ] A3. **Card model**: `src/card.mjs`: the card shape (display name, bio, tags, games; each game: game id, in-game name, region, typed fields, mains with roles), limits, `validateCard`, `encodeCard`/`decodeCard` (UTF-8 JSON, base64url, in the `#` part of the URL so it never reaches a server log; mains stored by roster id to keep links short). `scripts/test-card.mjs`: round trips, every limit, junk, unknown ids, HTML in every field.
- [ ] A4. **Card view**: `/#card=...` shows the card in the prototype's profile layout, built with DOM text (no `innerHTML` with card data). Bob and Mika become sample cards made by the same code (search still finds them).
- [ ] A5. **Game files for League and Valorant** (`src/games/lol.mjs`, `valorant.mjs`) following the recipe, and mark both `ready`.
- [ ] A6. **Card editor**: name, bio, tags; add a ready game; its typed fields; pick mains from the roster with search and icons (names only where there are no icons), a role per main, reorder (buttons, plus drag with a mouse). Saved in the browser (localStorage in try/catch; works without it). Remove a game, clear the card.
- [ ] A7. **Share**: "Copy link" button (with a fallback when the clipboard is blocked), the link's length shown, and a friendly message for a broken or tampered link.
- [ ] A8. **Footer**: Riot's disclaimer (exact text in `CLAUDE.md`) and the not-affiliated line.
- [ ] A9. **Light/dark toggle**: manual, remembered, on top of `prefers-color-scheme`.
- [ ] A10. **Catalog page polish**: ready games first with a "Ready" chip, "coming soon" greyed, clicking a ready game opens the editor with it added.

## Part B: one game per round (League and Valorant are done in A5)
Hints say what a "main" probably is; verify everything with the recipe.

MOBA and strategy
- [ ] B1. TFT (main: favorite traits/comps or Little Legend; CommunityDragon has TFT data, check it)
- [ ] B2. Wild Rift (champions; roster differs from PC League, check the official site)
- [ ] B3. Dota 2 (heroes; check OpenDota's or Valve's public hero list and its terms)
- [ ] B4. Smite 2 (gods)
- [ ] B5. Pokémon Unite (Pokémon)
- [ ] B6. Clash Royale (deck or favorite cards; check the official API's terms, cards list may be public)
- [ ] B7. Brawl Stars (brawlers)
- [ ] B8. Chess (favorite openings as "mains", rating fields for Chess.com and Lichess, both typed in)
- [ ] B9. Age of Empires II (civilizations)
- [ ] B10. StarCraft II (race: Terran, Zerg, Protoss, Random)
- [ ] B11. Hearthstone (classes, favorite archetype as text)
- [ ] B12. Marvel Snap (favorite cards or decks)
- [ ] B13. Pokémon (VGC and Showdown) (favorite Pokémon / team as text, format as a field)

Shooters and hero
- [ ] B14. Apex Legends (legends)
- [ ] B15. Marvel Rivals (heroes, with roles Vanguard / Duelist / Strategist if verified)
- [ ] B16. Overwatch 2 (heroes, roles Tank / Damage / Support if verified)
- [ ] B17. Deadlock (heroes; the game is in testing, roster changes, note the date)
- [ ] B18. Rainbow Six Siege (operators, attack and defense)
- [ ] B19. Destiny 2 (class: Titan / Hunter / Warlock, subclass as a field)
- [ ] B20. Team Fortress 2 (the nine classes)
- [ ] B21. Counter-Strike 2 (role as text, favorite weapon, Premier rating and Faceit level typed in)
- [ ] B22. Fortnite (mode and rank typed in, favorite skin as text: no roster)
- [ ] B23. Call of Duty: Warzone (favorite loadout/weapon as text)
- [ ] B24. Halo Infinite (rank, favorite weapon or mode)
- [ ] B25. Splitgate 2 (check what it has: classes or factions)

Fighting
- [ ] B26. Street Fighter 6 (characters; control type Classic / Modern; League rank)
- [ ] B27. Tekken 8 (characters, rank)
- [ ] B28. Mortal Kombat 1 (fighters, Kameo as a second field if verified)
- [ ] B29. Guilty Gear Strive (characters, floor or rank)
- [ ] B30. Dragon Ball FighterZ (team of three, point / mid / anchor as roles)
- [ ] B31. KOF XV (team of three)
- [ ] B32. Granblue Fantasy Versus: Rising
- [ ] B33. Fatal Fury: City of the Wolves
- [ ] B34. Virtua Fighter 5 R.E.V.O.
- [ ] B35. Under Night In-Birth II
- [ ] B36. 2XKO (Riot; champions and duo/tag pairs; Riot fan policy)
- [ ] B37. Rivals of Aether 2
- [ ] B38. Brawlhalla (legends, weapons as a field)
- [ ] B39. Marvel vs. Capcom (MVC2 and Collection; teams of three)
- [ ] B40. Skullgirls (teams of one to three)
- [ ] B41. Melty Blood: Type Lumina
- [ ] B42. Killer Instinct
- [ ] B43. Tekken 7

Smash Bros (shared roster code where the games overlap; each game's own roster)
- [ ] B44. Smash Ultimate (fighters; online rank like Elite Smash, local PR, tag)
- [ ] B45. Smash Melee (characters, tag, PR)
- [ ] B46. Smash 4 (Wii U)
- [ ] B47. Smash Brawl
- [ ] B48. Smash 64

RPG, co-op and cozy
- [ ] B49. Genshin Impact (characters; check Enka.Network or another source's terms; Adventure Rank, Spiral Abyss)
- [ ] B50. Honkai: Star Rail (characters, Trailblaze Level)
- [ ] B51. Zenless Zone Zero (agents, Inter-Knot level)
- [ ] B52. FFXIV (jobs, roles Tank / Healer / DPS; data center as a field)
- [ ] B53. Monster Hunter (weapon types as mains; which game as a field)
- [ ] B54. Elden Ring (build as text: class and weapon)
- [ ] B55. Rocket League (rank per playlist, favorite car)
- [ ] B56. MCSR (Minecraft speedrunning: category and personal best, ranked elo typed in)
- [ ] B57. Minecraft (favorite mode or server as text)
- [ ] B58. War Thunder (nation and favorite vehicle)
- [ ] B59. Stardew Valley (favorite villager or spouse; villagers as roster)
- [ ] B60. Animal Crossing (favorite villagers as text: there are hundreds)
- [ ] B61. Uma Musume (favorite horse girls)
- [ ] B62. Splatoon 3 (weapon as main, rank)

Racing and sports
- [ ] B63. Mario Kart 8 Deluxe (character, kart combo as text)
- [ ] B64. Gran Turismo 7 (driver rating, favorite car)
- [ ] B65. iRacing (license class and iRating typed in, favorite series)
- [ ] B66. EA FC (favorite club, division)
- [ ] B67. Madden (favorite team)
- [ ] B68. Fall Guys (crown count, favorite round)

## Part C: site features (after Part B, or between games if a game round is blocked)
- [ ] C1. "Who I play with": up to 5 friends, each a link to their own card (validated as a Loadout card link) with a name.
- [ ] C2. Playstyle and availability: tags from a fixed list (Casual, Ranked grinder, Tournament, ...), time zone and usual play times (no exact location).
- [ ] C3. Card themes: a few accent colors from the token palette, chosen per card and kept in the link.
- [ ] C4. "Save as image": draw the card onto a canvas and download a PNG (no packages). Icons from other hosts may block canvas export: check, and draw names only if so.
- [ ] C5. Pin up to 3 "headline" mains shown at the top of the card across games.
- [ ] C6. Game order on the card (drag or buttons), and hide a game from the card without deleting it.
- [ ] C7. A sample gallery: 4 to 6 sample cards (made-up people, clearly labeled) showing different games, linked from the home page.
- [ ] C8. Editor quality: undo the last change, a "you have unsaved changes" warning only where it matters, field counters (characters left).
- [ ] C9. Accessibility pass: labels, focus order, focus styles, contrast in both themes, everything usable with a keyboard, `prefers-reduced-motion`.
- [ ] C10. Speed pass: icons lazy-loaded, rosters loaded only for games on the card, page weight measured before and after.
- [ ] C11. Favicon and page meta (title, description, a static preview image for shared links).
- [ ] C12. A 404 page in the site's style.

## Needs Kevin (do not start alone)
- Accounts, username search, Supabase, Next.js, any npm package, anything paid, a custom domain.
- Anything legal beyond what `CLAUDE.md` already records.
