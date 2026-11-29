// Uma Musume: Pretty Derby: the slots a player fills in to show who they are.
// Facts (log entry 80): Wikipedia has no character list for the game (the list article does not exist), so horse
// girls are typed in. The four running styles and the race distances are the game's own (not rechecked).
export default {
  id: 'uma-musume',
  mainsLabel: 'Running style',
  ign: 'Trainer name or ID',
  slots: [
    { id: 'style', type: 'choice', label: 'Favorite running style', headline: true, options: [
      { id: 'front', name: 'Front Runner' }, { id: 'pace', name: 'Pace Chaser' }, { id: 'late', name: 'Late Surger' }, { id: 'end', name: 'End Closer' },
    ] },
    { id: 'favorites', type: 'text', display: 'fav', label: 'Favorite horse girls', max: 60, placeholder: 'Special Week, Gold Ship, Haru Urara...' },
    { id: 'distance', type: 'choice', label: 'Favorite distance', optional: true, options: [
      { id: 'sprint', name: 'Sprint' }, { id: 'mile', name: 'Mile' }, { id: 'medium', name: 'Medium' }, { id: 'long', name: 'Long' }, { id: 'dirt', name: 'Dirt' },
    ] },
    { id: 'support', type: 'text', display: 'fav', label: 'Favorite support card', optional: true, max: 40, placeholder: 'The one you always borrow' },
    { id: 'best', type: 'text', display: 'stat', label: 'Best race finish', optional: true, max: 40, placeholder: 'Won the Arima Kinen' },
    { id: 'server', type: 'choice', label: 'Version', optional: true, options: [{ id: 'global', name: 'Global' }, { id: 'japan', name: 'Japan' }] },
    { id: 'how', type: 'chips', label: 'How I play', optional: true, max: 3, options: [
      { id: 'champions', name: 'Champions Meeting' }, { id: 'collector', name: 'Collector' }, { id: 'story', name: 'Story and songs' },
      { id: 'f2p', name: 'Free to play' }, { id: 'horse-fan', name: 'Real racing fan' },
    ] },
  ],
}
