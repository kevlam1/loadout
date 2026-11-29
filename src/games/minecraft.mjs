// Minecraft: the slots a player fills in to show who they are.
// Facts (log entry 75): nothing was copied; mobs, blocks and servers are typed in. The to-do list suggested showing a
// player head from a skin service; that would make the page call an outside site with the player's name, which the
// site never does, so it is left out.
export default {
  id: 'minecraft',
  mainsLabel: 'Mode',
  ign: 'Your Minecraft name',
  slots: [
    { id: 'mode', type: 'choice', label: 'How I play', headline: true, options: [
      { id: 'survival', name: 'Survival' }, { id: 'creative', name: 'Creative' }, { id: 'hardcore', name: 'Hardcore' },
      { id: 'servers', name: 'Servers and minigames' }, { id: 'modded', name: 'Modded' }, { id: 'redstone', name: 'Redstone' },
    ] },
    { id: 'edition', type: 'choice', label: 'Edition', options: [{ id: 'java', name: 'Java' }, { id: 'bedrock', name: 'Bedrock' }, { id: 'both', name: 'Both' }] },
    { id: 'server', type: 'text', display: 'fav', label: 'Favorite server', optional: true, max: 40, placeholder: 'Hypixel, a friends\' SMP...' },
    { id: 'mob', type: 'text', display: 'fav', label: 'Favorite mob', optional: true, max: 30, placeholder: 'Axolotl, Enderman...' },
    { id: 'block', type: 'text', display: 'fav', label: 'Favorite block', optional: true, max: 30, placeholder: 'Deepslate, cherry planks...' },
    { id: 'build', type: 'chips', label: 'Build style', optional: true, max: 3, options: [
      { id: 'medieval', name: 'Medieval' }, { id: 'modern', name: 'Modern' }, { id: 'cottage', name: 'Cottagecore' }, { id: 'farms', name: 'Big farms' },
      { id: 'megabuilds', name: 'Megabuilds' }, { id: 'dirt-hut', name: 'Proud dirt hut' },
    ] },
    { id: 'since', type: 'text', display: 'fav', label: 'Playing since', optional: true, max: 30, placeholder: 'Beta 1.7, 1.8, Caves and Cliffs...' },
  ],
}
