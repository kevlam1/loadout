// Rainbow Six Siege: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 36):
// - Operators: marcopixel/r6operators (MIT), 38 attackers and 38 defenders up to Denari (its last update, 2025-09-14),
//   in two lists so each picker only offers its own side (data/r6-siege/attackers.json, defenders.json).
// - Nothing is copied from Ubisoft's site: its terms forbid "Data scraping or mining our Services".
// - The rank tiers and maps were not checked against a source, so the rank and favorite map are typed in.
// - The squad roles are how players describe themselves, not a game list.
export default {
  id: 'r6-siege',
  mainsLabel: 'Operators',
  ign: 'Your Ubisoft name', // the in-game name field's hint
  slots: [
    { id: 'attackers', type: 'multi-pick', label: 'Top attackers', source: 'r6-siege/attackers', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'defenders', type: 'multi-pick', label: 'Top defenders', source: 'r6-siege/defenders', max: 3, roles: ['Main', 'Secondary', 'Pocket'] },
    { id: 'role', type: 'choice', label: 'My role', options: [
      { id: 'entry', name: 'Entry fragger' }, { id: 'support', name: 'Support' }, { id: 'anchor', name: 'Anchor' },
      { id: 'roamer', name: 'Roamer' }, { id: 'igl', name: 'In-game leader' }, { id: 'flex', name: 'Flex' },
    ] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'As the game shows it' },
    { id: 'peak', type: 'text', display: 'stat', label: 'Peak rank', optional: true, max: 30, placeholder: 'Your best ever' },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Where you love to play' },
    { id: 'gun', type: 'text', display: 'fav', label: 'Favorite gun', optional: true, max: 30, placeholder: 'What you always pick' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'droner', name: 'Droner' }, { id: 'hard-breacher', name: 'Hard breacher' }, { id: 'spawn-peeker', name: 'Spawn peeker' },
      { id: 'flanker', name: 'Flanker' }, { id: 'utility', name: 'Utility first' }, { id: 'clutch', name: 'Clutch player' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Shields are fine actually' },
  ],
}
