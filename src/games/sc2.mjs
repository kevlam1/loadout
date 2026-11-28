// StarCraft II: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 26):
// - Races: Blizzard's own s2client-proto (MIT), common.proto "enum Race": Terran, Zerg, Protoss, Random.
// - Leagues: no readable source lists them (Blizzard's pages load with scripts; sc2reader's constants have none), so the
//   league is typed in and shown as a stat. MMR is typed in too.
// - No open list of unit names with pictures was found, so the favorite unit is typed in.
export default {
  id: 'sc2',
  mainsLabel: 'Race',
  ign: 'Name#1234', // the in-game name field's hint
  slots: [
    // The race is how StarCraft players say who they are, so it is the headline ("Zerg" in Mains across games).
    { id: 'race', type: 'choice', label: 'Race', headline: true, options: [
      { id: 'terran', name: 'Terran' }, { id: 'zerg', name: 'Zerg' }, { id: 'protoss', name: 'Protoss' }, { id: 'random', name: 'Random' },
    ] },
    { id: 'league', type: 'text', display: 'stat', label: 'League', max: 30, placeholder: 'Diamond 2', help: 'As the game shows it' },
    { id: 'mmr', type: 'number', label: 'MMR', optional: true, min: 0, max: 10000, integer: true },
    { id: 'unit', type: 'text', display: 'fav', label: 'Favorite unit', optional: true, max: 30, placeholder: 'Widow Mine' },
    { id: 'build', type: 'text', display: 'fav', label: 'Go-to build', optional: true, max: 60, placeholder: '3 hatch before pool' },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'ladder-1v1', name: '1v1 ladder' }, { id: 'team', name: 'Team games' }, { id: 'coop', name: 'Co-op' },
      { id: 'arcade', name: 'Arcade' }, { id: 'campaign', name: 'Campaign' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'macro', name: 'Macro' }, { id: 'aggressive', name: 'All-in aggression' }, { id: 'cheese', name: 'Cheese' },
      { id: 'turtle', name: 'Turtle' }, { id: 'harass', name: 'Harass' }, { id: 'micro', name: 'Micro god' },
    ] },
    { id: 'pro', type: 'text', display: 'fav', label: 'Favorite pro', optional: true, max: 30, placeholder: 'Who you love to watch' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Mech is underrated' },
  ],
}
