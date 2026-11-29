// Honkai: Star Rail: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 72): 89 characters with element, path and icons from Enka.Network's public data
// (data/hsr/characters.json; one Trailblazer). A team is four. Trailblaze Level tops out at 70 (well known; not
// rechecked). Light Cones are typed in for now.
const PATHS = ['Destruction', 'The Hunt', 'Erudition', 'Harmony', 'Nihility', 'Preservation', 'Abundance', 'Remembrance', 'Elation']
export default {
  id: 'hsr',
  mainsLabel: 'Team',
  ign: 'Name or UID',
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'hsr/characters', max: 4, roles: ['Main DPS', 'Sub DPS', 'Support', 'Sustain'], headline: true },
    { id: 'path', type: 'choice', label: 'Favorite path', options: PATHS.map((p) => ({ id: p.toLowerCase().replace(/\s+/g, '-'), name: p })) },
    { id: 'level', type: 'number', label: 'Trailblaze Level', min: 1, max: 70 },
    { id: 'moc', type: 'text', display: 'stat', label: 'Memory of Chaos', optional: true, max: 30, placeholder: 'Stage 12, 36 stars' },
    { id: 'light-cone', type: 'text', display: 'fav', label: 'Favorite Light Cone', optional: true, max: 40, placeholder: 'The one you saved for' },
    { id: 'favorite', type: 'pick', label: 'Favorite character', source: 'hsr/characters', optional: true },
    { id: 'server', type: 'choice', label: 'Server', optional: true, options: [
      { id: 'america', name: 'America' }, { id: 'europe', name: 'Europe' }, { id: 'asia', name: 'Asia' }, { id: 'tw-hk-mo', name: 'TW, HK, MO' },
    ] },
  ],
}
