// Under Night In-Birth II Sys:Celes: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 56), from Wikipedia's series article "Under Night In-Birth":
// - Characters: the 27 it lists (its text says 28 but names no 28th), grouped as Original and Exe:Late, New in II,
//   and the two guests (data/uni2/characters.json).
// - Mechanics named: the Grind Grid (GRD) and Vorpal, Veil Off, Creeping Edge, Infinite Worth.
// - Ranks were not checked, so the rank is typed in.
export default {
  id: 'uni2',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'uni2/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grd', name: 'GRD manager' },
      { id: 'creeping-edge', name: 'Creeping Edge fan' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'Favorite character in the story', source: 'uni2/characters', optional: true },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing since', optional: true, max: 30, placeholder: 'Exe:Late, [st], [cl-r] or II' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'The GRD system is genius' },
  ],
}
