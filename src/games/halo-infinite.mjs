// Halo Infinite: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 43), from Halo Waypoint (no robots.txt):
// - CSR ranks, from "Closer Look: Halo Infinite's Ranked Experience": "BRONZE (1-6) SILVER (1-6) GOLD (1-6) PLATINUM
//   (1-6) DIAMOND (1-6) ONYX ... 1 represents the base sub-rank and 6 represents the highest". Onyx has no sub-ranks;
//   its players see a CSR number that "becomes visible once players reach 1500".
// - Playlists named in "Playlists & Ranked Matchmaking": Quick Play, Big Team Battle, Team Slayer, Fiesta, Firefight,
//   Forge; "Ranked Arena" is the name of Waypoint's "Ranked Arena Party Matching Update".
// - Weapons, maps and armor cores are typed in (no checked list).
const TIERS = [
  ...['bronze', 'silver', 'gold', 'platinum', 'diamond'].map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), divisions: true })),
  { id: 'onyx', name: 'Onyx', divisions: false },
]

export default {
  id: 'halo-infinite',
  mainsLabel: 'Playlist',
  ign: 'Your Xbox gamertag',
  slots: [
    { id: 'playlist', type: 'choice', label: 'Playlist I play most', headline: true, options: [
      { id: 'ranked-arena', name: 'Ranked Arena' }, { id: 'quick-play', name: 'Quick Play' }, { id: 'big-team-battle', name: 'Big Team Battle' },
      { id: 'team-slayer', name: 'Team Slayer' }, { id: 'fiesta', name: 'Fiesta' }, { id: 'firefight', name: 'Firefight' }, { id: 'forge', name: 'Forge' },
    ] },
    { id: 'rank', type: 'rank', label: 'Ranked Arena', tiers: TIERS, divisions: ['1', '2', '3', '4', '5', '6'], points: { label: 'CSR', max: 5000 } },
    { id: 'weapon', type: 'text', display: 'fav', label: 'Favorite weapon', max: 30, placeholder: 'What you grab first' },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'The one you always vote for' },
    { id: 'core', type: 'text', display: 'fav', label: 'Armor core', optional: true, max: 30, placeholder: 'Your Spartan\'s look' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'slayer', name: 'Slayer' }, { id: 'objective', name: 'Objective player' }, { id: 'sniper', name: 'Sniper' },
      { id: 'driver', name: 'Vehicle driver' }, { id: 'support', name: 'Callouts and support' }, { id: 'casual', name: 'Here for fun' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Fiesta is the best playlist' },
  ],
}
