// Stardew Valley: the slots a player fills in to show who they are.
// Facts (log entry 78): the twelve marriage candidates, Krobus as a roommate, and the eight farm maps are the game's own
// as of 1.6 (not rechecked against a source). Nothing was copied, so there are no portraits.
const SPOUSES = ['Abigail', 'Emily', 'Haley', 'Leah', 'Maru', 'Penny', 'Alex', 'Elliott', 'Harvey', 'Sam', 'Sebastian', 'Shane', 'Krobus (roommate)', 'Still single']
const FARMS = ['Standard', 'Riverland', 'Forest', 'Hill-top', 'Wilderness', 'Four Corners', 'Beach', 'Meadowlands']
const opt = (name) => ({ id: name.toLowerCase().replace(/\(.*\)/, '').trim().replace(/[^a-z]+/g, '-'), name })
export default {
  id: 'stardew',
  mainsLabel: 'Spouse',
  ign: 'Farmer name',
  slots: [
    { id: 'spouse', type: 'choice', label: 'Spouse', headline: true, options: SPOUSES.map(opt) },
    { id: 'farm', type: 'choice', label: 'Farm map', options: FARMS.map(opt) },
    { id: 'farm-name', type: 'text', display: 'fav', label: 'Farm name', optional: true, max: 30, placeholder: 'Your farm' },
    { id: 'villager', type: 'text', display: 'fav', label: 'Favorite villager', optional: true, max: 30, placeholder: 'Linus, Willy, Lewis...' },
    { id: 'crop', type: 'text', display: 'fav', label: 'Favorite crop', optional: true, max: 30, placeholder: 'Ancient fruit, starfruit...' },
    { id: 'perfection', type: 'number', label: 'Perfection', optional: true, min: 0, max: 100, unit: '%' },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'min-max', name: 'Min-maxer' }, { id: 'cozy', name: 'Cozy and slow' }, { id: 'decorator', name: 'Decorator' },
      { id: 'co-op', name: 'Co-op farm' }, { id: 'mines', name: 'Mines and combat' }, { id: 'fishing', name: 'Fishing' }, { id: 'modded', name: 'Modded' },
    ] },
  ],
}
