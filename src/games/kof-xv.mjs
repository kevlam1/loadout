// The King of Fighters XV: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 51): Wikipedia's article lists the fighters by team; 61 are playable (39 at
// launch, 12 in Season 1, 6 in Season 2, 2 later, and 2 free playable bosses), the two non-playable bosses left out
// (data/kof-xv/characters.json). KOF is played as a team of three in order, so the headline is that team. Ranks were
// not checked, so the rank is typed in.
export default {
  id: 'kof-xv',
  mainsLabel: 'Team',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'kof-xv/characters', max: 3, roles: ['First', 'Second', 'Anchor'], headline: true, help: 'Your three, in order' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank', max: 30, placeholder: 'As the game shows it' },
    { id: 'favorite-team', type: 'text', display: 'fav', label: 'Favorite official team', optional: true, max: 40, placeholder: 'Team Fatal Fury, Team Ikari...' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'grappler', name: 'Grappler' },
      { id: 'hop', name: 'Hop pressure' }, { id: 'combo', name: 'Combo player' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'All-time favorite fighter', source: 'kof-xv/characters', optional: true },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Anchor wins the match' },
  ],
}
