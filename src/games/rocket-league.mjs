// Rocket League: the slots a player fills in to show who they are.
// Facts (log entry 64): every car uses one of six hitboxes: Octane, Dominus, Plank, Breakout, Hybrid and Merc (well
// known; not rechecked). No lists were copied: ranks per playlist, car, decal and goal explosion are typed in.
// Rocket League is Epic's (Psyonix); the Fan Content Policy disclaimer is on the site.
const HITBOXES = ['Octane', 'Dominus', 'Plank', 'Breakout', 'Hybrid', 'Merc']
const rank = (id, label, optional) => ({ id, type: 'text', display: 'stat', label, optional, max: 30, placeholder: 'Champion II, Div 3' })
export default {
  id: 'rocket-league',
  mainsLabel: 'Car',
  ign: 'Your Epic or platform name',
  slots: [
    { id: 'hitbox', type: 'choice', label: 'Hitbox', headline: true, options: HITBOXES.map((h) => ({ id: h.toLowerCase(), name: h })) },
    rank('rank-2v2', 'Doubles (2v2)', false),
    rank('rank-3v3', 'Standard (3v3)', true),
    rank('rank-1v1', 'Duel (1v1)', true),
    { id: 'car', type: 'text', display: 'fav', label: 'Favorite car', optional: true, max: 30, placeholder: 'Fennec, Octane...' },
    { id: 'goal-explosion', type: 'text', display: 'fav', label: 'Goal explosion', optional: true, max: 40, placeholder: 'The one you flex' },
    { id: 'title', type: 'text', display: 'fav', label: 'Title', optional: true, max: 40, placeholder: 'Your in-game title' },
    { id: 'role', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'striker', name: 'Striker' }, { id: 'goalie', name: 'Last man back' }, { id: 'passer', name: 'Passer' },
      { id: 'mechanics', name: 'Freestyler' }, { id: 'dribbler', name: 'Dribbler' }, { id: 'demos', name: 'Demo hunter' },
    ] },
  ],
}
