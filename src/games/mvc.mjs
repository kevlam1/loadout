// Marvel vs. Capcom (MVC2 & Collection): the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 68): Marvel vs. Capcom 2's 56 characters, 28 Marvel and 28 Capcom, from Wikipedia
// (data/mvc/characters.json). A team is three characters, so the headline is point, mid and anchor, as in Dragon Ball
// FighterZ. Each character's assist types are typed in (MvC2 calls them alpha, beta and gamma; not rechecked here).
export default {
  id: 'mvc',
  mainsLabel: 'Team',
  ign: 'Your name online',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'mvc/characters', max: 3, roles: ['Point', 'Mid', 'Anchor'], headline: true, help: 'Your three, in order' },
    { id: 'assists', type: 'text', display: 'fav', label: 'Assists I run', max: 40, placeholder: 'Storm beta, Sentinel gamma' },
    { id: 'game', type: 'choice', label: 'Where I play', optional: true, options: [
      { id: 'mvc2', name: 'MvC2' }, { id: 'collection', name: 'Fighting Collection' }, { id: 'mvc3', name: 'UMvC3' }, { id: 'arcade', name: 'Arcade cabinet' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'resets', name: 'Reset player' },
      { id: 'unblockables', name: 'Unblockables' }, { id: 'combo', name: 'Combo player' }, { id: 'lame', name: 'Run-away lame' },
    ] },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'favorite', type: 'pick', label: 'Favorite to watch', source: 'mvc/characters', optional: true },
  ],
}
