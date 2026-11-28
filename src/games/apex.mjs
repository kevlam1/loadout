// Apex Legends: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 31):
// - No lists or pictures are copied. EA's robots.txt (ea.com) reserves all rights in its content "on any other
//   platforms" too, and says any use of it for "web scraping ... or any form of text or data mining, is prohibited"
//   without EA's written permission. Respawn is EA's studio, so legends, weapons, maps and ranks are typed in.
// - Wikipedia's article (read once, 2026-11-28) confirms the modes named here: Battle Royale, Ranked, Mixtape, Team
//   Deathmatch, and the old Arena mode (removed). It does not list the legend classes or rank tiers, so neither is a list.
// - The headline is a squad role, which is how a player describes themselves, not a game fact.
export default {
  id: 'apex',
  mainsLabel: 'Squad role',
  ign: 'Your EA ID', // the in-game name field's hint
  slots: [
    { id: 'role', type: 'choice', label: 'My role in the squad', headline: true, options: [
      { id: 'fragger', name: 'Fragger' }, { id: 'igl', name: 'In-game leader' }, { id: 'support', name: 'Support' },
      { id: 'scout', name: 'Scout' }, { id: 'anchor', name: 'Anchor' }, { id: 'flex', name: 'Flex' },
    ] },
    { id: 'main', type: 'text', display: 'fav', label: 'Main legend', max: 30, placeholder: 'The legend you lock in first' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'As the game shows it' },
    { id: 'others', type: 'text', display: 'fav', label: 'Also plays', optional: true, max: 60, placeholder: 'Your next two picks' },
    { id: 'peak', type: 'text', display: 'stat', label: 'Peak rank', optional: true, max: 30, placeholder: 'Your best ever' },
    { id: 'kills', type: 'number', label: 'Kill record (one match)', optional: true, min: 0, max: 100, integer: true },
    { id: 'damage', type: 'number', label: 'Damage record (one match)', optional: true, min: 0, max: 20000, integer: true },
    { id: 'badge', type: 'text', display: 'fav', label: 'Badge I flex', optional: true, max: 40, placeholder: 'The one you always show' },
    { id: 'weapon', type: 'text', display: 'fav', label: 'Favorite weapon', optional: true, max: 30, placeholder: 'What you never drop' },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'battle-royale', name: 'Battle Royale' }, { id: 'ranked', name: 'Ranked' }, { id: 'mixtape', name: 'Mixtape' }, { id: 'tdm', name: 'Team Deathmatch' },
    ] },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Where you love to drop' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Third-partying is a strategy' },
  ],
}
