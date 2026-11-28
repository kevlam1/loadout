// Destiny 2: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 37), without Bungie's API (it needs a key, which is on the "Needs Kevin" list):
// - Classes: Titan, Hunter, Warlock, from the enum names in DIM's d2-additional-info (MIT), generated-enums.ts
//   (ArmorSkinsTitan..., ArmorSkinsHunter..., ArmorSkinsWarlock...).
// - Subclasses: Arc, Solar, Void, Stasis and Strand from the same enums (HunterArcSupers, SharedStrandFragments...);
//   Prismatic from Bungie's own article "Dev Insights: Prismatic Deep Dive" (bungie.net).
// - Activities: d2-additional-info's source keys include raid, dungeon, crucible, trials, ironbanner, gambit,
//   nightfall and strikes.
// - Exotic and raid names have no key-free list with proper spelling, so they are typed in.
export default {
  id: 'destiny-2',
  mainsLabel: 'Class',
  ign: 'Name#1234', // the in-game name field's hint
  slots: [
    { id: 'class', type: 'choice', label: 'Main class', headline: true, options: [
      { id: 'titan', name: 'Titan' }, { id: 'hunter', name: 'Hunter' }, { id: 'warlock', name: 'Warlock' },
    ] },
    { id: 'subclass', type: 'choice', label: 'Favorite subclass', options: [
      { id: 'arc', name: 'Arc' }, { id: 'solar', name: 'Solar' }, { id: 'void', name: 'Void' },
      { id: 'stasis', name: 'Stasis' }, { id: 'strand', name: 'Strand' }, { id: 'prismatic', name: 'Prismatic' },
    ] },
    { id: 'exotic-weapon', type: 'text', display: 'fav', label: 'Favorite exotic weapon', max: 40, placeholder: 'The one you always equip' },
    { id: 'raid-clears', type: 'number', label: 'Raid clears', optional: true, min: 0, max: 100000, integer: true },
    { id: 'exotic-armor', type: 'text', display: 'fav', label: 'Favorite exotic armor', optional: true, max: 40, placeholder: 'Your build starts here' },
    { id: 'title', type: 'text', display: 'fav', label: 'Title I wear', optional: true, max: 30, placeholder: 'The seal you show off' },
    { id: 'raid', type: 'text', display: 'fav', label: 'Favorite raid', optional: true, max: 40, placeholder: 'The one you would run again tonight' },
    { id: 'activities', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'raids', name: 'Raids' }, { id: 'dungeons', name: 'Dungeons' }, { id: 'crucible', name: 'Crucible' },
      { id: 'trials', name: 'Trials' }, { id: 'iron-banner', name: 'Iron Banner' }, { id: 'gambit', name: 'Gambit' },
      { id: 'nightfalls', name: 'Nightfalls' }, { id: 'strikes', name: 'Strikes' },
    ] },
    { id: 'clan', type: 'text', display: 'fav', label: 'Clan', optional: true, max: 40, placeholder: 'Your clan name' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Fashion is the true endgame' },
  ],
}
