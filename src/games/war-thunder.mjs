// War Thunder: the slots a player fills in to show who they are.
// Facts (log entry 77): the ten playable nations and the three battle modes (Arcade, Realistic, Simulator) are the
// game's own (not rechecked against a source). Nothing was copied; vehicles and battle rating are typed in.
const NATIONS = ['USA', 'Germany', 'USSR', 'Great Britain', 'Japan', 'China', 'Italy', 'France', 'Sweden', 'Israel']
export default {
  id: 'war-thunder',
  mainsLabel: 'Nations',
  ign: 'Your War Thunder name',
  slots: [
    { id: 'nation', type: 'choice', label: 'Main nation', headline: true, options: NATIONS.map((n) => ({ id: n.toLowerCase().replace(/\s+/g, '-'), name: n })) },
    { id: 'nations', type: 'chips', label: 'Other nations I grind', optional: true, max: 3, options: NATIONS.map((n) => ({ id: n.toLowerCase().replace(/\s+/g, '-'), name: n })) },
    { id: 'mode', type: 'choice', label: 'Mode', options: [{ id: 'ab', name: 'Arcade' }, { id: 'rb', name: 'Realistic' }, { id: 'sb', name: 'Simulator' }] },
    { id: 'br', type: 'text', display: 'stat', label: 'Top battle rating', optional: true, max: 10, placeholder: '11.7' },
    { id: 'ground', type: 'text', display: 'fav', label: 'Favorite ground vehicle', optional: true, max: 40, placeholder: 'Leopard 2A6, T-80U...' },
    { id: 'air', type: 'text', display: 'fav', label: 'Favorite aircraft', optional: true, max: 40, placeholder: 'Spitfire, F-14...' },
    { id: 'naval', type: 'text', display: 'fav', label: 'Favorite ship', optional: true, max: 40, placeholder: 'If you sail at all' },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 2, options: [
      { id: 'tanker', name: 'Tanker' }, { id: 'pilot', name: 'Pilot' }, { id: 'naval', name: 'Captain' }, { id: 'grinder', name: 'Grinder' },
      { id: 'top-tier', name: 'Top tier' }, { id: 'low-tier', name: 'Low tier enjoyer' },
    ] },
  ],
}
