// Pokémon UNITE: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 20):
// - Roster and battle types: the official roster page (unite.pokemon.com/en-us/pokemon/): 79 Pokémon, each one of
//   Attacker, Speedster, All-Rounder, Defender, Supporter (the page's own labels).
// - Ranked classes: no readable official page describes them (the how-to-play page is gone and the support site
//   refused automated reads), so the rank is free text instead of a guessed tier list.
// - End of service: the official news post "Pokémon UNITE End of Service" (Oct 26, 2026) says the service ends
//   Tuesday, March 23, 2027, 00:00 UTC.
const ROLES = [
  { id: 'attacker', name: 'Attacker' }, { id: 'speedster', name: 'Speedster' }, { id: 'all-rounder', name: 'All-Rounder' },
  { id: 'defender', name: 'Defender' }, { id: 'supporter', name: 'Supporter' },
]

export default {
  id: 'pokemon-unite',
  mainsLabel: 'Pokémon',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top Pokémon', source: 'pokemon-unite/pokemon', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'role', type: 'choice', label: 'Favorite battle type', options: ROLES },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked class', max: 30, placeholder: 'Master 1650', help: 'As the game shows it' },
    { id: 'learning', type: 'pick', label: "Pokémon I'm learning", source: 'pokemon-unite/pokemon', optional: true },
    { id: 'nemesis', type: 'pick', label: "Pokémon I can't stand", source: 'pokemon-unite/pokemon', optional: true },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'scorer', name: 'Big scorer' }, { id: 'objective', name: 'Objective securer' }, { id: 'goal-guard', name: 'Goal guard' },
      { id: 'team-fighter', name: 'Team fighter' }, { id: 'jungler', name: 'Jungler' }, { id: 'solo-queue', name: 'Solo queue' },
      { id: 'full-party', name: 'Full party' }, { id: 'casual', name: 'Quick Battle regular' },
    ] },
    { id: 'until-the-end', type: 'choice', label: 'Playing until the end?', optional: true, help: 'UNITE ends on March 23, 2027', options: [
      { id: 'yes', name: 'Until the very last match' }, { id: 'maybe', name: 'Probably' }, { id: 'stopped', name: 'Already said goodbye' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Zapdos decides every match' },
  ],
}
