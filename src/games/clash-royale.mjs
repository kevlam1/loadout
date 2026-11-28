// Clash Royale: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 22):
// - Cards and evolutions: data/clash-royale/*.json from RoyaleAPI's cr-api-assets images (2026-03) and cr-api-data names
//   (2023-12). Cards newer than that data are named from their file name (nameFromFile).
// - Path of Legends league names and trophy limits were not checked, so the ranked league is typed in (shown as a stat)
//   and trophies allow up to 100,000.
// - Supercell's Fan Content Policy applies (cr-api-assets LICENSE); its disclaimer is in the footer and the credits.
export default {
  id: 'clash-royale',
  mainsLabel: 'Cards',
  ign: '#2PQ8L9V0', // the in-game name field's hint
  slots: [
    // Clash players talk about their win condition, so the roles are Win condition / Support / Spell.
    { id: 'mains', type: 'multi-pick', label: 'Favorite cards', source: 'clash-royale/cards', max: 3, roles: ['Win condition', 'Support', 'Spell'], headline: true },
    { id: 'deck', type: 'multi-pick', label: 'My deck', source: 'clash-royale/cards', max: 8 },
    { id: 'trophies', type: 'number', label: 'Trophies', min: 0, max: 100000, integer: true },
    { id: 'league', type: 'text', display: 'stat', label: 'Path of Legends', optional: true, max: 30, placeholder: 'Ultimate Champion', help: 'As the game shows it' },
    { id: 'evolution', type: 'pick', label: 'Favorite evolution', source: 'clash-royale/evolutions', optional: true },
    { id: 'archetype', type: 'chips', label: 'Archetype', optional: true, max: 2, options: [
      { id: 'beatdown', name: 'Beatdown' }, { id: 'control', name: 'Control' }, { id: 'cycle', name: 'Cycle' }, { id: 'siege', name: 'Siege' },
      { id: 'bait', name: 'Bait' }, { id: 'bridge-spam', name: 'Bridge spam' }, { id: 'split-lane', name: 'Split lane' },
    ] },
    { id: 'nemesis', type: 'pick', label: "Card I can't stand", source: 'clash-royale/cards', optional: true },
    { id: 'clan', type: 'text', display: 'fav', label: 'Clan', optional: true, max: 32, placeholder: 'Clan name' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'The Log is the best card ever made' },
  ],
}
