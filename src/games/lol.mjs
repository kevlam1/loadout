// League of Legends: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 10):
// - Tiers: Riot's support article "Ranked Tiers, Divisions, and Queues" (support.riotgames.com, May 7, 2026): ten tiers,
//   Iron, Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster, Challenger; "Tiers Iron through Diamond
//   each have four divisions". The article states no LP maximum, so points allow up to 9999.
// - Positions: the game client's position icons (top, jungle, middle, bottom, utility, fill) on CommunityDragon.
// - Champions, items, keystones and spells: data/lol/*.json (scripts/fetch-data.mjs).
const RANK_ICON = (id) => `assets/icons/lol/ranks/${id}.webp`
const tier = (id, name, divisions) => ({ id, name, divisions, icon: RANK_ICON(id) })
const TIERS = [
  tier('iron', 'Iron', true), tier('bronze', 'Bronze', true), tier('silver', 'Silver', true), tier('gold', 'Gold', true),
  tier('platinum', 'Platinum', true), tier('emerald', 'Emerald', true), tier('diamond', 'Diamond', true),
  tier('master', 'Master', false), tier('grandmaster', 'Grandmaster', false), tier('challenger', 'Challenger', false),
]
const rank = (id, label, optional) => ({ id, type: 'rank', label, optional, tiers: TIERS, divisions: ['IV', 'III', 'II', 'I'], points: { label: 'LP', max: 9999 } })
const POSITIONS = [
  { id: 'top', name: 'Top', icon: 'assets/icons/lol/positions/top.webp' },
  { id: 'jungle', name: 'Jungle', icon: 'assets/icons/lol/positions/jungle.webp' },
  { id: 'mid', name: 'Mid', icon: 'assets/icons/lol/positions/middle.webp' },
  { id: 'bot', name: 'Bot', icon: 'assets/icons/lol/positions/bottom.webp' },
  { id: 'support', name: 'Support', icon: 'assets/icons/lol/positions/utility.webp' },
  { id: 'fill', name: 'Fill', icon: 'assets/icons/lol/positions/fill.webp' },
]

export default {
  id: 'lol',
  mainsLabel: 'Champions',
  ign: 'Name#TAG', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top champions', source: 'lol/champions', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'position', type: 'choice', label: 'Main role', options: POSITIONS },
    rank('solo-rank', 'Ranked Solo/Duo', false),
    { id: 'second-position', type: 'choice', label: 'Second role', optional: true, options: POSITIONS.filter((p) => p.id !== 'fill') },
    rank('flex-rank', 'Ranked Flex', true),
    { id: 'fav-item', type: 'pick', label: 'Favorite item', source: 'lol/items', optional: true },
    { id: 'keystone', type: 'pick', label: 'Go-to keystone', source: 'lol/keystones', optional: true },
    { id: 'spell', type: 'pick', label: 'Favorite summoner spell', source: 'lol/spells', optional: true, help: 'Besides Flash, if you can' },
    { id: 'learning', type: 'pick', label: "Champion I'm learning", source: 'lol/champions', optional: true },
    { id: 'nemesis', type: 'pick', label: "Champion I can't stand", source: 'lol/champions', optional: true },
    { id: 'mastery', type: 'number', label: 'Mastery points on my main', optional: true, min: 0, max: 100000000, integer: true },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'aggressive', name: 'Aggressive' }, { id: 'roamer', name: 'Roamer' }, { id: 'farmer', name: 'Farmer' },
      { id: 'shotcaller', name: 'Shotcaller' }, { id: 'one-trick', name: 'One-trick' }, { id: 'team-player', name: 'Team player' },
      { id: 'tilt-proof', name: 'Tilt-proof' }, { id: 'late-game', name: 'Late-game scaler' }, { id: 'early-game', name: 'Early-game bully' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Yuumi is a real champion' },
  ],
}
