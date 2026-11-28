// Marvel Snap: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 29):
// - The ladder runs from rank 1 to 100, and 100 is Infinite (Dot Esports and Prima Games guides). The guides disagree on
//   the names of the steps in between, so the rank is typed in and shown as a stat.
// - No card or location list could be used yet: Marvel Snap Zone's robots.txt disallows its card endpoint (/getinfo/)
//   for every robot and blocks AI crawlers outright; snap.fan's terms discourage automated scraping and offer bulk card
//   data on request; the official site has no card list; no openly licensed dataset was found. So the favorite card,
//   location and deck are typed in, and the headline is the deck archetype. Card pickers wait on Kevin ("Needs Kevin").
// - "On Reveal" and "Ongoing" are the game's own ability keywords; the other archetypes are common community names.
export default {
  id: 'marvel-snap',
  mainsLabel: 'Archetype',
  slots: [
    { id: 'archetype', type: 'choice', label: 'Favorite archetype', headline: true, options: [
      { id: 'on-reveal', name: 'On Reveal' }, { id: 'ongoing', name: 'Ongoing' }, { id: 'destroy', name: 'Destroy' },
      { id: 'discard', name: 'Discard' }, { id: 'move', name: 'Move' }, { id: 'bounce', name: 'Bounce' }, { id: 'ramp', name: 'Ramp' },
      { id: 'zoo', name: 'Zoo' }, { id: 'control', name: 'Control' }, { id: 'combo', name: 'Combo' },
    ] },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', max: 30, placeholder: 'Infinite', help: 'Rank 1 to 100, then Infinite' },
    { id: 'fav-card', type: 'text', display: 'fav', label: 'Favorite card', max: 40, placeholder: 'The card you always find room for' },
    { id: 'collection-level', type: 'number', label: 'Collection level', optional: true, min: 1, max: 100000, integer: true },
    { id: 'snap-style', type: 'chips', label: 'When I snap', optional: true, max: 2, options: [
      { id: 'turn-one', name: 'Snaps turn 1' }, { id: 'when-ahead', name: 'Snaps when ahead' }, { id: 'bluffer', name: 'Bluffer' },
      { id: 'retreats-early', name: 'Retreats early' }, { id: 'never-retreats', name: 'Never retreats' },
    ] },
    { id: 'modes', type: 'chips', label: 'What I play', optional: true, max: 3, options: [
      { id: 'ranked', name: 'Ranked' }, { id: 'conquest', name: 'Conquest' }, { id: 'events', name: 'Limited-time events' }, { id: 'friendly', name: 'Friendly battles' },
    ] },
    { id: 'deck', type: 'text', display: 'fav', label: 'Go-to deck', optional: true, max: 60, placeholder: 'Ongoing control' },
    { id: 'location', type: 'text', display: 'fav', label: 'Favorite location', optional: true, max: 40, placeholder: 'The one you hope to see' },
    { id: 'variant', type: 'text', display: 'fav', label: 'Favorite variant', optional: true, max: 60, placeholder: 'The art you show off' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Retreating is a skill' },
  ],
}
