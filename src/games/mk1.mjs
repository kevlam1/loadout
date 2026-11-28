// Mortal Kombat 1: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 48), from Wikipedia's article:
// - Fighters: 35 (base roster of 22, Shang Tsung, two packs of six; six guests); Kameo Fighters: 21, chosen separately
//   from the fighters (data/mk1/fighters.json, kameos.json).
// - Modes named: Story Mode, Invasions, Towers of Time, King of the Hill. Finishers named: Fatalities, Brutalities,
//   Animalities.
// - The ranked mode's tiers were not in the article, so the rank is typed in.
export default {
  id: 'mk1',
  mainsLabel: 'Fighters',
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top fighters', source: 'mk1/fighters', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'kameo', type: 'pick', label: 'Favorite Kameo', source: 'mk1/kameos' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'As the game shows it' },
    { id: 'fatality', type: 'text', display: 'fav', label: 'Favorite Fatality', optional: true, max: 40, placeholder: 'Whose, and which one' },
    { id: 'finisher', type: 'choice', label: 'Finisher I go for', optional: true, options: [
      { id: 'fatality', name: 'Fatality' }, { id: 'brutality', name: 'Brutality' }, { id: 'animality', name: 'Animality' },
    ] },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'online', name: 'Online matches' }, { id: 'story', name: 'Story Mode' }, { id: 'invasions', name: 'Invasions' },
      { id: 'towers', name: 'Towers of Time' }, { id: 'koth', name: 'King of the Hill' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'kameo-heavy', name: 'Kameo-heavy' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Kameos make the game' },
  ],
}
