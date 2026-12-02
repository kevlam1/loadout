# Loadout to-do

Phase (Kevin, 2026-11-28): **site features only, no databases or accounts.** A card is built in the browser and shared by link. **Think big**: a card should show who someone is as a player, not only their rank. Work top to bottom, **one item per loop round, done carefully**. When an item lands, mark it `[x]` with its log entry number. Dropped or blocked items stay, marked, with the reason. This list must never run dry (see Part F).

## Rules for every round
- Plain HTML, CSS and JavaScript (ES modules, no build step, no npm packages). Logic with no browser code goes in `src/*.mjs` so `node scripts/test-*.mjs` can test it. Run every `scripts/test-*.mjs` before pushing.
- A shared link is hostile input: decode it with a strict validator (types, lengths, allowed characters, known game, slot and option ids only) and render every string as text, never HTML.
- Check every UI change in headless Chrome at 1280 and 390 px, light and dark, and look at the screenshots. Snappy, intuitive, clear (see "UI principles" in `CLAUDE.md`).
- Then: log entry (it says Claude did it alone), summary, `node scripts/make-logs-page.mjs`, commit, push to `main`.
- **Never stall a round.** If a source is down, unclear or slow, use the fallback and note it; do not wait or retry in a loop. If a round can't finish, don't push half of it: note what is left here and do it next round.

## The expression question (ask it for every game, every time)
Before building a game, write down in the log **every way a player of that game shows who they are**, then build the best ones as slots. Prompts:
- **Who** they play: top 3 mains with roles (Main / Secondary / Pocket / Favorite), a "one-trick" flag, the character they *want* to learn.
- **How** they play: position/role/lane, playstyle (aggressive, support, flex), control scheme, input device, build or loadout.
- **What** they love: favorite item, weapon, skin, map, mode, deck, monster, mount, car, track, opening, team.
- **Pride**: peak rank and current rank, a title, a badge, a personal best, a tournament result, hours or years played, mastery level, a rare achievement.
- **Social**: who they duo with, their club/guild/clan/team, the server or region, "looking for" (duo, team, casual).
- **Flavor**: a quote, a favorite moment, their most hated enemy/monster. (Kevin removed the hot take slot on 2026-11-28, log entry 60.)
Not every prompt fits every game; pick what that game's players actually brag about. More slots are better than fewer, as long as the editor stays clear (optional slots start collapsed).

## Icons and pictures (Kevin, 2026-11-28)
Use icons and images that exist online for free: open-source repos, community APIs, official free asset CDNs. Prefer files we copy into `assets/` (fast, never break) over hotlinking; hotlink only big image sets (skins, cards). **Record every source in `assets/credits.md` (repo, URL, license if stated, date)** and show credits on the site. Names-only is the last fallback, not the first.

## How a game is added (the Part B recipe, set up by Part A)
1. **Facts first.** Ranks, rosters and items come from official pages or real data, printed raw in the round. Never from memory.
2. **The expression question** (above): list the slots in the log.
3. **Data and icons**: one fetch function per source in `scripts/fetch-data.mjs` (run by hand, writes `data/<game>/*.json`, copies icons into `assets/icons/<game>/` when the set is small enough, under about 3 MB per game). Hand-typed lists keep `source` and `checked` fields.
4. **Game file** `src/games/<id>.mjs`: its slots (see A3), labels, limits.
5. **Catalog**: mark it `ready` in `src/catalog.mjs`.
6. **Tests**: `scripts/test-catalog.mjs` checks every ready game automatically (data non-empty, unique ids, every icon file exists, every slot valid, a full card round-trips through a link).
7. Add it to a sample card, screenshot editor and card at 1280 and 390 px.

---

## Part A: the foundation (first, in order)
- [x] A1 (log entry 6). **Catalog in code**: move the prototype's `GAMES` list into `src/catalog.mjs` (id, name, short label, color, category, status `soon`), loaded by `index.html` as a module. Looks exactly as before (screenshots before and after). Test: 70 games, unique ids and names.
- [x] A2 (log entry 7). **Data script**: `scripts/fetch-data.mjs` with League (CommunityDragon champions; work out which of its 262 entries are real champions by printing them, no "None", no bots) and Valorant (valorant-api.com agents). Writes `data/lol/champions.json`, `data/valorant/agents.json`; copies icons into `assets/icons/`. Test counts, no duplicates, icon files exist. Start `assets/credits.md` (also list `assets/icons/ffxiv/`: added by Kevin, source not recorded).
- [x] A3 (log entry 8; the renderers moved to A5 for the card and A7 for the editor, where they can be screenshotted). **The slot system** (`src/slots.mjs`): a game is a list of slots, each with an id, label, optional flag and a type: `rank` (tier select + division + optional LP/points, with peak), `pick` (one item from a data list, with icons and search), `multi-pick` (top N in order, each with a role label), `choice` (one of a few options with icons, e.g. role/lane), `chips` (several tags from a fixed list), `text` (short, length-limited), `number` (with min/max and a unit), `link-free` facts like years played. Each type has a validator, an encoder (short keys and option ids, so links stay small) and a renderer for the card and the editor. `scripts/test-slots.mjs` covers every type: valid, invalid, junk, limits, HTML.
- [x] A4 (log entry 9). **Card model**: `src/card.mjs`: profile fields (display name, bio, tags, platforms, years gaming), games (each a game id plus its slot values), `validateCard`, `encodeCard`/`decodeCard` (UTF-8 JSON, base64url in the `#` part of the URL). Version number in the link so old links keep working. `scripts/test-card.mjs`.
- [x] A5 (log entry 11; done after A6 because the view needs the game files). Design notes from entry 10: icons with `mono: true` (Valorant roles) or a data file with `iconStyle: 'mono'` (Valorant weapons) are drawn as a CSS mask filled with `var(--ink)`, never as an `<img>`; wide art (weapons 160x64, maps 192x56) gets a wide tile; rank emblems sit on the soft tile. **Card view**: `/#card=...` shows the card in the prototype's profile layout, built with DOM text, with a card renderer for each slot type (`src/ui/slot-view.mjs`; rank as a stat block with the peak underneath, picks and top-N as icon tiles with role labels, choice and chips as chips with icons, text as a quote, numbers as stats). Bob and Mika become sample cards made through the same code (search still finds them).
- [x] A6 (log entry 10; League 13 slots, Valorant 10; skins, player cards, titles and gun buddies are left for their second pass, D1). **League and Valorant**, full recipe, rich slots. League ideas: top 3 champions with roles, main position (Top/Jungle/Mid/Bot/Support with position icons if a free set exists), rank + peak per queue, favorite item, favorite keystone rune, favorite summoner spell, favorite skin, mastery on the main, "champ I'm learning", most hated champion. Data Dragon (`ddragon.leagueoflegends.com`, official, no key) and CommunityDragon have items, runes, spells and skins: check both. Valorant ideas: top 3 agents, role (Duelist/Initiator/Controller/Sentinel with icons), rank + peak (tier icons from valorant-api `competitivetiers`), favorite weapon and skin, favorite map, player card, title, gun buddy, crosshair code as text.
- [x] A7 (log entry 12; reordering is by buttons, mouse dragging moved to C12). **Card editor** (design note from entry 7: Valorant icons are cut-out busts on transparency and League's are square portraits, so every icon sits on a soft tinted rounded tile, `--chip`, to look consistent): profile; add a ready game; each slot's editor (searchable icon grids filtered by role, top-N with drag to reorder and role labels); live preview of the card beside the form (below it on phones); saved in the browser (localStorage in try/catch, works without it); remove a game; clear the card; optional slots collapsed until opened.
- [x] A8 (log entry 13; also a "Share…" button where the browser has a share sheet). **Share**: "Copy link" (fallback when the clipboard is blocked), link length shown, a friendly message for a broken or tampered link.
- [x] A9 (log entry 14). **Footer and credits**: Riot's disclaimer (exact text in `CLAUDE.md`), the not-affiliated line, and a Credits page or panel generated from `assets/credits.md`.
- [x] A10 (log entry 15). **Light/dark toggle**: manual, remembered, on top of `prefers-color-scheme`.
- [x] A11 (log entry 16; the "Ready" / "Coming soon" labels came early in entry 13). **Catalog polish**: ready games first with a "Ready" chip, "coming soon" greyed, clicking a ready game opens the editor with it added; the game search matches short names too ("lol", "val", "ssbu").

## Part B: one game per round (League and Valorant are in A6)
Kevin's five (B49 Genshin, B51 ZZZ, B54 Elden Ring, B55 Rocket League, B56 MCSR) are done (entries 61 to 65); back to B38.
Each line: candidate slots, then data/icon sources **to check** (not verified yet). Run the expression question anyway; these are starting points.

MOBA and strategy
- [x] B1 (log entry 17; 12 slots. Left for its second pass: augments, which are 1,604 entries across modes in CommunityDragon's data, and Hyper Roll ranks, which could not be confirmed). TFT: favorite traits, favorite comp (text), favorite augment, Little Legend, arena skin, rank + peak, Double Up partner. CommunityDragon TFT data (traits, champions, augments, companions).
- [x] B2 (log entry 18; 10 slots. Left for its second pass: Wild Rift items, and rank emblems once a source is found; Master/Grandmaster divisions are unclear in Riot's own pages). Wild Rift: top 3 champions, lane, rank (its own tiers), favorite item. Check whether Data Dragon icons match its roster; official site for the roster.
- [x] B3 (log entry 19; 10 slots. Left for its second pass: couriers and wards, Valve's own medal and attribute wording once a readable Valve page is found). Dota 2: top 3 heroes, position 1-5, rank medal + MMR, favorite item, favorite courier/ward (text). `odota/dotaconstants` (heroes, items) and Dota's CDN images.
- [x] B4 (log entry 86; 7 slots, role as the headline and gods typed in: Wikipedia's Smite_2 redirects to Smite 1, whose god table is the old roster. Left for its second pass: a Smite 2 god list from a source that allows it) (Kevin, 2026-11-28: continue; find a wiki or source whose robots.txt and terms allow reading, else type the gods in) (log entry 20): smite2.com builds its god list with scripts after the page loads, and the only data behind it is Hi-Rez's internal content API, which was not probed (the permission check refused it as unauthorized access, rightly). Needs a public source: a fan wiki that allows reading, or Kevin's OK to type the gods from the in-game list. Smite 2: top 3 gods, role (Solo/Jungle/Mid/Carry/Support), pantheon, rank, favorite item.
- [x] B5 (log entry 20; 9 slots; ranked classes unconfirmed so the rank is text; UNITE ends March 23, 2027). Pokémon Unite: top 3 Pokémon, role (Attacker/Defender/Supporter/Speedster/All-Rounder), lane, rank, held items. PokéAPI sprites (`PokeAPI/sprites`).
- [x] B6 (log entry 22; 9 slots. Left for its second pass: tower troops and Path of Legends league names, once checked; the card data names stop at 2023, newer cards are named from file names). Clash Royale: current deck of 8 (card picks), favorite card, trophies/arena, best season finish, clan. RoyaleAPI's `cr-api-assets` / `cr-api-data`.
- [x] B7 (log entry 23; 10 slots. Left for its second pass: favorite gadget and star power, which the CDN and BrawlAPI also have, and favorite skin). Brawl Stars: top 3 brawlers, trophies, favorite mode, favorite skin, club. Brawlify / BrawlAPI assets.
- [x] B8 (log entry 24; 12 slots). Chess: Chess.com and Lichess ratings per time control (typed), favorite opening as White and as Black (`lichess-org/chess-openings`, CC0), favorite piece, favorite player, title (FM/IM/GM...), piece-set icons from Lichess (check each set's license).
- [x] B9 (log entry 25; 10 slots. Left for its second pass: favorite unit, once unit names are linked; favorite map from a checked list). Age of Empires II: top 3 civilizations, favorite unit, ELO 1v1 and team, map preference. `SiegeEngineers/aoe2techtree` icons.
- [x] B10 (log entry 26; 9 slots, no data lists. Left for its second pass: league as a checked list, unit and race icons from an open source). StarCraft II: race (with icons), league + MMR, favorite unit, favorite pro, favorite build (text).
- [x] B11 (log entry 27; 8 slots. Left for its second pass: a searchable favorite card from the 8328 collectible cards, Battlegrounds heroes, a checked rank list). Hearthstone: top classes, favorite archetype, favorite card, rank + legend number, Battlegrounds rating and favorite hero. HearthstoneJSON (cards and art).
- [x] B12 (log entry 29; 10 slots, no data lists: archetype headline, typed rank, favorite card, location and deck. Card pickers and the 12-card deck wait for a source, see Needs Kevin; a 12-card deck also needs the multi-pick limit raised from 10 to 12 in `src/slots.mjs`). Marvel Snap: favorite deck (12 cards), favorite card, favorite location, rank / Infinite, collection level. Check a community card API.
- [x] B13 (log entry 30; 11 slots. Left for its second pass: forms like Alolan Ninetales, Urshifu's styles and Calyrex's riders (PokéAPI's pokemon_forms.csv), held items and Tera types per team member, a checked list of in-game ranks). Pokémon (VGC and Showdown): favorite team of 6 (PokéAPI sprites), format, Showdown ladder rating, favorite Pokémon of all time, regionals/worlds results.

Shooters and hero
- [x] B14 (log entry 31; 12 slots, all typed in: EA reserves its content against scraping, see Needs Kevin). Apex Legends: top 3 legends with class icons, rank + peak, favorite weapon, badge flex, kill record, favorite map.
- [x] B15 (log entry 32; 9 slots, 54 heroes from the official home page. Left for its second pass: a checked rank list, Team-Ups as a list per season, role filter chips in game order Vanguard/Duelist/Strategist instead of first-seen order). Marvel Rivals: top 3 heroes, role (Vanguard/Duelist/Strategist), rank, favorite team-up. Check a community API for portraits.
- [x] B16 (log entry 33; 11 slots: three role-queue ranks plus Open Queue, 54 heroes, 38 maps. Left for its second pass: rank icons from a checked source, top heroes per role, Grímsvötn and Neon Junction map pictures, hero subroles as picker filters). Overwatch 2: top 3 heroes per role, role queue ranks (Tank/Damage/Support), favorite skin, endorsement level. `TeKrop/overfast-api` (portraits, roles).
- [x] B17 (log entry 35; 8 slots, all typed in: no usable hero list, see Needs Kevin). Deadlock: top 3 heroes, favorite item, rank (note the date: the game is still changing).
- [x] B18 (log entry 36; 9 slots, 38 attackers and 38 defenders from marcopixel/r6operators, MIT, to Denari. Left for its second pass: operators added after 2025-09-14, a checked rank list and map list; nothing from Ubisoft's own site, whose terms forbid scraping). Rainbow Six Siege: favorite attacker and defender (top 3 each), rank, favorite map, role (entry, support, anchor, roamer).
- [x] B19 (log entry 37; 10 slots: class, subclass, exotics, raid clears, title, raid, activities, clan. Exotic and raid names typed; pickers need Bungie's manifest, see Needs Kevin). Destiny 2: main class (Titan/Hunter/Warlock), subclass, favorite exotic weapon and armor, raid clears, triumph title, clan. Bungie's manifest needs a key: names typed, or a key-free community mirror.
- [x] B20 (log entry 38; 8 slots, nine classes with emblems from the official TF2 wiki. Left for its second pass: favorite weapon per main and favorite map from checked lists). Team Fortress 2: the nine classes as top 3, favorite weapon per main, favorite map, competitive format (6s/Highlander), hat flex (text), hours.
- [x] B21 (log entry 39; 10 slots: role, Premier rating, 55 weapons, 2126 skins, 63 agents, FACEIT level and Elo. Left for its second pass: a checked map list, FACEIT level icons from an open source, skin pictures within the budget). Counter-Strike 2: role (entry/AWP/IGL/support/lurk), Premier rating, Faceit level (with level icons), favorite map, favorite skin (`ByMykel/CSGO-API` has weapons, skins, stickers, agents), favorite pro team.
- [x] B22 (log entry 41; 8 slots, 2898 outfits as names, modes checked against Fortnite-API playlists, Epic's disclaimer in the footer. Left for its second pass: a checked rank list, outfit pictures within the budget, LEGO Fortnite and Ballistic once checked). Fortnite: favorite skins (fortnite-api.com cosmetics, check key rules), mode (Battle Royale, Zero Build, Creative, Festival...), rank per mode, wins, favorite drop spot (text).
- [x] B23 (log entry 42; 9 slots, all typed in or player labels except the two modes named on callofduty.com. Left for its second pass: a checked weapon list and map list). Call of Duty: Warzone: favorite loadout (weapon + attachments as text), mode, K/D, favorite map.
- [x] B24 (log entry 43; 7 slots: playlist, a real CSR rank picker from Halo Waypoint, typed weapon, map and armor core. Left for its second pass: show the CSR box only for Onyx, checked weapon and map lists). Halo Infinite: rank (CSR tiers), favorite weapon, favorite map/mode, armor core.
- [x] B25 (log entry 44; renamed to Splitgate: Arena Reloaded, its current name on splitgate.com, id kept; 7 slots, all typed or player labels. Left for its second pass: modes, weapons, maps and ranks once a source lists them). Splitgate 2: check what it has (factions, weapons), rank.

Sample cards (`src/samples.mjs`): when one of these lands, give it back to its sample: Bob gets Street Fighter 6 (done, log entry 45) and Smash Ultimate (Steve, Pikachu, Kazuya; Elite Smash, PR #12, tag BOB); Mika gets Smash Melee (Falco, Marth, Fox; PR #4, tag MIKA), Tekken 8 (done, log entry 47) and Genshin Impact (Furina, Xiangling, Nahida; AR 60). These come from the prototype.

Fighting (shared slots: main + subs, control type, rank, tag, tournament results, favorite stage, favorite combo as text)
- [x] B26 (log entry 45; 9 slots, 34 characters from Wikipedia grouped by season, Classic/Modern/Dynamic, typed League rank, MR. Left for its second pass: a checked League rank list, character pictures from an open source). Street Fighter 6: characters, Classic/Modern, League rank + MR, avatar name, favorite Drive move (text).
- [x] B27 (log entry 47; 7 slots, 43 playable characters from Wikipedia, using its own footnotes to leave out bosses, story-only and unreleased fighters. Left for its second pass: rank tiers and Prowess from a checked source). Tekken 8: characters, rank, prowess, favorite move.
- [x] B28 (log entry 48; 8 slots, 35 fighters and 21 Kameos as separate lists from Wikipedia, six guests flagged. Left for its second pass: ranked tiers and a Fatality list from a checked source). Mortal Kombat 1: fighters plus Kameo, rank, favorite fatality (text).
- [x] B29 (log entry 49; 7 slots, 34 characters from Wikipedia's roster table, a favorite song slot. Left for its second pass: a checked rank/floor list, release dates for Season Pass 5). Guilty Gear Strive: characters, rank or floor, favorite song (the soundtrack is part of the identity).
- [x] B30 (log entry 50; 7 slots, 45 characters from Wikipedia, the team as Point/Mid/Anchor. Left for its second pass: assist types per character and rank tiers from a checked source). Dragon Ball FighterZ: team of three as point/mid/anchor, assists, rank.
- [x] B31 (log entry 51; 7 slots, 61 playable fighters by team from Wikipedia, the team as First/Second/Anchor; picker search also matches a team name. Left for its second pass: rank tiers from a checked source). KOF XV: team of three in order, rank.
- [x] B32 (log entry 53; 7 slots, 41 characters from two Wikipedia articles, grouped by where they came from. Left for its second pass: rank tiers from a checked source). Granblue Fantasy Versus: Rising.
- [x] B33 (log entry 54; 7 slots, 35 characters from Wikipedia with guests flagged, Arcade/Smart Style controls. Left for its second pass: rank tiers, DLC release dates). Fatal Fury: City of the Wolves.
- [x] B34 (log entry 55; 7 slots, 20 characters from Wikipedia with Dural as DLC. Left for its second pass: the dan/rank ladder from a checked source). Virtua Fighter 5 R.E.V.O.
- [x] B35. Under Night In-Birth II. (entry 56: 27 characters from the series article, whose text says 28)
- [x] B36 (log entry 57; 8 slots, 18 champions from Riot's 2XKO site with League's icons, 6 Fuses and 10 tiers from Riot's patch notes. Left for its second pass: rank divisions and emblems from a checked source). 2XKO: duo of champions (point and assist), fuse type, rank (Riot policy).
- [x] B37 (log entry 59; 8 slots, 18 released characters from Wikipedia, Burnette joins on a refetch after December 1, Mina when she has a date. Left for its second pass: rank tiers and stage list from a checked source). Rivals of Aether 2.
- [x] B38 (log entry 66; 7 slots, 70 legends with their weapon pairs from Wikipedia's weapon matrix. Left for its second pass: ranked tiers from a checked source, legend icons from a source that allows it). Brawlhalla: legends, weapons pair, rank + elo, favorite skin.
- [x] B39 (log entry 68; 6 slots, MvC2's 56 characters from Wikipedia, team as Point/Mid/Anchor, assists typed in. Left for its second pass: the other games in the Fighting Collection). Marvel vs. Capcom (MVC2 and Collection): team of three, assist types.
- [x] B40 (log entry 69; 6 slots, 18 fighters named in Wikipedia's Characters prose, team of one to three. Left for its second pass: assist moves per fighter from a checked source). Skullgirls: team of one to three, assists.
- [x] B41 (log entry 70; 6 slots, 22 fighters from Wikipedia, launch and free DLC; Twi-Lumina's three join when it is out. Left for its second pass: rank names, moon styles if the game has them). Melty Blood: Type Lumina.

Smash Bros (shared roster code where the games overlap; costumes/alts as a slot; tag, local PR, favorite stage, controller: GameCube/Pro/joycon/box)
- [x] B44 (log entry 71; all five Smash games from one Wikipedia table, shared slots in `src/games/smash-common.mjs`; Bob has Ultimate). Smash Ultimate: fighters with alt costume number, Elite Smash, PR, favorite stage, Mii fighter moveset (text).
- [x] B45 (log entry 71; Slippi code and favorite tech; Mika has Melee). Smash Melee: characters, PR, controller (notched? box?), favorite tech (text).
- [x] B46 (log entry 71). Smash 4 (Wii U).
- [x] B47 (log entry 71). Smash Brawl.
- [x] B48 (log entry 71). Smash 64.
Stock icons: check community repos of Smash stock icons; names only as the fallback.

RPG, co-op and cozy
- [x] B49 (log entry 61; 8 slots, 124 characters with element and icons from Enka.Network; genshin.jmp.blue was down). Genshin Impact: top characters (team of 4), main element, Adventure Rank, Spiral Abyss stars, favorite region, favorite weapon, server. `genshin.jmp.blue` (genshin.dev) or Enka.Network assets.
- [x] B50 (log entry 72; 7 slots, 89 characters with icons from Enka.Network, not StarRailRes (AGPL). Left for its second pass: a Light Cone picker, path and element icons). Honkai: Star Rail: team of 4, path and element icons, Trailblaze Level, Memory of Chaos, favorite Light Cone. `Mar-7th/StarRailRes`.
- [x] B51 (log entry 62; 8 slots, 62 agents with icons from Enka.Network; Bangboo typed in). Zenless Zone Zero: team of 3 agents, Bangboo, Inter-Knot level, Shiyu Defense.
- [x] B52 (log entry 73; 8 slots, 33 jobs built from Kevin's icons with roles, race, Grand Company. Left for its second pass: mounts and minions with icons from a source that allows it). FFXIV: main job and other jobs (Kevin's icons in `assets/icons/ffxiv/`, roles Tank/Healer/DPS, crafters and gatherers too), data center and world, race and clan, Grand Company, favorite mount and minion (XIVAPI icons), ultimates cleared, Free Company.
- [x] B53 (log entry 74; 8 slots, top 3 of 256 large monsters and 14 weapon types with icons, both MIT. Left for its second pass: per-game monster lists, endemic life). Monster Hunter: favorite weapon type (`OthelloRhin/MHW_Icons_SVG`, MIT: 168 weapon SVGs), **top 3 monsters** and the monster they hate (`CrimsonNynja/monster-hunter-DB`, MIT: monsters with icons across the series), which games they played, Hunter Rank, favorite armor set, palico name, playstyle. Make "which game" a slot so the monster list fits the game.
- [x] B54 (log entry 63; 9 slots: 306 weapons, 10 classes, 103 bosses with pictures from the Elden Ring Fan API, base game only. Left for its second pass: DLC weapons and bosses, a checked endings list). Elden Ring: starting class, favorite weapon, build (stats as text), favorite boss and most hated boss, ending chosen, NG+ count. `eldenring.fanapis.com`.
- [x] B55 (log entry 64; 8 slots, nothing copied: hitbox as the headline, ranks per playlist typed in; moved to Racing & sports. Left for its second pass: a checked rank list with emblems, a car list from a source that allows it). Rocket League: rank per playlist, favorite car, decal, goal explosion, title, platform. Check a free item list.
- [x] B56 (log entry 65; 7 slots, nothing copied: category as the headline, PB, Ranked elo. Left for its second pass: categories and Ranked tiers checked against speedrun.com and mcsrranked.com). MCSR (Minecraft speedrunning): category, personal best, ranked elo, seed type, favorite split strategy.
- [x] B57 (log entry 75; 7 slots, nothing copied; no player-head picture, because the page would have to call an outside service with the name. Left for its second pass: mob and block pickers from a source that allows it). Minecraft: favorite mode, server, favorite mob, favorite block, build style; Java username shown as a head (check a free skin-head service such as mc-heads, privacy: only if the user types it).
- [x] B58 (log entry 77; 8 slots, nothing copied: main nation as the headline, other nations, mode, typed-in vehicles. Left for its second pass: flag icons, a vehicle list from a source that allows it). War Thunder: nations (flag icons), favorite vehicle per branch (ground/air/naval), battle rating, mode (AB/RB/SB).
- [x] B59 (log entry 78; 7 slots, nothing copied: spouse as the headline, farm map, perfection %. Left for its second pass: villager portraits if the wiki's license allows). Stardew Valley: spouse, favorite villager, farm type, favorite crop, perfection %. Check the Stardew wiki's license for portraits.
- [x] B60 (log entry 79; 7 slots, 391 villagers and 80 fish with icons from ACNHAPI (MIT, archived 2022). Left for its second pass: villagers added after 2022, from a source that allows it). Animal Crossing: dreamie villagers (pick from the list with icons), island name, native fruit, hemisphere, favorite fish. `alexislours/ACNHAPI` or similar.
- [x] B61 (log entry 80; 7 slots, nothing copied: running style as the headline, horse girls typed in because Wikipedia has no character list. Left for its second pass: a character picker from a source that allows it). Uma Musume: favorite horse girls, favorite support card, best race finish.
- [x] B62 (log entry 81; 7 slots, nothing copied: weapon class as the headline, weapon and rank typed in. Left for its second pass: a weapon picker with icons from a source that allows it). Splatoon 3: main weapon, sub/special, rank (X rank power), favorite mode, Splatfest team. Check Leanny's or Inkipedia's assets.

Racing and sports
- [x] B63 (log entry 82; 6 slots, nothing copied: weight class as the headline, the combo typed in. Left for its second pass: racer, kart, wheel and glider pickers from a source that allows it). Mario Kart 8 Deluxe: character + kart + wheels + glider combo, favorite track, VR rating.
- [x] B64 (log entry 83; 7 slots, nothing copied: Driver and Sportsmanship Rating as stats, cars and tracks typed in. Left for its second pass: a car list from a source that allows it). Gran Turismo 7: driver and sportsmanship rating, favorite car and manufacturer, favorite track.

## Part C: the card and the site (between games when a game is blocked, then after Part B)
- [x] C2 (log entry 87; when, time zone as a UTC offset, voice chat, languages, looking for; playstyle tags were already the free tags). Playstyle and availability: tags (Casual, Ranked grinder, Tournament, Lore nerd, Completionist...), time zone and usual play times (no exact location), voice chat yes/no, languages, "looking for".
- [x] C3 (log entry 88; what I play with and a setup line; platforms were already there. Left for later: platform icons). Platforms and setup: PC/PlayStation/Xbox/Switch/mobile icons, input device, "my setup" (mouse, keyboard, controller, headset as text).
- [x] C4 (log entry 89; six accent colors kept in the link; no background pattern, on purpose). Card themes: accent colors from the palette, a background pattern, per card, kept in the link.
- [x] C5 (log entry 90; a 1200 x 630 summary, light palette with the card's accent, on the card and in the editor). "Save as image": draw the card onto a canvas and download a PNG (no packages); copied icons in `assets/` make this possible.
- [x] C6 (log entry 91; folded into C7: the card already shows each game's main in "Mains across games", in game order, so ordering the games is the pin. The auto summary line was left out: the side panel and tiles already say it). Pin up to 3 headline mains shown at the top of the card across games; a one-line "player summary" made from the slots ("Support main, Diamond, plays Thresh and Sage").
- [x] C7 (log entry 91; up and down buttons per game, and "Hide from my card" keeps a game in the draft only). Game order on the card, and hide a game from the card without deleting it.
- [x] C8 (log entry 92; six made-up players with their own colors, as buttons under the main button). Sample gallery: 6 to 10 made-up cards (clearly labeled) showing different kinds of players, linked from the home page.
- [x] C9 (log entry 93; three lines of text, no game attached; Mika has one. Left for later: a game badge per moment). "Hall of fame": up to 3 proud moments or achievements (text plus game).
- [x] C10 (log entry 94; typed, any game ever; Bob's is Melee). "All-time favorite game" on the card. (Kevin dropped "currently playing", 2026-11-28.)
- [x] C11 (log entry 97; a "How do you match?" panel on a shared card: paste your link, see the games you share and the mains you both pick. Also covers G2). Compare two cards side by side (paste two links): games in common, shared mains.
- [x] C12 (log entry 98; undo for 10 seconds after removing a game, and "/" jumps to the game search). Editor quality: undo for removing a game, a keyboard shortcut.
- [ ] C12b. Editor quality, the rest: recently picked items first in pickers, drag to reorder picks with a mouse (buttons work today), Esc closes an open picker. ("Start from a sample card" is C22, "Edit a copy".)
- [ ] C13. Accessibility pass: labels, focus order, focus styles, contrast in both themes, keyboard only, `prefers-reduced-motion`.
- [ ] C14. Speed pass: icons lazy-loaded, data loaded only for games on the card, page weight before and after, no layout shift.
- [ ] C15. Favicon and page meta (title, description, a static preview image for shared links).
- [ ] C16. A 404 page in the site's style.
- [ ] C17. QR code for the card link, drawn by our own code (the QR algorithm is public; no packages), so a card can be shown at an event.
- [x] C19 (log entry 40; `ign` in a game file, a hint only, the 40-character limit stays the same for every game). Per-game in-game name hint: the field says "Name#TAG" for every game, but only Riot games use tags (Marvel Snap, Chess, Clash Royale do not). Put a placeholder and max length per game in `src/games/<id>.mjs`.
- [x] C20 (log entry 52; the editor's add row now shows 8 games, a search and "Show all", the full-card note stays, and 12 stays the limit). A card holds 12 games (`LIMITS.games`). With more than 12 ready games, check the home grid and editor still make that clear, and decide whether 12 stays right once there are dozens of ready games.
- [ ] C18. Short links without a server: shrink the link (shorter keys, number packing) and measure it on a full card.

Brainstorm, 2026-12-01 (F1, log entry 96): card features.
- [ ] C19. A game badge on each hall of fame moment (pick from the card's games), shown as the game's dot before the line.
- [ ] C20. "Now grinding": one current goal with a progress bar ("Diamond by March", 60%), in the card's color.
- [ ] C21. Genre mix: a small bar on the card showing how its games split across the catalog's categories (shooters, fighting, cozy...), worked out from the games, nothing typed.
- [ ] C22. "Edit a copy": a button on any card that opens it in the editor as a new draft (asks before replacing an existing draft).
- [ ] C23. Named drafts in this browser: keep a main card and an alt (or a card per friend group) and switch between them; still no accounts.
- [ ] C24. Start over: clear the draft with a confirm, and an undo for a few seconds after.
- [ ] C25. A rival or nemesis line ("Who always beats me"), typed, with an optional link to their card.
- [ ] C26. Print view: a clean one-page card for events (CSS print styles; no buttons, icons kept).
- [ ] C27. A compact badge view of a card (#card=...&view=mini): name, color and top three mains, sized for a stream overlay or a bio link preview.

## Part D: second pass on every game (after Part B)
- [ ] D1. For each ready game, ask the expression question again with fresh eyes, add at least two new slots, and better icons where they exist. One game per round; add a line here for each game as you start it.
- [ ] D2. Apex Legends with the API key Kevin gave (2026-11-28, `.env` APEX_API_KEY): read the API's terms first; if it allows a fetch script, use it for legend names (no EA art unless its terms say so). Only `scripts/fetch-data.mjs` reads the key; never in the page.
- [ ] D3. Destiny 2 with the Bungie API key Kevin gave (2026-11-28, `.env` BUNGIE_API_KEY): read Bungie's API terms, then fetch exotic and raid names from the manifest in `scripts/fetch-data.mjs` and turn those typed slots into pickers. The key never reaches the page.

## Part E: UI and polish (mix one in every 5 rounds)
- [x] E1 (log entry 21; `scripts/checks/speed.js` keeps measuring it). Snappiness audit: every click responds in under 100 ms, no spinner for local data, transitions under 200 ms.
- [ ] E2. Editor on phones: bottom-sheet pickers, big touch targets, no sideways scroll.
- [x] E3 (log entry 46; the hero has one main button and two example cards; the name lookup that could only find the samples is gone until accounts). Empty states and first-time help: a new visitor knows what to do within 5 seconds.
- [x] E7 (log entry 58; plain buttons for Wild Rift, Overwatch 2, Halo Infinite and 2XKO). Rank tiers without pictures (2XKO, entry 57) show as small text buttons about 30 px tall: under the 44 px touch target, and smaller than the choice buttons right above them. Give icon-less tiers the choice button's size and type; check Halo and every rank slot after.
- [x] E8 (log entry 76; measured, not changed). The speed check's first, cold run sometimes misses 100 ms when adding a game. Three runs each with 48 and 24 picker icons drawn first gave the same 76-88 ms, so the icon count is not the cause; the misses are occasional spikes (once 474 ms) that pass on a rerun. The rule in CLAUDE.md: rerun once before treating a miss as real. (Entry 67 fixed the other E8 items.)
- [ ] E4. Consistency pass: one button style, one chip style, one icon size per context, spacing scale. (Done in entry 16: four-letter badges like "SSBU" use smaller text.)
- [x] E5 (log entry 28; `scripts/checks/big-card.js` keeps checking a card with every ready game). Card layout pass: the card looks great with 1 game and with 8.
- [x] E6 (log entry 34). Stats on phones: a game's stats (rank, peak, records) stack one per row at 390 px and push everything else down (seen on Apex, log entry 31). Try two per row, keeping long typed ranks readable.
- [ ] E9. Tile switches animate (under 200 ms, off with prefers-reduced-motion), so changing games on a card feels quick but clear.
- [ ] E10. Designed empty states: a card with no games yet, a picker search with no results, a broken link; each with one clear next step.
- [ ] E11. Dark-mode check of every icon set: list sets whose art vanishes on the dark card and give them the backdrop.
- [ ] E12. "Save as image" in a dark style too, chosen next to the button.

## Fun extras (brainstorm, 2026-12-01, log entry 96)
- [ ] G1. "Surprise me" on the home page: opens a random example card.
- [x] G2 (log entry 97, with C11). "How you match": paste a friend's card link next to yours and see the games you share and any mains in common (the start of C11).
- [ ] G3. A gaming-years line under the name ("Playing since 2015"), worked out from years gaming and today's date.
- [ ] G4. A small celebration when a card is first shared (a short burst in the card's color, off with prefers-reduced-motion).

## Part F: keep this list full
- [ ] F1. Whenever fewer than 20 items are open, spend one round brainstorming new card features, UI ideas and fun extras, and add them to the right part.

## Needs Kevin (do not start alone)
- Deadlock hero list (B17): deadlock-api.com's data API (api.deadlock-api.com/v1/assets, MIT code) is built for apps to use, but its robots.txt disallows everything except its docs, and deadlock.wiki blocks ClaudeBot. Options: Kevin reads the API's docs and decides whether app use is welcome despite robots.txt, or keep Deadlock typed in. Kevin pointed to github.com/deadlock-api/openapi-clients (2026-11-28); those clients call the same api.deadlock-api.com host, whose robots.txt disallows it, so this still needs Kevin's explicit OK to use it despite robots.txt.
- EA games (Apex Legends B14, Battlefield, The Sims...): EA's robots.txt reserves its content against scraping, so their names and art are typed in. Kevin removed EA FC and Madden (2026-11-28). Kevin gave an Apex API key (in `.env` as APEX_API_KEY): see D2.
- Accounts, username search, Supabase, Next.js, any npm package, anything paid, a custom domain.
