// Rivals of Aether II: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 59), from Wikipedia's article "Rivals of Aether II":
// - Characters: the 18 out on that day, 11 from the first game and 7 new in II (data/rivals-2/characters.json).
//   Burnette (December 1, 2026) and the guest Mina (2027) are left out until they're released. The article's text
//   still says "16 characters, 5 of which are newcomers" (as of April 7, 2026), older than its own list.
// - Mechanics named: shields, grabs and pummels, ledge grabs and ledge attacks, attacks from knockdown, and parries,
//   which "return from the first game".
// - Ranks were not checked, so the rank is typed in.
export default {
  id: 'rivals-2',
  mainsLabel: 'Characters',
  ign: 'Your Steam name',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'rivals-2/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'input', type: 'choice', label: 'I play on', optional: true, options: [
      { id: 'controller', name: 'Controller' }, { id: 'gamecube', name: 'GameCube controller' }, { id: 'keyboard', name: 'Keyboard' }, { id: 'box', name: 'Box controller' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'edgeguarder', name: 'Edgeguarder' }, { id: 'parry', name: 'Parry fiend' },
      { id: 'combo', name: 'Combo player' }, { id: 'zoner', name: 'Zoner' }, { id: 'tech-chaser', name: 'Tech chaser' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'stage', type: 'text', display: 'fav', label: 'Favorite stage', optional: true, max: 40, placeholder: 'The one you always pick' },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing since', optional: true, max: 30, placeholder: 'Rivals 1, the beta or launch' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Parry should come back to every platform fighter' },
  ],
}
