// Overwatch 2: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 33), all from OverFast API (MIT), which reads Blizzard's own site:
// - Heroes: 54 with role (Tank, Damage, Support) and subrole (data/overwatch-2/heroes.json); role icons from /roles.
// - Maps: the 38 maps of the six main modes (data/overwatch-2/maps.json).
// - Ranks: its CompetitiveDivision list is bronze, silver, gold, platinum, emerald, diamond, master, grandmaster and
//   "ultimate", and its division filter notes "'grandmaster' includes 'champion'", so the top division is Champion.
//   Every division has tiers 5 to 1 ("lower is better"). Role queue gives each role its own rank.
// - Endorsement level: 1 to 5 (its PlayerEndorsement schema; 0 means no information).
const DIVISIONS = ['bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'champion']
const TIERS = DIVISIONS.map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), divisions: true }))
const rank = (id, label, optional) => ({ id, type: 'rank', label, optional, tiers: TIERS, divisions: ['5', '4', '3', '2', '1'] })
const role = (id, name) => ({ id, name, icon: `assets/icons/overwatch-2/roles/${id}.svg`, mono: true })

export default {
  id: 'overwatch-2',
  mainsLabel: 'Heroes',
  ign: 'Name#1234', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top heroes', source: 'overwatch-2/heroes', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'role', type: 'choice', label: 'Main role', options: [role('tank', 'Tank'), role('damage', 'Damage'), role('support', 'Support'), { id: 'flex', name: 'Flex' }] },
    rank('rank-tank', 'Tank rank', false),
    rank('rank-damage', 'Damage rank', false),
    rank('rank-support', 'Support rank', false),
    { id: 'map', type: 'pick', label: 'Favorite map', source: 'overwatch-2/maps', optional: true },
    rank('rank-open', 'Open Queue rank', true),
    { id: 'endorsement', type: 'number', label: 'Endorsement level', optional: true, min: 1, max: 5, integer: true },
    { id: 'skin', type: 'text', display: 'fav', label: 'Favorite skin', optional: true, max: 40, placeholder: 'The one you always equip' },
    { id: 'style', type: 'chips', label: 'Team style', optional: true, max: 2, options: [
      { id: 'dive', name: 'Dive' }, { id: 'brawl', name: 'Brawl' }, { id: 'poke', name: 'Poke' }, { id: 'flank', name: 'Flanker' },
      { id: 'shotcaller', name: 'Shotcaller' }, { id: 'one-trick', name: 'One-trick' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Mercy mains carry harder than you think' },
  ],
}
