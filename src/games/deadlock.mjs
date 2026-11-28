// Deadlock: the slots a player fills in to show who they are.
// Checked 2026-11-28 (log entry 35): no hero list could be used, so heroes, items and rank are typed in.
// - deadlock-api.com's game data API (api.deadlock-api.com) has a robots.txt that disallows everything but its docs.
// - deadlock.wiki's robots.txt blocks ClaudeBot and anthropic-ai.
// - Valve publishes no hero list of its own for the game.
// The game is still changing (heroes, items and ranks get reworked), so typed text also ages better for now.
// The headline is a playstyle, which is how a player describes themselves, not a game fact.
export default {
  id: 'deadlock',
  mainsLabel: 'Playstyle',
  ign: 'Your Steam name', // the in-game name field's hint
  slots: [
    { id: 'style', type: 'choice', label: 'How I play', headline: true, options: [
      { id: 'carry', name: 'Carry' }, { id: 'support', name: 'Support' }, { id: 'frontline', name: 'Frontline' },
      { id: 'ganker', name: 'Ganker' }, { id: 'farmer', name: 'Farmer' }, { id: 'flex', name: 'Flex' },
    ] },
    { id: 'main', type: 'text', display: 'fav', label: 'Main hero', max: 30, placeholder: 'The hero you lock in first' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'others', type: 'text', display: 'fav', label: 'Also plays', optional: true, max: 60, placeholder: 'Your next two picks' },
    { id: 'item', type: 'text', display: 'fav', label: 'Favorite item', optional: true, max: 40, placeholder: 'The one you always buy' },
    { id: 'build', type: 'text', display: 'fav', label: 'Go-to build', optional: true, max: 60, placeholder: 'Spirit, gun or melee' },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing since', optional: true, max: 30, placeholder: 'A month or a patch' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Melee builds are underrated' },
  ],
}
