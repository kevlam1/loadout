// Animal Crossing: New Horizons: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 79): 391 villagers with species and icons, and 80 fish with icons, from
// alexislours/ACNHAPI (MIT; archived in 2022, so villagers added after that are missing). Native fruits and
// hemispheres are the game's own (not rechecked).
export default {
  id: 'animal-crossing',
  mainsLabel: 'Villagers',
  ign: 'Your name on the island',
  slots: [
    { id: 'dreamies', type: 'multi-pick', label: 'Dreamie villagers', source: 'animal-crossing/villagers', max: 3, headline: true, help: 'The villagers you love most' },
    { id: 'island', type: 'text', display: 'stat', label: 'Island', max: 20, placeholder: 'Your island\'s name' },
    { id: 'fruit', type: 'choice', label: 'Native fruit', optional: true, options: [
      { id: 'apple', name: 'Apple' }, { id: 'cherry', name: 'Cherry' }, { id: 'orange', name: 'Orange' }, { id: 'peach', name: 'Peach' }, { id: 'pear', name: 'Pear' },
    ] },
    { id: 'hemisphere', type: 'choice', label: 'Hemisphere', optional: true, options: [{ id: 'north', name: 'Northern' }, { id: 'south', name: 'Southern' }] },
    { id: 'fish', type: 'pick', label: 'Favorite fish', source: 'animal-crossing/fish', optional: true },
    { id: 'dream', type: 'text', display: 'fav', label: 'Dream address', optional: true, max: 20, placeholder: 'DA-0000-0000-0000' },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'decorator', name: 'Island designer' }, { id: 'collector', name: 'Museum completer' }, { id: 'turnips', name: 'Turnip trader' },
      { id: 'cozy', name: 'Cozy daily check-ins' }, { id: 'time-travel', name: 'Time traveler' }, { id: 'visitor', name: 'Island hopper' },
    ] },
  ],
}
