// Final Fantasy XIV: the slots a player fills in to show who they are.
// Facts (log entry 73): the 33 jobs with Kevin's icons (data/ffxiv/jobs.json): 21 combat jobs by role, Blue Mage,
// 8 crafters and 3 gatherers. The eight playable races and three Grand Companies are the game's own (not rechecked).
// World, Free Company and ultimates are typed in.
const RACES = ['Hyur', 'Elezen', 'Lalafell', 'Miqo\'te', 'Roegadyn', 'Au Ra', 'Hrothgar', 'Viera']
export default {
  id: 'ffxiv',
  mainsLabel: 'Jobs',
  ign: 'Character name',
  slots: [
    { id: 'jobs', type: 'multi-pick', label: 'My jobs', source: 'ffxiv/jobs', max: 3, roles: ['Main', 'Second', 'Alt'], headline: true },
    { id: 'world', type: 'text', display: 'stat', label: 'World', max: 30, placeholder: 'Gilgamesh (Aether)' },
    { id: 'race', type: 'choice', label: 'Race', optional: true, options: RACES.map((r) => ({ id: r.toLowerCase().replace(/[^a-z]+/g, '-'), name: r })) },
    { id: 'gc', type: 'choice', label: 'Grand Company', optional: true, options: [
      { id: 'maelstrom', name: 'Maelstrom' }, { id: 'twin-adder', name: 'Order of the Twin Adder' }, { id: 'immortal-flames', name: 'Immortal Flames' },
    ] },
    { id: 'fc', type: 'text', display: 'fav', label: 'Free Company', optional: true, max: 40, placeholder: 'Name and tag' },
    { id: 'ultimates', type: 'text', display: 'stat', label: 'Ultimates cleared', optional: true, max: 40, placeholder: 'UCoB, UWU, TEA...' },
    { id: 'style', type: 'chips', label: 'What I do', optional: true, max: 3, options: [
      { id: 'raider', name: 'Raider' }, { id: 'crafter', name: 'Crafter' }, { id: 'gatherer', name: 'Gatherer' }, { id: 'glamour', name: 'Glamour' },
      { id: 'roleplay', name: 'Roleplay' }, { id: 'housing', name: 'Housing' }, { id: 'mentor', name: 'Mentor' }, { id: 'story', name: 'Story first' },
    ] },
    { id: 'mount', type: 'text', display: 'fav', label: 'Favorite mount', optional: true, max: 40, placeholder: 'The one you always ride' },
  ],
}
