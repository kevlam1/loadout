// Counter-Strike 2: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 39):
// - Weapons (55 guns and knives), agents (63, by side) and skins (2126, names only) from ByMykel's CSGO-API (MIT),
//   pictures from Steam's community CDN (data/cs2/).
// - FACEIT skill levels run from 1 to 10 (FACEIT's support article "FACEIT CS2 Elo and skill levels"); its level
//   icons are not from a checked open source, so the level is a number.
// - The Premier rating and FACEIT Elo are typed in; no map list was checked, so the map is typed in too.
// - The squad roles are how players describe themselves, not a game list.
export default {
  id: 'cs2',
  mainsLabel: 'Role',
  ign: 'Your Steam name', // the in-game name field's hint
  slots: [
    { id: 'role', type: 'choice', label: 'My role', headline: true, options: [
      { id: 'entry', name: 'Entry fragger' }, { id: 'awper', name: 'AWPer' }, { id: 'igl', name: 'In-game leader' },
      { id: 'support', name: 'Support' }, { id: 'lurker', name: 'Lurker' }, { id: 'rifler', name: 'Rifler' },
    ] },
    { id: 'premier', type: 'number', label: 'Premier rating', min: 0, max: 50000, integer: true },
    { id: 'weapon', type: 'pick', label: 'Favorite weapon', source: 'cs2/weapons' },
    { id: 'faceit-level', type: 'number', label: 'FACEIT level', optional: true, min: 1, max: 10, integer: true },
    { id: 'faceit-elo', type: 'number', label: 'FACEIT Elo', optional: true, min: 100, max: 10000, integer: true },
    { id: 'skin', type: 'pick', label: 'Favorite skin', source: 'cs2/skins', optional: true },
    { id: 'agent', type: 'pick', label: 'Favorite agent', source: 'cs2/agents', optional: true },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Where you want to play' },
    { id: 'team', type: 'text', display: 'fav', label: 'Favorite pro team', optional: true, max: 40, placeholder: 'Who you cheer for at Majors' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Eco rounds win games' },
  ],
}
