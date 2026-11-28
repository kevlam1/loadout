// Fatal Fury: City of the Wolves: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 54), from Wikipedia's article:
// - Characters: 17 in the base roster and 18 DLC (data/fatal-fury-cotw/characters.json); guests flagged.
// - Controls: "Arcade Style" (traditional) and "Smart Style" (simplified).
// - Mechanics named: the Rev System and the Selective Potential Gear (S.P.G.), Just Defense.
// - Ranks were not checked, so the rank is typed in.
export default {
  id: 'fatal-fury-cotw',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'fatal-fury-cotw/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'controls', type: 'choice', label: 'Controls', options: [{ id: 'arcade', name: 'Arcade Style' }, { id: 'smart', name: 'Smart Style' }] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'just-defense', name: 'Just Defense reader' }, { id: 'rev', name: 'Rev pressure' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'All-time favorite fighter', source: 'fatal-fury-cotw/characters', optional: true },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Smart Style is fine' },
  ],
}
