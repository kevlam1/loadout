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
}
