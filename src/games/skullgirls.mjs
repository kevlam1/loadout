// Skullgirls: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 69), from Wikipedia's article: 18 fighters (data/skullgirls/characters.json). A
// team is one, two or three fighters (a solo fighter has more health and damage), and players pick custom assists.
export default {
  id: 'skullgirls',
  mainsLabel: 'Team',
  ign: 'Your name online',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'skullgirls/characters', max: 3, roles: ['Point', 'Mid', 'Anchor'], headline: true, help: 'One, two or three, in order' },
    { id: 'size', type: 'choice', label: 'Team size', options: [{ id: 'solo', name: 'Solo' }, { id: 'duo', name: 'Duo' }, { id: 'trio', name: 'Trio' }] },
    { id: 'assists', type: 'text', display: 'fav', label: 'Assists I run', optional: true, max: 40, placeholder: 'Which move for each' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'resets', name: 'Reset player' },
      { id: 'grappler', name: 'Grappler' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'Favorite in the story', source: 'skullgirls/characters', optional: true },
  ],
}
