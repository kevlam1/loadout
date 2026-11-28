// Granblue Fantasy Versus: Rising: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 53): 41 characters from two Wikipedia articles, the 25 of the first game (which all
// return in Rising) plus Rising's 4 new base characters and 12 DLC (data/gbvsr/characters.json), grouped by where they
// came from. Ranks were not checked, so the rank is typed in.
export default {
  id: 'gbvsr',
  mainsLabel: 'Characters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top characters', source: 'gbvsr/characters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'footsies', name: 'Footsies' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'skybound', type: 'text', display: 'fav', label: 'Favorite Skybound Art', optional: true, max: 40, placeholder: 'Whose, and which one' },
    { id: 'rpg', type: 'choice', label: 'Also play the Granblue Fantasy RPG?', optional: true, options: [{ id: 'yes', name: 'Yes' }, { id: 'no', name: 'No' }, { id: 'used-to', name: 'I used to' }] },
    { id: 'favorite', type: 'pick', label: 'Favorite character in the story', source: 'gbvsr/characters', optional: true },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Lowain is top tier' },
  ],
}
