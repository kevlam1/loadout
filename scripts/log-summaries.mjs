// The one-sentence summary shown for each section of log.md on the logs page (logs/index.html).
// Keys are the section numbers in log.md, plus 'misread' and 'decisions' for the two lists at the end.
// scripts/make-logs-page.mjs reads these, and stops with a message if a numbered section has none.
// Written in my voice. When Claude did the fixing or finding, the sentence says so.
export const SUMMARIES = {
  1: 'I replaced my empty IntelliJ folder with my GitHub repo, fixed the 404 on my main URL, and set up CLAUDE.md, this log and the logs page, after Claude checked that my Riot development key cannot run a public site.',
  2: 'I dropped the Riot API for typed-in ranks plus champion and agent lists from community data, after Claude checked those lists and Riot\'s fan policy, and let Claude push to main after each big prompt.',
  3: 'I planned for Claude to build features on its own, starting with a card I build in my browser and share by link, since real accounts need setup and approvals from me.',
  4: 'I had Claude fill the to-do list with 90 items, one per game for all 70 games plus the card features, so it can work through them overnight.',
  5: 'I told Claude to think bigger about how players express themselves in each game and to use free icon sets, so it moved my FFXIV icons in and packed the to-do list with ideas for every game.',
  6: 'Claude moved my 70-game list into its own file with an id for each game and built a reusable headless Chrome checker, with screenshots that came out identical before and after.',
  7: 'Claude copied all 173 League champions and 30 Valorant agents into the repo with icons shrunk to about 3 KB each, after checking the champion list against Riot\'s own.',
  8: 'Claude built the slot system every game will use (rank, picks, top 3 with roles, choices, tags, text, numbers) with a strict checker for shared links, and its tests caught all six bugs it planted on purpose.',
  9: 'Claude built the card and its shareable link, which keeps the card out of server logs and drops broken pieces instead of breaking, and fixed a test that had let one planted bug through.',
  10: 'Claude gave League 13 slots and Valorant 10 (ranks from official sources, items, keystones, weapons, maps and more, with 400 icons) and fixed three icon problems its own design review found.',
  11: 'Claude made card links open a real card on the page, turned Bob and Mika into sample cards, added in-game names, and fixed four layout problems its design review found.',
  12: 'Claude built the card editor with searchable icon pickers, a live preview and a saved draft, replaced the mock login, and fixed a squeezed name on phones before pushing.',
  13: 'Claude made copying a card link work even when the clipboard is blocked, added a phone share button and the link length, and replaced the false "Live stats" labels.',
  14: 'Claude added a footer with Riot\'s required disclaimer, a credits page built from the credits file, and a test that fails if a new icon source is not credited.',
  15: 'Claude added a light and dark mode button that remembers my choice, follows my system setting until I click it, and never flashes the wrong theme on load.',
  16: 'Claude finished the foundation: ready games lead the grid and open the editor with that game added, search understands nicknames like "ff14", and CLAUDE.md got slimmer.',
  17: 'Claude made TFT the third ready game, with Set 17 champions as Carry, Tank and Flex, traits, ranks, Little Legends and comps, after checking the tiers with Riot and untangling messy data.',
  18: 'Claude made Wild Rift ready with its own roster (including Norra), lanes and Sovereign rank from Riot\'s pages, and fixed the editor losing your place in the search after each pick.',
  19: 'Claude made Dota 2 ready with heroes, positions, medals with stars, items and attributes, using OpenDota\'s open data when Valve\'s own pages could not be read.',
  20: 'Smite 2 got blocked because its only data source is an internal API, so Claude moved on and made Pokémon Unite ready, including a slot for the game ending in March 2027.',
  21: 'In the first polish round Claude timed 12 actions, made adding a game about twice as fast with lazy pickers and early downloads, and made new games scroll into view on phones.',
  22: 'Claude made Clash Royale ready with win conditions, a full deck of 8, evolutions and trophies, and added Supercell\'s fan content disclaimer to the footer with a test.',
  23: 'Claude made Brawl Stars ready with brawlers, classes, trophies, ranked leagues and modes, confirming the rank order by lining up the game\'s own numbered icons.',
  24: 'Claude made Chess ready with favorite openings as White and Black, ratings, FIDE titles from FIDE\'s handbook and an MIT piece set, and made text-only pickers show full names.',
  25: 'Claude made Age of Empires II ready with all 56 civilizations and their crests, ratings and strategies, leaving out a favorite unit until its names can be trusted.',
  26: 'Claude made StarCraft II ready with races from Blizzard\'s own code, typed leagues and builds, and let a game\'s headline be a choice like a race, shown with the game\'s badge.',
  misread: 'Where the AI misunderstood me or I had to steer it back.',
  decisions: 'The choices I made and the ideas I dropped, with the reasons.',
}
