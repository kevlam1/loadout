// The game catalog: every game Loadout knows, in the order the home page shows them.
// No browser code here, so scripts/test-catalog.mjs can load it in Node.
// status: 'soon' until the game has its own file in src/games/ and is marked 'ready'.
// prototypeLive: the prototype's guess at which games could have live stats. There is no live data any more (no game APIs,
// decided 2026-11-28); it only keeps the home page looking as it did until the catalog is redesigned (to-do A11).

export const CATEGORIES = [
  { id: 'shooters', label: 'Shooters & hero' },
  { id: 'moba-strategy', label: 'MOBA & strategy' },
  { id: 'fighting', label: 'Fighting' },
  { id: 'smash', label: 'Smash Bros' },
  { id: 'racing-sports', label: 'Racing & sports' },
  { id: 'rpg-coop-cozy', label: 'RPG, co-op & cozy' },
]

const game = (id, name, short, color, category, prototypeLive) => ({ id, name, short, color, category, status: 'soon', prototypeLive })

export const GAMES = [
  { ...game('lol', 'League of Legends', 'LoL', '#8a7240', 'moba-strategy', true), status: 'ready' },
  { ...game('valorant', 'Valorant', 'VA', '#b5474f', 'shooters', true), status: 'ready' },
  { ...game('tft', 'TFT', 'TFT', '#4a6a9a', 'moba-strategy', true), status: 'ready' },
  { ...game('chess', 'Chess', '♞', '#6f8a58', 'moba-strategy', true), status: 'ready' },
  { ...game('apex', 'Apex Legends', 'AP', '#a84545', 'shooters', true), status: 'ready' },
  { ...game('marvel-rivals', 'Marvel Rivals', 'MR', '#a84a55', 'shooters', true), status: 'ready' },
  { ...game('deadlock', 'Deadlock', 'DL', '#9a7a3a', 'shooters', false), status: 'ready' },
  { ...game('r6-siege', 'Rainbow Six Siege', 'R6', '#7a7050', 'shooters', false), status: 'ready' },
  { ...game('destiny-2', 'Destiny 2', 'D2', '#6a6f85', 'shooters', true), status: 'ready' },
  { ...game('tf2', 'Team Fortress 2', 'TF2', '#b8693a', 'shooters', true), status: 'ready' },
  { ...game('sf6', 'Street Fighter 6', 'SF6', '#b0503a', 'fighting', false), status: 'ready' },
  { ...game('kof-xv', 'KOF XV', 'KOF', '#4a4f7a', 'fighting', false), status: 'ready' },
  { ...game('tekken-8', 'Tekken 8', 'T8', '#8a3f3f', 'fighting', false), status: 'ready' },
  { ...game('mk1', 'Mortal Kombat 1', 'MK1', '#8a6a30', 'fighting', false), status: 'ready' },
  { ...game('ggst', 'Guilty Gear Strive', 'GG', '#5a4a6a', 'fighting', false), status: 'ready' },
  { ...game('dbfz', 'Dragon Ball FighterZ', 'FZ', '#c07a30', 'fighting', false), status: 'ready' },
  { ...game('gbvsr', 'Granblue Fantasy Versus: Rising', 'GBV', '#4a7a8a', 'fighting', false), status: 'ready' },
  { ...game('fatal-fury-cotw', 'Fatal Fury: City of the Wolves', 'FF', '#8a5a3a', 'fighting', false), status: 'ready' },
  { ...game('vf5-revo', 'Virtua Fighter 5 R.E.V.O.', 'VF', '#5a6a7a', 'fighting', false), status: 'ready' },
  { ...game('uni2', 'Under Night In-Birth II', 'UNI', '#7a4a6a', 'fighting', false), status: 'ready' },
  { ...game('2xko', '2XKO', '2X', '#4a8a7a', 'fighting', false), status: 'ready' },
  { ...game('ssbu', 'Smash Ultimate', 'SSBU', '#a84a3a', 'smash', false), status: 'ready' },
  { ...game('ssbm', 'Smash Melee', 'SSBM', '#5a6aa0', 'smash', false), status: 'ready' },
  { ...game('ssb4', 'Smash 4 (Wii U)', 'SSB4', '#3a7a9a', 'smash', false), status: 'ready' },
  { ...game('ssbb', 'Smash Brawl', 'SSBB', '#7a6a9a', 'smash', false), status: 'ready' },
  { ...game('ssb64', 'Smash 64', '64', '#a07a30', 'smash', false), status: 'ready' },
  { ...game('rocket-league', 'Rocket League', 'RL', '#4a78a8', 'racing-sports', false), status: 'ready' },
  { ...game('mcsr', 'MCSR', 'MC', '#5a8a4a', 'rpg-coop-cozy', true), status: 'ready' },
  { ...game('war-thunder', 'War Thunder', 'WT', '#8a6a4a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('ffxiv', 'FFXIV', 'XIV', '#5a70a8', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('monster-hunter', 'Monster Hunter', 'MH', '#a8683a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('stardew', 'Stardew Valley', 'SV', '#6a9a4a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('uma-musume', 'Uma Musume', 'UM', '#b8607f', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('rivals-2', 'Rivals of Aether 2', 'RoA', '#4a7a9a', 'fighting', false), status: 'ready' },
  { ...game('brawlhalla', 'Brawlhalla', 'BH', '#9a6a3a', 'fighting', false), status: 'ready' },
  { ...game('mvc', 'Marvel vs. Capcom (MVC2 & Collection)', 'MVC', '#a04a50', 'fighting', false), status: 'ready' },
  { ...game('skullgirls', 'Skullgirls', 'SG', '#8a4a7a', 'fighting', false), status: 'ready' },
  { ...game('melty-blood', 'Melty Blood: Type Lumina', 'MB', '#6a5a8a', 'fighting', false), status: 'ready' },
  { ...game('overwatch-2', 'Overwatch 2', 'OW', '#c0763a', 'shooters', false), status: 'ready' },
  { ...game('cs2', 'Counter-Strike 2', 'CS2', '#8a7a4a', 'shooters', true), status: 'ready' },
  { ...game('fortnite', 'Fortnite', 'FN', '#5a6aa8', 'shooters', true), status: 'ready' },
  { ...game('warzone', 'Call of Duty: Warzone', 'WZ', '#5a6a4a', 'shooters', false), status: 'ready' },
  { ...game('halo-infinite', 'Halo Infinite', 'HI', '#4a7a6a', 'shooters', false), status: 'ready' },
  // Renamed 2026-11-28 (log entry 44): splitgate.com now calls the game "SPLITGATE: Arena Reloaded"; the id stays.
  { ...game('splitgate-2', 'Splitgate: Arena Reloaded', 'SG', '#4a80a0', 'shooters', false), status: 'ready' },
  { ...game('dota-2', 'Dota 2', 'DOTA', '#a04a3a', 'moba-strategy', true), status: 'ready' },
  { ...game('smite-2', 'Smite 2', 'SM2', '#a08a3a', 'moba-strategy', false), status: 'ready' },
  { ...game('pokemon-unite', 'Pokémon Unite', 'PU', '#c0883a', 'moba-strategy', false), status: 'ready' },
  { ...game('wild-rift', 'Wild Rift', 'WR', '#4a7a9a', 'moba-strategy', false), status: 'ready' },
  { ...game('clash-royale', 'Clash Royale', 'CR', '#4a68a8', 'moba-strategy', true), status: 'ready' },
  { ...game('brawl-stars', 'Brawl Stars', 'BS', '#c09a3a', 'moba-strategy', true), status: 'ready' },
  { ...game('aoe2', 'Age of Empires II', 'AoE', '#8a7a4a', 'moba-strategy', true), status: 'ready' },
  { ...game('sc2', 'StarCraft II', 'SC2', '#4a6a8a', 'moba-strategy', true), status: 'ready' },
  { ...game('hearthstone', 'Hearthstone', 'HS', '#9a6a3a', 'moba-strategy', false), status: 'ready' },
  { ...game('marvel-snap', 'Marvel Snap', 'SNP', '#7a4a8a', 'moba-strategy', false), status: 'ready' },
  { ...game('pokemon-vgc', 'Pokémon (VGC & Showdown)', 'PKM', '#b0504a', 'moba-strategy', false), status: 'ready' },
  { ...game('mk8dx', 'Mario Kart 8 Deluxe', 'MK8', '#c0503a', 'racing-sports', false), status: 'ready' },
  { ...game('gt7', 'Gran Turismo 7', 'GT7', '#4a5a8a', 'racing-sports', false), status: 'ready' },
  { ...game('genshin', 'Genshin Impact', 'GI', '#5a8a9a', 'rpg-coop-cozy', true), status: 'ready' },
  { ...game('hsr', 'Honkai: Star Rail', 'HSR', '#6a5a9a', 'rpg-coop-cozy', true), status: 'ready' },
  { ...game('zzz', 'Zenless Zone Zero', 'ZZZ', '#a0803a', 'rpg-coop-cozy', true), status: 'ready' },
  { ...game('elden-ring', 'Elden Ring', 'ER', '#8a7a4a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('minecraft', 'Minecraft', 'MINE', '#6a8a4a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('animal-crossing', 'Animal Crossing', 'AC', '#5a9a6a', 'rpg-coop-cozy', false), status: 'ready' },
  { ...game('splatoon-3', 'Splatoon 3', 'SP3', '#a04a8a', 'rpg-coop-cozy', false), status: 'ready' },
]

// Nicknames people type when searching for a game (the search also matches the name, short label and id).
const ALIASES = {
  lol: ['league'], tft: ['teamfight tactics'], 'r6-siege': ['rainbow six', 'siege'], 'destiny-2': ['d2'],
  sf6: ['street fighter'], 'kof-xv': ['king of fighters'], 'tekken-8': ['tekken'], mk1: ['mortal kombat'],
  ggst: ['guilty gear', 'strive'], dbfz: ['dragon ball', 'dbz'], gbvsr: ['granblue'], 'fatal-fury-cotw': ['fatal fury', 'garou'],
  'vf5-revo': ['virtua fighter'], uni2: ['under night', 'unist'], ssbu: ['smash bros ultimate'], ssbm: ['melee'],
  ssb4: ['smash wii u', 'smash 3ds'], ssbb: ['brawl'], 'rocket-league': ['rl'], mcsr: ['minecraft speedrun', 'speedrunning'],
  ffxiv: ['final fantasy xiv', 'ff14'], 'monster-hunter': ['mh', 'mhw', 'mh rise', 'wilds'], stardew: ['sdv'],
  'rivals-2': ['rivals of aether', 'roa2'], mvc: ['marvel vs capcom', 'mvc2', 'umvc3'], 'melty-blood': ['mbtl'],
  'overwatch-2': ['overwatch', 'ow2'], cs2: ['csgo', 'cs go', 'counter strike'],
  warzone: ['cod', 'call of duty'], 'halo-infinite': ['halo'], 'dota-2': ['dota'], 'smite-2': ['smite'],
  'pokemon-unite': ['pokemon', 'unite'], 'wild-rift': ['league mobile', 'lol mobile'], aoe2: ['age of empires', 'aoe'],
  sc2: ['starcraft'], hearthstone: ['hs'], 'marvel-snap': ['snap'], 'splitgate-2': ['splitgate 2', 'splitgate', 'arena reloaded'], 'pokemon-vgc': ['pokemon', 'vgc', 'showdown'],
  mk8dx: ['mario kart', 'mk8'], gt7: ['gran turismo'], genshin: ['gi'],
  hsr: ['honkai', 'star rail'], zzz: ['zenless'], 'elden-ring': ['er'], minecraft: ['mc'], 'animal-crossing': ['acnh'],
  'splatoon-3': ['splatoon'],
}
for (const g of GAMES) g.aliases = ALIASES[g.id] ?? []
export const ALIAS_IDS = Object.keys(ALIASES)

export const gameById = (id) => GAMES.find((g) => g.id === id)
export const gameByName = (name) => GAMES.find((g) => g.name === name)
export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label

// The picture on each game's badge (to-do H1, log entry 103): one familiar pick from that game's own icon set, already
// copied in and credited. Games not listed keep their short letters. FIT marks art that sits inside the colored square
// (weapons, pieces, emblems) instead of filling it.
export const GAME_ICONS = {
  lol: 'lol/champions/ahri.webp', valorant: 'valorant/agents/jett.webp', tft: 'tft/champions/jinx.webp',
  chess: 'chess/pieces/k.svg', 'marvel-rivals': 'marvel-rivals/heroes/spider-man.webp', 'r6-siege': 'r6-siege/operators/ash.webp',
  tf2: 'tf2/classes/heavy.webp', '2xko': 'lol/champions/ekko.webp', ffxiv: 'ffxiv/jobs/warrior.png',
  'monster-hunter': 'monster-hunter/monsters/rathalos.webp', 'overwatch-2': 'overwatch-2/heroes/tracer.webp',
  cs2: 'cs2/weapons/ak-47.webp', 'dota-2': 'dota-2/heroes/pudge.webp', 'pokemon-unite': 'pokemon-unite/pokemon/pikachu.webp',
  'wild-rift': 'wild-rift/champions/jinx.webp', 'clash-royale': 'clash-royale/cards/knight.webp',
  'brawl-stars': 'brawl-stars/brawlers/shelly.webp', aoe2: 'aoe2/civs/britons.webp', hearthstone: 'hearthstone/classes/mage.webp',
  'pokemon-vgc': 'pokemon-vgc/pokemon/charizard.webp', genshin: 'genshin/characters/raiden-shogun.webp',
  hsr: 'hsr/characters/kafka.webp', zzz: 'zzz/agents/ellen.webp', 'elden-ring': 'elden-ring/weapons/moonveil.webp',
  'animal-crossing': 'animal-crossing/villagers/raymond.webp',
}
export const GAME_ICON_FIT = new Set(['chess', 'cs2', 'elden-ring', 'aoe2', 'hearthstone', 'ffxiv', 'clash-royale'])

// Official app icons from each game's Steam store page (log entry 106, 2026-12-02; 32 x 32 JPEGs in assets/icons/games/).
// Kevin chose these over the character pictures above; games not on Steam keep their picture or letters.
export const STEAM_ICONS = ['apex', 'marvel-rivals', 'deadlock', 'r6-siege', 'destiny-2', 'tf2', 'sf6', 'kof-xv', 'tekken-8', 'mk1', 'ggst', 'dbfz', 'gbvsr', 'fatal-fury-cotw', 'vf5-revo', 'uni2', 'rocket-league', 'war-thunder', 'ffxiv', 'monster-hunter', 'uma-musume', 'rivals-2', 'brawlhalla', 'mvc', 'skullgirls', 'melty-blood', 'overwatch-2', 'cs2', 'warzone', 'halo-infinite', 'splitgate-2', 'dota-2', 'smite-2', 'aoe2', 'marvel-snap', 'zzz', 'elden-ring']
for (const id of STEAM_ICONS) { GAME_ICONS[id] = `games/${id}.jpg`; GAME_ICON_FIT.delete(id) }

// Official logos from Simple Icons (CC0, log entry 107) for games not on Steam: white on the game's color.
for (const id of ['lol', 'valorant', 'fortnite']) { GAME_ICONS[id] = `games/${id}.svg`; GAME_ICON_FIT.add(id) }
