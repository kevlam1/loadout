// Splatoon 3: the slots a player fills in to show who they are.
// Facts (log entry 81): the eleven weapon classes and the modes are the game's own (not rechecked against a source).
// Nothing was copied; the exact weapon, rank and X Power are typed in.
const CLASSES = ['Shooter', 'Roller', 'Charger', 'Slosher', 'Splatling', 'Dualies', 'Brella', 'Blaster', 'Brush', 'Stringer', 'Splatana']
const opt = (name) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name })
export default {
  id: 'splatoon-3',
  mainsLabel: 'Weapon class',
  ign: 'Name#1234',
  slots: [
    { id: 'class', type: 'choice', label: 'Weapon class', headline: true, options: CLASSES.map(opt) },
    { id: 'weapon', type: 'text', display: 'fav', label: 'Main weapon', max: 40, placeholder: 'Splattershot, .96 Gal...' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Rank or X Power', optional: true, max: 20, placeholder: 'S+ 10, X 2400' },
    { id: 'mode', type: 'choice', label: 'Favorite mode', optional: true, options: ['Turf War', 'Splat Zones', 'Tower Control', 'Rainmaker', 'Clam Blitz', 'Salmon Run', 'Tableturf'].map(opt) },
    { id: 'splatfest', type: 'text', display: 'fav', label: 'Splatfest team I\'m proud of', optional: true, max: 40, placeholder: 'Team Grizzco...' },
    { id: 'salmon', type: 'text', display: 'stat', label: 'Salmon Run title', optional: true, max: 30, placeholder: 'Eggsecutive VP 999' },
    { id: 'style', type: 'chips', label: 'How I play', optional: true, max: 2, options: [
      { id: 'slayer', name: 'Slayer' }, { id: 'support', name: 'Support' }, { id: 'anchor', name: 'Anchor' }, { id: 'flanker', name: 'Flanker' },
      { id: 'painter', name: 'Turf painter' }, { id: 'fashion', name: 'Freshest fit' },
    ] },
  ],
}
