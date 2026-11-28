// Splitgate: Arena Reloaded (id splitgate-2): the slots a player fills in to show who they are.
// Checked 2026-11-28 (log entry 44): splitgate.com has no robots.txt; its home page (read once) calls the game
// "SPLITGATE: Arena Reloaded", "a 4v4 competitive multiplayer game", but lists no modes, weapons, maps or ranks, so
// those are typed in. The headline and the portal style are a player's own labels, not game facts.
export default {
  id: 'splitgate-2',
  mainsLabel: 'Playstyle',
  slots: [
    { id: 'style', type: 'choice', label: 'How I play', headline: true, options: [
      { id: 'slayer', name: 'Slayer' }, { id: 'portal-master', name: 'Portal master' }, { id: 'sniper', name: 'Sniper' },
      { id: 'objective', name: 'Objective player' }, { id: 'support', name: 'Support' }, { id: 'flex', name: 'Flex' },
    ] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'As the game shows it' },
    { id: 'weapon', type: 'text', display: 'fav', label: 'Favorite weapon', max: 30, placeholder: 'What you never drop' },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'The one you hope comes up' },
    { id: 'mode', type: 'text', display: 'fav', label: 'Favorite mode', optional: true, max: 30, placeholder: 'What you queue for' },
    { id: 'portals', type: 'chips', label: 'Portal style', optional: true, max: 2, options: [
      { id: 'flanker', name: 'Portal flanker' }, { id: 'escape-artist', name: 'Escape artist' }, { id: 'trickshot', name: 'Trickshots through portals' },
      { id: 'closer', name: 'Portal closer' }, { id: 'no-portals', name: 'Who needs portals' },
    ] },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Portals win more fights than aim' },
  ],
}
