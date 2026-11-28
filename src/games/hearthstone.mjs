// Hearthstone: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 27):
// - Classes: the 11 classes in HearthstoneJSON's collectible cards, each shown with its original hero's art.
// - Ranked tiers were not checked, so the rank is typed in and shown as a stat ("Legend 1200").
// - 8328 collectible cards are too many for a picker grid and its icon budget, so the favorite card is typed in.
export default {
  id: 'hearthstone',
  mainsLabel: 'Classes',
  ign: 'Name#1234', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top classes', source: 'hearthstone/classes', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'Legend 1200', help: 'As the game shows it' },
    { id: 'modes', type: 'chips', label: 'What I play', max: 3, options: [
      { id: 'standard', name: 'Standard' }, { id: 'wild', name: 'Wild' }, { id: 'battlegrounds', name: 'Battlegrounds' },
      { id: 'arena', name: 'Arena' }, { id: 'casual', name: 'Casual' }, { id: 'tavern-brawl', name: 'Tavern Brawl' },
    ] },
    { id: 'archetype', type: 'chips', label: 'Archetype', optional: true, max: 2, options: [
      { id: 'aggro', name: 'Aggro' }, { id: 'midrange', name: 'Midrange' }, { id: 'control', name: 'Control' }, { id: 'combo', name: 'Combo' }, { id: 'tempo', name: 'Tempo' },
    ] },
    { id: 'bg-rating', type: 'number', label: 'Battlegrounds rating', optional: true, min: 0, max: 20000, integer: true },
    { id: 'fav-card', type: 'text', display: 'fav', label: 'Favorite card', optional: true, max: 40, placeholder: 'Leeroy Jenkins' },
    { id: 'deck', type: 'text', display: 'fav', label: 'Go-to deck', optional: true, max: 60, placeholder: 'Big Spell Mage' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Arena is the real skill test' },
  ],
}
