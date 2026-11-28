// Team Fortress 2: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 38):
// - Classes: the nine linked from teamfortress.com, with their emblems from the official TF2 wiki (data/tf2/classes.json).
// - Competitive formats: the wiki's "Competitive play" page: "3 main competitive formats in TF2 - 6v6 (commonly referred
//   to as '6s'), Highlander ... and Prolander (also known as 7v7). Other formats ... include 4v4, Ultiduo, and Bball".
// - Weapons, maps and hats are typed in (no checked list yet).
export default {
  id: 'tf2',
  mainsLabel: 'Classes',
  ign: 'Your Steam name', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top classes', source: 'tf2/classes', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'format', type: 'choice', label: 'Format I play', options: [
      { id: 'casual', name: 'Casual' }, { id: 'sixes', name: '6v6 (6s)' }, { id: 'highlander', name: 'Highlander' },
      { id: 'prolander', name: 'Prolander' }, { id: 'fours', name: '4v4' }, { id: 'ultiduo', name: 'Ultiduo' }, { id: 'bball', name: 'Bball' },
    ] },
    { id: 'weapon', type: 'text', display: 'fav', label: 'Favorite weapon', max: 40, placeholder: 'The one in your loadout every time' },
    { id: 'hours', type: 'number', label: 'Time played', optional: true, min: 0, max: 100000, integer: true, unit: 'hours' },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'The one you never skip' },
    { id: 'hat', type: 'text', display: 'fav', label: 'Hat I flex', optional: true, max: 40, placeholder: 'Unusual or not' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'pubstomper', name: 'Pubstomper' }, { id: 'trader', name: 'Trader' }, { id: 'jumper', name: 'Rocket and sticky jumper' },
      { id: 'mvm', name: 'Mann vs. Machine' }, { id: 'trickstabber', name: 'Trickstabber' }, { id: 'fashion', name: 'Fashion' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Pyro takes more skill than you think' },
  ],
}
