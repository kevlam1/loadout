// Dragon Ball FighterZ: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 50): the 45 characters in Wikipedia's article ("for a total of 45"), the base
// roster, FighterZ Passes 1 to 3 and additional DLC (data/dbfz/characters.json). A team is three fighters, so the
// headline is the team in order: point, mid, anchor. Ranks and assist names were not checked, so they are typed in.
export default {
  id: 'dbfz',
  mainsLabel: 'Team',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'dbfz/characters', max: 3, roles: ['Point', 'Mid', 'Anchor'], headline: true, help: 'Your three, in order' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'assists', type: 'text', display: 'fav', label: 'Assists I run', max: 40, placeholder: 'Which assist for each' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'mixups', name: 'Mix-ups' },
      { id: 'happy-birthday', name: 'Happy birthday hunter' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'Favorite to watch', source: 'dbfz/characters', optional: true, help: 'Who you love to see, even if you don\'t play them' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Anchor is the most important spot' },
  ],
}
