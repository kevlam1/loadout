// Street Fighter 6: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 45), from Wikipedia's article (Capcom's site refuses automated requests):
// - Characters: the base roster of 18 and Seasons 1 to 4, 34 names (data/sf6/characters.json), grouped by season.
// - Control types: "classic" (six buttons), "modern" (four buttons, special moves on one button) and "dynamic"
//   (offline only).
// - Modes: Fighting Ground, World Tour and Battle Hub. Drive Impact is named in the article.
// - League ranks were not in the article, so the rank is typed in; MR is a number.
export default {
  id: 'sf6',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'sf6/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'controls', type: 'choice', label: 'Controls', options: [{ id: 'classic', name: 'Classic' }, { id: 'modern', name: 'Modern' }, { id: 'dynamic', name: 'Dynamic' }] },
    { id: 'rank', type: 'text', display: 'stat', label: 'League rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'mr', type: 'number', label: 'Master Rate (MR)', optional: true, min: 0, max: 5000, integer: true },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'fighting-ground', name: 'Fighting Ground' }, { id: 'world-tour', name: 'World Tour' }, { id: 'battle-hub', name: 'Battle Hub' },
    ] },
    { id: 'drive', type: 'text', display: 'fav', label: 'Favorite Drive move', optional: true, max: 30, placeholder: 'Drive Impact' },
    { id: 'avatar', type: 'text', display: 'fav', label: 'World Tour avatar', optional: true, max: 30, placeholder: 'Your avatar\'s name' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'footsies', name: 'Footsies' }, { id: 'turtle', name: 'Turtle' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Modern controls are real controls' },
  ],
}
