// Age of Empires II: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 25):
// - Civilizations: the 56 of the main game in SiegeEngineers' aoe2techtree (MIT), with their icons (data/aoe2/civs.json).
// - Ratings are typed in (no API). Map names were not checked, so the favorite map is typed in. Modes, editions and
//   strategies are written as plain labels, not as a claim about the game's own menus.
export default {
  id: 'aoe2',
  mainsLabel: 'Civs',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top civilizations', source: 'aoe2/civs', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'elo-1v1', type: 'number', label: '1v1 rating', min: 0, max: 4000, integer: true },
    { id: 'elo-team', type: 'number', label: 'Team rating', optional: true, min: 0, max: 4000, integer: true },
    { id: 'strategy', type: 'chips', label: 'Go-to strategy', max: 3, options: [
      { id: 'scout-rush', name: 'Scout rush' }, { id: 'archers', name: 'Archer play' }, { id: 'drush', name: 'Drush' }, { id: 'fast-castle', name: 'Fast castle' },
      { id: 'boom', name: 'Boom' }, { id: 'tower-rush', name: 'Tower rush' }, { id: 'turtle', name: 'Turtle' }, { id: 'trash-wars', name: 'Trash wars' },
    ] },
    { id: 'mode', type: 'choice', label: 'Favorite mode', optional: true, options: [
      { id: 'ranked-1v1', name: 'Ranked 1v1' }, { id: 'team-games', name: 'Team games' }, { id: 'empire-wars', name: 'Empire Wars' },
      { id: 'campaigns', name: 'Campaigns' }, { id: 'vs-ai', name: 'Against the AI' }, { id: 'custom', name: 'Custom lobbies' },
    ] },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Arabia' },
    { id: 'edition', type: 'choice', label: 'Which edition', optional: true, options: [
      { id: 'de', name: 'Definitive Edition' }, { id: 'hd', name: 'HD Edition' }, { id: 'classic', name: 'The original' },
    ] },
    { id: 'learning', type: 'pick', label: "Civ I'm learning", source: 'aoe2/civs', optional: true },
    { id: 'nemesis', type: 'pick', label: "Civ I can't stand", source: 'aoe2/civs', optional: true },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Trebuchets are the best unit' },
  ],
}
