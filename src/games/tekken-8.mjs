// Tekken 8: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 47), from Wikipedia's article:
// - Characters: 43 playable (data/tekken-8/characters.json). Left out by the article's own footnotes: story-only and
//   unplayable bosses and enemies (Angel Jin, Azazel, JACK-7), and Yujiro Hanma, who "will be released in early 2027".
// - Modes named in the article: Arcade Quest, Tekken Ball, Story Mode, Super Ghost Battle; the Heat system.
// - Rank tiers and Prowess were not in the article, so the rank is typed in and Prowess waits for a source.
export default {
  id: 'tekken-8',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'tekken-8/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'move', type: 'text', display: 'fav', label: 'Favorite move', max: 40, placeholder: 'The one you always go for' },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'online', name: 'Online matches' }, { id: 'arcade-quest', name: 'Arcade Quest' }, { id: 'tekken-ball', name: 'Tekken Ball' },
      { id: 'story', name: 'Story Mode' }, { id: 'ghost', name: 'Super Ghost Battle' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'aggressive', name: 'Aggressive' }, { id: 'defensive', name: 'Defensive' }, { id: 'mix-up', name: 'Mix-up merchant' },
      { id: 'heat', name: 'Heat abuser' }, { id: 'punisher', name: 'Punisher' }, { id: 'lab', name: 'Lab rat' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Heat makes the game better' },
  ],
}
