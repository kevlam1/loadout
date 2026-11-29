// Elden Ring: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 63): the 10 starting classes, 306 weapons by type and 103 bosses by region, with
// pictures, from the Elden Ring Fan API (base game only; data/elden-ring/). Rune level tops out at 713 and New Game+
// scaling stops at NG+7 (well known; not rechecked). Endings are typed in.
export default {
  id: 'elden-ring',
  mainsLabel: 'Weapons',
  ign: 'Your character name',
  slots: [
    { id: 'weapons', type: 'multi-pick', label: 'My weapons', source: 'elden-ring/weapons', max: 3, roles: ['Main', 'Off-hand', 'Backup'], headline: true },
    { id: 'class', type: 'pick', label: 'Starting class', source: 'elden-ring/classes' },
    { id: 'level', type: 'number', label: 'Rune level', min: 1, max: 713 },
    { id: 'build', type: 'chips', label: 'Build', optional: true, max: 2, options: [
      { id: 'strength', name: 'Strength' }, { id: 'dexterity', name: 'Dexterity' }, { id: 'quality', name: 'Quality' },
      { id: 'intelligence', name: 'Intelligence' }, { id: 'faith', name: 'Faith' }, { id: 'arcane', name: 'Arcane' }, { id: 'bleed', name: 'Bleed' },
    ] },
    { id: 'favorite-boss', type: 'pick', label: 'Favorite boss', source: 'elden-ring/bosses', optional: true },
    { id: 'hated-boss', type: 'pick', label: 'Boss I hate most', source: 'elden-ring/bosses', optional: true },
    { id: 'ng', type: 'number', label: 'New Game+ cycle', optional: true, min: 0, max: 99 },
    { id: 'ending', type: 'text', display: 'fav', label: 'Ending I chose', optional: true, max: 40, placeholder: 'Age of the Stars...' },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'solo', name: 'No summons' }, { id: 'spirit-ashes', name: 'Spirit ashes' }, { id: 'co-op', name: 'Co-op helper' },
      { id: 'invader', name: 'Invader' }, { id: 'hitless', name: 'Hitless runs' }, { id: 'explorer', name: 'Explorer' },
    ] },
  ],
}
