// Brawlhalla: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 66), from Wikipedia's article: the 70 legends with their two weapons
// (data/brawlhalla/legends.json; searching a weapon finds its legends) and the 15 weapons. Ranks were not checked, so
// rank is typed in next to elo.
const WEAPONS = ['Axe', 'Blasters', 'Boots', 'Bow', 'Cannon', 'Chakram', 'Gauntlets', 'Greatsword', 'Hammer', 'Katars', 'Lance', 'Orb', 'Scythe', 'Spear', 'Sword']
export default {
  id: 'brawlhalla',
  mainsLabel: 'Legends',
  ign: 'Your Brawlhalla name',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top legends', source: 'brawlhalla/legends', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: '1v1 rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'elo', type: 'number', label: '1v1 elo', optional: true, min: 0, max: 4000 },
    { id: 'rank-2v2', type: 'text', display: 'stat', label: '2v2 rank', optional: true, max: 30, placeholder: 'As the game shows it' },
    { id: 'weapon', type: 'choice', label: 'Favorite weapon', optional: true, options: WEAPONS.map((w) => ({ id: w.toLowerCase(), name: w })) },
    { id: 'skin', type: 'text', display: 'fav', label: 'Favorite skin', optional: true, max: 40, placeholder: 'The one you always wear' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'aggressive', name: 'Aggressive' }, { id: 'edgeguarder', name: 'Edgeguarder' }, { id: 'combo', name: 'Combo player' },
      { id: 'gimps', name: 'Gimp lover' }, { id: 'defensive', name: 'Patient' }, { id: 'unarmed', name: 'Unarmed enjoyer' },
    ] },
  ],
}
