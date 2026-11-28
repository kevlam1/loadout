// Call of Duty: Warzone: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 42): callofduty.com's robots.txt allows everything; its Warzone page (read once)
// names the Battle Royale and Resurgence modes (and the Verdansk and Rebirth Island maps). No weapon, attachment or
// map list was checked, so the loadout and map are typed in. The headline is a playstyle, a player's own label.
export default {
  id: 'warzone',
  mainsLabel: 'Playstyle',
  ign: 'Your Activision ID',
  slots: [
    { id: 'style', type: 'choice', label: 'How I play', headline: true, options: [
      { id: 'slayer', name: 'Slayer' }, { id: 'sniper', name: 'Sniper' }, { id: 'igl', name: 'In-game leader' },
      { id: 'support', name: 'Support' }, { id: 'stealth', name: 'Stealthy' }, { id: 'looter', name: 'Looter' },
    ] },
    { id: 'mode', type: 'choice', label: 'Mode I play most', options: [{ id: 'battle-royale', name: 'Battle Royale' }, { id: 'resurgence', name: 'Resurgence' }] },
    { id: 'loadout', type: 'text', display: 'fav', label: 'Favorite loadout', max: 80, placeholder: 'Weapon and attachments' },
    { id: 'kd', type: 'number', label: 'K/D', min: 0, max: 50 },
    { id: 'wins', type: 'number', label: 'Wins', optional: true, min: 0, max: 100000, integer: true },
    { id: 'kills', type: 'number', label: 'Kill record (one match)', optional: true, min: 0, max: 200, integer: true },
    { id: 'map', type: 'text', display: 'fav', label: 'Favorite map', optional: true, max: 30, placeholder: 'Where you love to drop' },
    { id: 'squad', type: 'text', display: 'fav', label: 'Squad', optional: true, max: 40, placeholder: 'Who you drop with' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Resurgence is the best mode' },
  ],
}
