// Pokémon (VGC & Showdown): the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 30):
// - Pokémon: PokéAPI's data files, 1025 species with English names, and their game sprites (data/pokemon-vgc/pokemon.json).
//   Forms (Alolan Ninetales, Urshifu's styles, Calyrex riders) are not in the list yet.
// - Types: PokéAPI's types.csv, the 18 battle types (Stellar is only a Tera type), with the symbol from their
//   Scarlet/Violet icons.
// - Formats: the names in Pokémon Showdown's config/formats.ts (MIT), Gen 9: VGC, Random Battle, OU, Ubers, Doubles OU,
//   Monotype, LC, BSS, 1v1, Draft.
// - Regions: PokéAPI's regions.csv, Kanto to Paldea (Orre, a spin-off region, left out).
// - Ratings and in-game ranks are typed in (no site APIs).
const TYPES = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy']
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const REGIONS = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'hisui', 'paldea']

export default {
  id: 'pokemon-vgc',
  mainsLabel: 'Team',
  ign: 'Your Showdown name', // the in-game name field's hint
  slots: [
    { id: 'team', type: 'multi-pick', label: 'My team', source: 'pokemon-vgc/pokemon', max: 6, headline: true, help: 'Up to 6, your lead first' },
    { id: 'format', type: 'choice', label: 'Format I play most', options: [
      { id: 'vgc', name: 'VGC (official doubles)' }, { id: 'random-battle', name: 'Random Battle' }, { id: 'ou', name: 'OU' },
      { id: 'ubers', name: 'Ubers' }, { id: 'doubles-ou', name: 'Doubles OU' }, { id: 'monotype', name: 'Monotype' },
      { id: 'lc', name: 'Little Cup (LC)' }, { id: 'bss', name: 'Battle Stadium Singles' }, { id: 'one-v-one', name: '1v1' }, { id: 'draft', name: 'Draft' },
    ] },
    { id: 'elo', type: 'number', label: 'Showdown Elo', min: 0, max: 5000, integer: true, help: 'From your ladder page' },
    { id: 'favorite', type: 'pick', label: 'Favorite Pokémon of all time', source: 'pokemon-vgc/pokemon' },
    { id: 'types', type: 'chips', label: 'Favorite types', optional: true, max: 2, options: TYPES.map((t) => ({ id: t, name: cap(t), icon: `assets/icons/pokemon-vgc/types/${t}.webp` })) },
    { id: 'style', type: 'chips', label: 'Team style', optional: true, max: 2, options: [
      { id: 'trick-room', name: 'Trick Room' }, { id: 'tailwind', name: 'Tailwind' }, { id: 'weather', name: 'Weather' },
      { id: 'hyper-offense', name: 'Hyper offense' }, { id: 'balance', name: 'Balance' }, { id: 'stall', name: 'Stall' }, { id: 'goodstuffs', name: 'Goodstuffs' },
    ] },
    { id: 'ingame-rank', type: 'text', display: 'stat', label: 'In-game rank', optional: true, max: 30, placeholder: 'As your game shows it' },
    { id: 'result', type: 'text', display: 'fav', label: 'Best tournament result', optional: true, max: 60, placeholder: 'Top 32 at a Regional' },
    { id: 'cp', type: 'number', label: 'Championship Points', optional: true, min: 0, max: 100000, integer: true },
    { id: 'region', type: 'choice', label: 'Favorite region', optional: true, options: REGIONS.map((r) => ({ id: r, name: cap(r) })) },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Random Battle is the purest test' },
  ],
}
