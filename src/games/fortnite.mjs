// Fortnite: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 41):
// - Outfits: Fortnite-API, 2898 after leaving out NPCs and placeholders (data/fortnite/outfits.json), names only.
// - Modes: Fortnite-API's playlist names include Zero Build, Reload, Festival, Creative, Ranked and Blitz Royale;
//   Battle Royale is the mode the outfit list itself belongs to (/cosmetics/br).
// - Ranked tiers were not checked, so the rank is typed in.
// - Epic's Fan Content Policy asks for its disclaimer on every page with this content: it is in the footer and credits.
export default {
  id: 'fortnite',
  mainsLabel: 'Skins',
  ign: 'Your Epic name',
  slots: [
    { id: 'skins', type: 'multi-pick', label: 'Favorite skins', source: 'fortnite/outfits', max: 3, headline: true, help: 'Up to 3, your go-to first' },
    { id: 'mode', type: 'choice', label: 'Mode I play most', options: [
      { id: 'battle-royale', name: 'Battle Royale' }, { id: 'zero-build', name: 'Zero Build' }, { id: 'reload', name: 'Reload' },
      { id: 'blitz', name: 'Blitz Royale' }, { id: 'creative', name: 'Creative' }, { id: 'festival', name: 'Festival' },
    ] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'As the game shows it' },
    { id: 'wins', type: 'number', label: 'Wins', optional: true, min: 0, max: 100000, integer: true },
    { id: 'drop', type: 'text', display: 'fav', label: 'Favorite drop spot', optional: true, max: 40, placeholder: 'Where you always land' },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'builder', name: 'Builder' }, { id: 'box-fighter', name: 'Box fighter' }, { id: 'sniper', name: 'Sniper' },
      { id: 'fashion', name: 'Fashion' }, { id: 'squad-leader', name: 'Squad leader' }, { id: 'chill', name: 'Here for the vibes' },
    ] },
    { id: 'emote', type: 'text', display: 'fav', label: 'Favorite emote', optional: true, max: 40, placeholder: 'The one you always use' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Zero Build is the real game' },
  ],
}
