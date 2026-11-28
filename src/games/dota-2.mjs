// Dota 2: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 19):
// - Medals: Valve's own pages load their text with scripts and the community wikis refused automated reads, so the
//   source is OpenDota (MIT), which tracks Dota ranks: src/lang/en-US.json names rank_tier_1..8 Herald, Guardian,
//   Crusader, Archon, Legend, Ancient, Divine, Immortal, and its icon set has 1-5 stars (medals 1-7) and none for
//   Immortal, which has a leaderboard place instead (its own number slot). Medal icons: odota/web rank_icon_1..8.
// - Attributes: the heroes' primary_attr values in dotaconstants are str, agi, int and all. "Universal" for "all" is
//   the common name, not checked against Valve, so the option says "Universal (all attributes)".
// - Positions 1 to 5 are the community's names for the five roles; not checked against Valve, written as plain labels.
// - Heroes and items: data/dota-2/*.json from dotaconstants (MIT).
const medal = (id, name, divisions) => ({ id, name, divisions, icon: `assets/icons/dota-2/ranks/${id}.webp` })
const MEDALS = [
  medal('herald', 'Herald', true), medal('guardian', 'Guardian', true), medal('crusader', 'Crusader', true), medal('archon', 'Archon', true),
  medal('legend', 'Legend', true), medal('ancient', 'Ancient', true), medal('divine', 'Divine', true), medal('immortal', 'Immortal', false),
]
const POSITIONS = [
  { id: 'pos-1', name: 'Carry (Pos 1)' }, { id: 'pos-2', name: 'Mid (Pos 2)' }, { id: 'pos-3', name: 'Offlane (Pos 3)' },
  { id: 'pos-4', name: 'Soft Support (Pos 4)' }, { id: 'pos-5', name: 'Hard Support (Pos 5)' }, { id: 'fill', name: 'Fill' },
]

export default {
  id: 'dota-2',
  mainsLabel: 'Heroes',
  ign: 'Your Steam name', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top heroes', source: 'dota-2/heroes', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'position', type: 'choice', label: 'Main position', options: POSITIONS },
    // The division is the medal's stars, 1 to 5, written the way players say it ("Ancient 1"); Immortal has none
    // (its leaderboard place is below).
    { id: 'medal', type: 'rank', label: 'Ranked medal', help: 'The number is your stars', tiers: MEDALS, divisions: ['1', '2', '3', '4', '5'] },
    { id: 'leaderboard', type: 'number', label: 'Immortal leaderboard place', optional: true, min: 1, max: 100000, integer: true, help: 'Only for Immortal' },
    { id: 'attribute', type: 'choice', label: 'Favorite attribute', optional: true, options: [
      { id: 'str', name: 'Strength' }, { id: 'agi', name: 'Agility' }, { id: 'int', name: 'Intelligence' }, { id: 'all', name: 'Universal (all attributes)' },
    ] },
    { id: 'fav-item', type: 'pick', label: 'Favorite item', source: 'dota-2/items', optional: true },
    { id: 'learning', type: 'pick', label: "Hero I'm learning", source: 'dota-2/heroes', optional: true },
    { id: 'nemesis', type: 'pick', label: "Hero I can't stand", source: 'dota-2/heroes', optional: true },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'farmer', name: 'Farmer' }, { id: 'fighter', name: 'Early fighter' }, { id: 'ganker', name: 'Ganker' }, { id: 'warder', name: 'Ward master' },
      { id: 'shotcaller', name: 'Shotcaller' }, { id: 'stacker', name: 'Stacker' }, { id: 'turbo', name: 'Turbo player' }, { id: 'one-trick', name: 'One-trick' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Pos 5 is the hardest role' },
  ],
}
