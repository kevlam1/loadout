// Melty Blood: Type Lumina: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 70), from Wikipedia's article: 22 fighters, 14 at launch and 8 free DLC
// (data/melty-blood/characters.json). Twi-Lumina's three are left out until it is out. Ranks were not checked.
export default {
  id: 'melty-blood',
  mainsLabel: 'Characters',
  ign: 'Your name online',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'melty-blood/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'shield', name: 'Shield counter fiend' },
      { id: 'combo', name: 'Combo player' }, { id: 'mixups', name: 'Mix-ups' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'Favorite in the story', source: 'melty-blood/characters', optional: true },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing since', optional: true, max: 30, placeholder: 'Actress Again, Lumina...' },
  ],
}
