// Marvel Rivals: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 32):
// - Heroes and roles: the official home page's hero list, 54 heroes (data/marvel-rivals/heroes.json). The roles are
//   Vanguard, Duelist and Strategist; Deadpool is tagged with all three.
// - The rank tiers are not on the official site's pages that were checked, so the rank is typed in and shown as a stat.
// - Team-ups change every season, so the favorite one is typed in.
export default {
  id: 'marvel-rivals',
  mainsLabel: 'Heroes',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top heroes', source: 'marvel-rivals/heroes', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'role', type: 'choice', label: 'Main role', options: [
      { id: 'vanguard', name: 'Vanguard' }, { id: 'duelist', name: 'Duelist' }, { id: 'strategist', name: 'Strategist' }, { id: 'flex', name: 'Flex' },
    ] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Competitive rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'team-up', type: 'text', display: 'fav', label: 'Favorite Team-Up', optional: true, max: 40, placeholder: 'The pair you queue for' },
    { id: 'peak', type: 'text', display: 'stat', label: 'Peak rank', optional: true, max: 30, placeholder: 'Your best ever' },
    { id: 'style', type: 'chips', label: 'Team style', optional: true, max: 2, options: [
      { id: 'dive', name: 'Dive' }, { id: 'brawl', name: 'Brawl' }, { id: 'poke', name: 'Poke' }, { id: 'flank', name: 'Flanker' },
      { id: 'shotcaller', name: 'Shotcaller' }, { id: 'one-trick', name: 'One-trick' },
    ] },
    { id: 'costume', type: 'text', display: 'fav', label: 'Favorite costume', optional: true, max: 40, placeholder: 'The skin you always wear' },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Where you love to fight' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Triple support is fine' },
  ],
}
