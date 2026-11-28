// Brawl Stars: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 23):
// - Brawlers (108 released) with their class, and game modes (61 not disabled): data/brawl-stars/*.json from BrawlAPI,
//   pictures from Brawlify's CDN repo (MIT).
// - Ranked: the league icons are named Bronze, Silver, Gold, Diamond, Mythic, Legendary, Masters and Pro; the 22
//   numbered "tiered" icons show the order and the divisions (I to III for the first seven, none for Pro). Checked by
//   looking at the icons side by side.
// - Classes: the seven class names in the brawler data.
// - Supercell's Fan Content Policy applies; its disclaimer is in the footer.
const league = (id, name, divisions) => ({ id, name, divisions, icon: `assets/icons/brawl-stars/ranks/${id}.webp` })
const LEAGUES = [
  league('bronze', 'Bronze', true), league('silver', 'Silver', true), league('gold', 'Gold', true), league('diamond', 'Diamond', true),
  league('mythic', 'Mythic', true), league('legendary', 'Legendary', true), league('masters', 'Masters', true), league('pro', 'Pro', false),
]
const CLASSES = ['Damage Dealer', 'Tank', 'Assassin', 'Marksman', 'Controller', 'Support', 'Artillery'].map((name) => ({ id: name.toLowerCase().replace(/ /g, '-'), name }))

export default {
  id: 'brawl-stars',
  mainsLabel: 'Brawlers',
  ign: '#2PQ8L9V0', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top brawlers', source: 'brawl-stars/brawlers', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'class', type: 'choice', label: 'Favorite class', options: CLASSES },
    { id: 'trophies', type: 'number', label: 'Trophies', min: 0, max: 1000000, integer: true },
    { id: 'ranked', type: 'rank', label: 'Ranked', optional: true, tiers: LEAGUES, divisions: ['I', 'II', 'III'] },
    { id: 'mode', type: 'pick', label: 'Favorite mode', source: 'brawl-stars/modes', optional: true },
    { id: 'learning', type: 'pick', label: "Brawler I'm learning", source: 'brawl-stars/brawlers', optional: true },
    { id: 'nemesis', type: 'pick', label: "Brawler I can't stand", source: 'brawl-stars/brawlers', optional: true },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'aggro', name: 'Aggressive' }, { id: 'bush-camper', name: 'Bush camper' }, { id: 'thrower', name: 'Thrower main' },
      { id: 'trophy-pusher', name: 'Trophy pusher' }, { id: 'showdown', name: 'Showdown only' }, { id: 'team-player', name: 'Team player' },
      { id: 'ranked-grinder', name: 'Ranked grinder' }, { id: 'collector', name: 'Collector' },
    ] },
    { id: 'club', type: 'text', display: 'fav', label: 'Club', optional: true, max: 32, placeholder: 'Club name' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Showdown is the best mode' },
  ],
}
