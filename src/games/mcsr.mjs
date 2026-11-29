// MCSR (Minecraft speedrunning): the slots a player fills in to show who they are.
// Facts (log entry 65): the categories are the common speedrun.com ones for Minecraft: Java Edition (Any% random and
// set seed, All Advancements); not rechecked against the site. MCSR Ranked elo is a number. Nothing was copied.
export default {
  id: 'mcsr',
  mainsLabel: 'Category',
  ign: 'Your Minecraft name',
  slots: [
    { id: 'category', type: 'choice', label: 'Main category', headline: true, options: [
      { id: 'any-rsg', name: 'Any% random seed' }, { id: 'any-ssg', name: 'Any% set seed' }, { id: 'aa', name: 'All Advancements' },
      { id: 'ranked', name: 'MCSR Ranked' }, { id: 'other', name: 'Something else' },
    ] },
    { id: 'pb', type: 'text', display: 'stat', label: 'Personal best', max: 20, placeholder: '9:42' },
    { id: 'elo', type: 'number', label: 'MCSR Ranked elo', optional: true, min: 0, max: 4000 },
    { id: 'version', type: 'text', display: 'fav', label: 'Version', optional: true, max: 20, placeholder: '1.16.1' },
    { id: 'split', type: 'text', display: 'fav', label: 'Favorite split strategy', optional: true, max: 60, placeholder: 'Bastion route, blind travel...' },
    { id: 'strengths', type: 'chips', label: 'Strongest at', optional: true, max: 3, options: [
      { id: 'overworld', name: 'Overworld' }, { id: 'bastions', name: 'Bastions' }, { id: 'fortress', name: 'Fortresses' },
      { id: 'blind', name: 'Blind travel' }, { id: 'stronghold', name: 'Strongholds' }, { id: 'end', name: 'End fight' },
    ] },
    { id: 'src', type: 'text', display: 'fav', label: 'speedrun.com name', optional: true, max: 30, placeholder: 'Your profile name' },
  ],
}
