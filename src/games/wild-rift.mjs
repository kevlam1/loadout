// League of Legends: Wild Rift: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 18):
// - Tiers: Riot support "Ranked Overview" (Wild Rift, April 13, 2026): IRON, BRONZE, SILVER, GOLD, PLATINUM, EMERALD,
//   DIAMOND, MASTER, GRANDMASTER, CHALLENGER, SOVEREIGN; "Diamond and below are further subdivided into four divisions".
//   Progress is counted in Ranked Marks ("Ranked Marks" article). The two articles disagree on Master and Grandmaster
//   (three divisions in the newer one, none in the older one), so those tiers have no divisions here and are told apart
//   by Marks. There is no confirmed source for Wild Rift's rank emblems, so the tiers have no icons (League's PC
//   emblems would be wrong: Sovereign doesn't exist there).
// - Positions: Riot support "Preferred Positions" (Wild Rift): Solo / Baron Lane, Jungle, Mid, Duo / Dragon Lane,
//   Support. Baron and Dragon lanes are the same places as League's top and bottom, so League's position icons fit.
// - Champions: the official Wild Rift champions page (data/wild-rift/champions.json, 143, Norra is Wild Rift only).
const tier = (id, name, divisions) => ({ id, name, divisions })
const TIERS = [
  tier('iron', 'Iron', true), tier('bronze', 'Bronze', true), tier('silver', 'Silver', true), tier('gold', 'Gold', true),
  tier('platinum', 'Platinum', true), tier('emerald', 'Emerald', true), tier('diamond', 'Diamond', true),
  tier('master', 'Master', false), tier('grandmaster', 'Grandmaster', false), tier('challenger', 'Challenger', false),
  tier('sovereign', 'Sovereign', false),
]
const pos = (id, name, icon) => ({ id, name, icon: `assets/icons/lol/positions/${icon}.webp` })
const POSITIONS = [pos('baron', 'Baron Lane', 'top'), pos('jungle', 'Jungle', 'jungle'), pos('mid', 'Mid', 'middle'), pos('dragon', 'Dragon Lane', 'bottom'), pos('support', 'Support', 'utility'), pos('fill', 'Fill', 'fill')]

export default {
  id: 'wild-rift',
  mainsLabel: 'Champions',
  ign: 'Name#TAG', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top champions', source: 'wild-rift/champions', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'position', type: 'choice', label: 'Main lane', options: POSITIONS },
    { id: 'rank', type: 'rank', label: 'Ranked', tiers: TIERS, divisions: ['IV', 'III', 'II', 'I'], points: { label: 'Marks', max: 9999 } },
    { id: 'second-position', type: 'choice', label: 'Second lane', optional: true, options: POSITIONS.filter((p) => p.id !== 'fill') },
    { id: 'learning', type: 'pick', label: "Champion I'm learning", source: 'wild-rift/champions', optional: true },
    { id: 'nemesis', type: 'pick', label: "Champion I can't stand", source: 'wild-rift/champions', optional: true },
    { id: 'pc-too', type: 'choice', label: 'Also play League on PC?', optional: true, options: [{ id: 'yes', name: 'Yes, both' }, { id: 'mobile-only', name: 'Mobile only' }, { id: 'used-to', name: 'Used to' }] },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'aggressive', name: 'Aggressive' }, { id: 'roamer', name: 'Roamer' }, { id: 'farmer', name: 'Farmer' },
      { id: 'shotcaller', name: 'Shotcaller' }, { id: 'one-trick', name: 'One-trick' }, { id: 'team-player', name: 'Team player' },
      { id: 'on-the-go', name: 'Plays on the go' }, { id: 'tilt-proof', name: 'Tilt-proof' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Wild Rift Baron fights are better than PC' },
  ],
}
