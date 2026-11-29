// Zenless Zone Zero: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 62): the 62 agents, their specialty (Attack, Stun, Anomaly, Support, Defense,
// Rupture, Armorer), attribute, S or A rank and icons, from Enka.Network's public data (data/zzz/agents.json).
// A squad is three agents. Inter-Knot Level tops out at 60 (well known; not rechecked). Bangboo are typed in: Enka has no list.
const ATTRIBUTES = ['Physical', 'Fire', 'Ice', 'Electric', 'Ether', 'Wind', 'Lumen']
export default {
  id: 'zzz',
  mainsLabel: 'Squad',
  ign: 'Name or UID',
  slots: [
    { id: 'squad', type: 'multi-pick', label: 'My squad', source: 'zzz/agents', max: 3, headline: true, help: 'Your three agents' },
    { id: 'level', type: 'number', label: 'Inter-Knot Level', min: 1, max: 60 },
    { id: 'attribute', type: 'choice', label: 'Favorite attribute', optional: true, options: ATTRIBUTES.map((a) => ({ id: a.toLowerCase(), name: a })) },
    { id: 'bangboo', type: 'text', display: 'fav', label: 'Bangboo', optional: true, max: 30, placeholder: 'Your go-to Bangboo' },
    { id: 'shiyu', type: 'text', display: 'stat', label: 'Shiyu Defense', optional: true, max: 30, placeholder: 'Your best clear' },
    { id: 'favorite', type: 'pick', label: 'Favorite agent', source: 'zzz/agents', optional: true },
    { id: 'faction', type: 'text', display: 'fav', label: 'Favorite faction', optional: true, max: 40, placeholder: 'Victoria Housekeeping, Sons of Calydon...' },
    { id: 'server', type: 'choice', label: 'Server', optional: true, options: [
      { id: 'america', name: 'America' }, { id: 'europe', name: 'Europe' }, { id: 'asia', name: 'Asia' }, { id: 'tw-hk-mo', name: 'TW, HK, MO' },
    ] },
  ],
}
