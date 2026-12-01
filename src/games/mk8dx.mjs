// Mario Kart 8 Deluxe: the slots a player fills in to show who they are.
// Facts (log entry 82): Wikipedia's article names racers in passing but has no full list, so the combo (racer, kart,
// wheels, glider) is typed in. Weight classes and the online VR rating are the game's own (not rechecked).
export default {
  id: 'mk8dx',
  mainsLabel: 'Weight class',
  ign: 'Your Switch name',
  slots: [
    { id: 'weight', type: 'choice', label: 'Weight class', headline: true, options: [{ id: 'light', name: 'Light' }, { id: 'medium', name: 'Medium' }, { id: 'heavy', name: 'Heavy' }] },
    { id: 'combo', type: 'text', display: 'fav', label: 'My combo', max: 60, placeholder: 'Waluigi, Inkstriker, Roller, Cloud Glider' },
    { id: 'vr', type: 'number', label: 'VR rating', optional: true, min: 0, max: 99999 },
    { id: 'track', type: 'text', display: 'fav', label: 'Favorite track', optional: true, max: 40, placeholder: 'Rainbow Road, Mount Wario...' },
    { id: 'item', type: 'text', display: 'fav', label: 'Item I hope for', optional: true, max: 30, placeholder: 'Triple mushrooms' },
    { id: 'style', type: 'chips', label: 'How I race', optional: true, max: 3, options: [
      { id: 'online', name: 'Online grinder' }, { id: 'time-trials', name: 'Time trials' }, { id: 'battle', name: 'Battle mode' },
      { id: 'couch', name: 'Couch party' }, { id: 'frontrunner', name: 'Frontrunner' }, { id: 'bagger', name: 'Bagger' },
    ] },
  ],
}
