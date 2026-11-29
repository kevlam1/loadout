// Genshin Impact: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 61): characters, elements, weapons and icons from Enka.Network's public data
// (data/genshin/characters.json, 124 with both Travelers). A party is four characters, so the headline is a team of 4.
// Adventure Rank tops out at 60 and the Spiral Abyss gives up to 36 stars per cycle (well known; not rechecked here).
const ELEMENTS = ['Pyro', 'Hydro', 'Anemo', 'Electro', 'Dendro', 'Cryo', 'Geo']
export default {
  id: 'genshin',
  mainsLabel: 'Team',
  ign: 'Name or UID',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'genshin/characters', max: 4, roles: ['Main DPS', 'Sub DPS', 'Support', 'Sustain'], headline: true },
    { id: 'element', type: 'choice', label: 'Favorite element', options: ELEMENTS.map((e) => ({ id: e.toLowerCase(), name: e })) },
    { id: 'ar', type: 'number', label: 'Adventure Rank', min: 1, max: 60 },
    { id: 'abyss', type: 'number', label: 'Spiral Abyss stars', optional: true, min: 0, max: 36 },
    { id: 'favorite', type: 'pick', label: 'Favorite character', source: 'genshin/characters', optional: true },
    { id: 'server', type: 'choice', label: 'Server', optional: true, options: [
      { id: 'america', name: 'America' }, { id: 'europe', name: 'Europe' }, { id: 'asia', name: 'Asia' }, { id: 'tw-hk-mo', name: 'TW, HK, MO' },
    ] },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'f2p', name: 'Free to play' }, { id: 'explorer', name: 'Explorer' }, { id: 'abyss', name: 'Abyss grinder' },
      { id: 'lore', name: 'Lore enjoyer' }, { id: 'collector', name: 'Collector' }, { id: 'co-op', name: 'Co-op helper' },
    ] },
    { id: 'region', type: 'text', display: 'fav', label: 'Favorite region', optional: true, max: 30, placeholder: 'Mondstadt, Liyue, Inazuma...' },
  ],
}
