// Guilty Gear Strive: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 49), from Wikipedia's article:
// - Characters: 34, the base roster and Season Passes 1 to 5 as its table lists them (data/ggst/characters.json);
//   Lucy Kushinada is the guest. Season Pass 5's Jam and Robo-Ky were announced on March 22, 2026; release dates were
//   not checked.
// - Ranks and floors were not in the article, so the rank is typed in.
// - The soundtrack is part of how Guilty Gear players show who they are, so a favorite song is its own slot (typed).
export default {
  id: 'ggst',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'ggst/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank or floor', max: 30, placeholder: 'As the game shows it' },
    { id: 'song', type: 'text', display: 'fav', label: 'Favorite song', max: 60, placeholder: 'The track you always let play' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'setplay', name: 'Setplay' }, { id: 'footsies', name: 'Footsies' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'lobby', type: 'text', display: 'fav', label: 'Lobby avatar', optional: true, max: 40, placeholder: 'How your avatar looks' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'The music is half the game' },
  ],
}
