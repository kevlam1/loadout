// Monster Hunter: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 74): the 14 weapon types with MIT icons (data/monster-hunter/weapons.json) and
// 256 large monsters across the series with icons (data/monster-hunter/monsters.json). Players show off monsters as
// much as weapons, so the headline is the top 3 monsters, with the monster they hate next to it.
export default {
  id: 'monster-hunter',
  mainsLabel: 'Monsters',
  ign: 'Hunter name',
  slots: [
    { id: 'monsters', type: 'multi-pick', label: 'Favorite monsters', source: 'monster-hunter/monsters', max: 3, roles: ['Favorite', 'Runner-up', 'Also love'], headline: true },
    { id: 'weapon', type: 'pick', label: 'Main weapon', source: 'monster-hunter/weapons' },
    { id: 'game', type: 'choice', label: 'Where I hunt', options: [
      { id: 'wilds', name: 'Wilds' }, { id: 'rise', name: 'Rise and Sunbreak' }, { id: 'world', name: 'World and Iceborne' },
      { id: 'gu', name: 'Generations Ultimate' }, { id: '4u', name: '4 Ultimate' }, { id: 'older', name: 'Older ones' },
    ] },
    { id: 'hr', type: 'number', label: 'Hunter Rank', optional: true, min: 1, max: 999 },
    { id: 'second-weapon', type: 'pick', label: 'Second weapon', source: 'monster-hunter/weapons', optional: true },
    { id: 'hated', type: 'pick', label: 'Monster I hate', source: 'monster-hunter/monsters', optional: true },
    { id: 'palico', type: 'text', display: 'fav', label: 'Palico\'s name', optional: true, max: 30, placeholder: 'Your cat' },
    { id: 'style', type: 'chips', label: 'How I hunt', optional: true, max: 3, options: [
      { id: 'solo', name: 'Solo' }, { id: 'sos', name: 'SOS helper' }, { id: 'speedrun', name: 'Speedrunner' },
      { id: 'fashion', name: 'Fashion hunter' }, { id: 'completionist', name: 'Completionist' }, { id: 'carted', name: 'Carts a lot' },
    ] },
  ],
}
