// Virtua Fighter 5 R.E.V.O.: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 55), from Wikipedia's Virtua Fighter 5 article:
// - Characters: 20 (the 17 at launch, Dural, DLC in R.E.V.O., and 2 added in R); data/vf5-revo/characters.json.
// - R.E.V.O. brought rollback netcode; its console version adds a "World Stage" single-player mode.
// - Ranks were not checked, so the rank is typed in.
export default {
  id: 'vf5-revo',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'vf5-revo/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'striker', name: 'Striker' }, { id: 'thrower', name: 'Thrower' }, { id: 'evader', name: 'Evade and punish' },
      { id: 'pressure', name: 'Frame pressure' }, { id: 'lab', name: 'Lab rat' },
    ] },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 2, options: [
      { id: 'online', name: 'Online matches' }, { id: 'world-stage', name: 'World Stage' }, { id: 'arcade', name: 'Arcade cabinets' }, { id: 'offline', name: 'Offline locals' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing Virtua Fighter since', optional: true, max: 30, placeholder: 'A year or a version' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'VF is the purest 3D fighter' },
  ],
}
