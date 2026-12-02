// Sample cards: made-up players (not real people) that show what a card looks like. The home page's "See an example" buttons open them.
// They use only ready games. The prototype also gave Bob Smash Ultimate, and Mika Smash Melee and Genshin Impact; those
// come back as each game becomes ready (to-do B44, B45, B49). Bob's Street Fighter 6 (log entry 45) and Mika's Tekken 8
// (entry 47) are back.
// scripts/test-samples.mjs checks every sample is a valid card with no warnings.
export const SAMPLES = {
  bob: {
    name: 'Bob',
    bio: 'Support main on the ladder, Ken main in the arcade. Always down for a set.',
    tags: ['Support main', 'Ranked grinder', 'Casual Smash'],
    platforms: ['pc', 'switch'],
    years: 9,
    favorite: 'Super Smash Bros. Melee',
    when: ['evenings', 'weekends'],
    tz: -480,
    voice: 'yes',
    langs: ['English'],
    looking: ['duo'],
    inputs: ['mkb', 'controller'],
    setup: 'Viper V2, Wooting 60HE, Pro Controller',
    games: [
      {
        id: 'lol',
        ign: 'Bob#NA1',
        values: {
          mains: [{ id: 'thresh', role: 'Main' }, { id: 'rakan', role: 'Secondary' }, { id: 'karma', role: 'Pocket' }],
          position: 'support',
          'solo-rank': { tier: 'diamond', division: 2, points: 72 },
          'flex-rank': { tier: 'gold', division: 3, points: 40 },
          'fav-item': 'locket-of-the-iron-solari',
          keystone: 'guardian',
          spell: 'exhaust',
          learning: 'nautilus',
          nemesis: 'blitzcrank',
          mastery: 412000,
          playstyle: ['shotcaller', 'team-player'],
        },
      },
      {
        id: 'valorant',
        ign: 'Bob#1337',
        values: {
          mains: [{ id: 'killjoy', role: 'Main' }, { id: 'sage', role: 'Secondary' }, { id: 'omen', role: 'Pocket' }],
          role: 'sentinel',
          rank: { tier: 'platinum', division: 2, points: 48, peak: { tier: 'diamond', division: 0 } },
          weapon: 'vandal',
          map: 'ascent',
          'worst-map': 'breeze',
          'team-role': ['anchor', 'support'],
        },
      },
      {
        id: 'sf6',
        values: {
          mains: [{ id: 'ken', role: 'Main' }, { id: 'luke', role: 'Secondary' }, { id: 'cammy', role: 'Pocket' }],
          controls: 'classic',
          rank: 'Diamond 2',
          style: ['rushdown'],
        },
      },
      {
        id: 'ssbu',
        ign: 'BOB',
        values: {
          mains: [{ id: 'steve', role: 'Main' }, { id: 'pikachu', role: 'Secondary' }, { id: 'kazuya', role: 'Pocket' }],
          gsp: 'Elite Smash',
          pr: '#12',
          controller: 'pro',
        },
      },
    ],
  },
  mika: {
    name: 'Mika',
    bio: 'Melee lifer and Tekken enjoyer. Genshin on the side for the music and the lore.',
    tags: ['Tournament regular', 'Rushdown', 'Lore nerd'],
    platforms: ['pc'],
    years: 11,
    accent: 'rose',
    fame: ['Top 8 at a regional Melee tournament', 'Reached Emperor in Tekken 8', 'Ran a weekly bracket for two years'],
    games: [
      {
        id: 'valorant',
        ign: 'MikaK#0420',
        values: {
          mains: [{ id: 'jett', role: 'Main' }, { id: 'raze', role: 'Secondary' }, { id: 'neon', role: 'Pocket' }],
          role: 'duelist',
          rank: { tier: 'immortal', division: 0, points: 112, peak: { tier: 'immortal', division: 2 } },
          weapon: 'operator',
          map: 'icebox',
          learning: 'yoru',
          'team-role': ['entry', 'op-main'],
        },
      },
      {
        id: 'tekken-8',
        values: {
          mains: [{ id: 'jin-kazama', role: 'Main' }, { id: 'marshall-law', role: 'Secondary' }, { id: 'reina', role: 'Pocket' }],
          rank: 'Emperor',
          style: ['aggressive', 'mix-up'],
        },
      },
      {
        id: 'ssbm',
        ign: 'MIKA',
        values: {
          mains: [{ id: 'falco', role: 'Main' }, { id: 'marth', role: 'Secondary' }, { id: 'fox', role: 'Pocket' }],
          pr: '#4',
          controller: 'notched',
          tech: 'Shine',
        },
      },
      {
        id: 'genshin',
        values: {
          team: [{ id: 'furina', role: 'Main DPS' }, { id: 'xiangling', role: 'Sub DPS' }, { id: 'nahida', role: 'Support' }],
          element: 'hydro',
          ar: 60,
        },
      },
    ],
  },
  // Four more kinds of player for the example gallery (C8, log entry 92): a gacha collector, a support main in
  // shooters, a cozy player, and a strategy player. All made up.
  sora: {
    name: 'Sora',
    bio: 'Three gacha games, zero regrets. Here for the stories, the soundtracks and the 4-star underdogs.',
    tags: ['Collector', 'Lore nerd'],
    platforms: ['pc', 'mobile'],
    years: 6,
    when: ['late-nights'],
    accent: 'plum',
    games: [
      { id: 'hsr', values: { team: [{ id: 'acheron', role: 'Main DPS' }, { id: 'ruan-mei', role: 'Sub DPS' }, { id: 'fu-xuan', role: 'Sustain' }], path: 'nihility', level: 70, moc: 'Stage 12, 36 stars' } },
      { id: 'genshin', values: { team: [{ id: 'raiden-shogun', role: 'Main DPS' }, { id: 'xiangling', role: 'Sub DPS' }, { id: 'bennett', role: 'Support' }, { id: 'sangonomiya-kokomi', role: 'Sustain' }], element: 'electro', ar: 60 } },
      { id: 'zzz', values: { squad: [{ id: 'ellen' }, { id: 'lycaon' }, { id: 'soukaku' }], level: 55, bangboo: 'Butler' } },
    ],
  },
  dex: {
    name: 'Dex',
    bio: 'Support in every shooter. I call the rotations and I will heal you, even when you push alone.',
    tags: ['Support main', 'Shotcaller'],
    platforms: ['pc'],
    years: 10,
    voice: 'yes',
    inputs: ['mkb'],
    accent: 'blue',
    games: [
      { id: 'overwatch-2', values: { mains: [{ id: 'ana', role: 'Main' }, { id: 'kiriko', role: 'Secondary' }, { id: 'lucio', role: 'Pocket' }], role: 'support', 'rank-support': { tier: 'diamond', division: 2 }, 'rank-tank': { tier: 'gold', division: 0 }, 'rank-damage': { tier: 'platinum', division: 4 } } },
      { id: 'cs2', values: { role: 'igl', premier: 18500, weapon: 'awp' } },
      { id: 'apex', values: { role: 'igl', main: 'Lifeline', rank: 'Diamond IV' } },
    ],
  },
  juno: {
    name: 'Juno',
    bio: 'Cozy games after work. My island has a cafe, my farm has a slime hutch, my Minecraft base has a cat.',
    tags: ['Cozy', 'Decorator'],
    platforms: ['pc', 'switch'],
    years: 15,
    when: ['evenings'],
    looking: ['friends'],
    accent: 'gold',
    games: [
      { id: 'animal-crossing', values: { dreamies: [{ id: 'marshal' }, { id: 'judy' }, { id: 'sherb' }], island: 'Driftwood', fruit: 'peach', hemisphere: 'north' } },
      { id: 'stardew', values: { spouse: 'leah', farm: 'forest', 'farm-name': 'Moss Hollow', perfection: 74, style: ['cozy', 'decorator'] } },
      { id: 'minecraft', values: { mode: 'survival', edition: 'java', mob: 'Axolotl', build: ['cottage'] } },
    ],
  },
  rook: {
    name: 'Rook',
    bio: 'Slow games, long plans. Caro-Kann on the board, Franks on the map, macro in space.',
    tags: ['Positional', 'Ranked grinder'],
    platforms: ['pc'],
    years: 20,
    tz: 60,
    langs: ['English', 'Deutsch'],
    accent: 'rust',
    games: [
      { id: 'chess', values: { mains: [{ id: 'caro-kann-defense' }, { id: 'queens-gambit' }], 'chesscom-rapid': 1850, 'time-control': 'rapid', piece: 'k' } },
      { id: 'aoe2', values: { mains: [{ id: 'franks' }, { id: 'britons' }], 'elo-1v1': 1420, strategy: ['scout-rush'] } },
      { id: 'sc2', values: { race: 'protoss', league: 'Diamond 2', mmr: 4100 } },
    ],
  },
}
