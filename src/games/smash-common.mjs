// The slots every Smash game shares (log entry 71). Each game file calls smashGame() with its id and its own extras.
// Rosters come from one Wikipedia table (data/<id>/fighters.json); role is the franchise, so searching "Pokémon" or
// "Fire Emblem" in the picker finds those fighters. PR (a regional power ranking) and tags are typed in.
const CONTROLLERS = [
  { id: 'gamecube', name: 'GameCube controller' }, { id: 'pro', name: 'Pro Controller' }, { id: 'joycon', name: 'Joy-Con' },
  { id: 'box', name: 'Box controller' }, { id: 'n64', name: 'N64 controller' }, { id: 'wii-remote', name: 'Wii Remote' },
]
export function smashGame(id, { rank = null, extras = [], controllers = CONTROLLERS } = {}) {
  return {
    id,
    mainsLabel: 'Fighters',
    ign: 'Your tag',
    slots: [
      { id: 'mains', type: 'multi-pick', label: 'Top fighters', source: `${id}/fighters`, max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
      ...(rank ? [rank] : []),
      { id: 'pr', type: 'text', display: 'stat', label: 'PR', optional: true, max: 30, placeholder: '#12 in your region' },
      { id: 'controller', type: 'choice', label: 'Controller', optional: true, options: controllers },
      ...extras,
      { id: 'stage', type: 'text', display: 'fav', label: 'Favorite stage', optional: true, max: 40, placeholder: 'Battlefield, Final Destination...' },
      { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
        { id: 'aggressive', name: 'Aggressive' }, { id: 'campy', name: 'Campy' }, { id: 'edgeguarder', name: 'Edgeguarder' },
        { id: 'combo', name: 'Combo player' }, { id: 'tech', name: 'Tech skill' }, { id: 'casual', name: 'Couch party' },
      ] },
    ],
  }
}
