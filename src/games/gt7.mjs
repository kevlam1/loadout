// Gran Turismo 7: the slots a player fills in to show who they are.
// Facts (log entry 83): Driver Rating runs E, D, C, B, A, A+ and S, and Sportsmanship Rating E to S (the game's own;
// not rechecked against a source). Nothing was copied; cars, makers and tracks are typed in.
const DR = ['E', 'D', 'C', 'B', 'A', 'A+', 'S']
const SR = ['E', 'D', 'C', 'B', 'A', 'S']
const opts = (list) => list.map((r) => ({ id: r.toLowerCase().replace('+', '-plus'), name: r }))
export default {
  id: 'gt7',
  mainsLabel: 'Driver Rating',
  ign: 'Your PSN name',
  slots: [
    { id: 'dr', type: 'choice', display: 'stat', label: 'Driver Rating', headline: true, options: opts(DR) },
    { id: 'sr', type: 'choice', display: 'stat', label: 'Sportsmanship Rating', optional: true, options: opts(SR) },
    { id: 'car', type: 'text', display: 'fav', label: 'Favorite car', max: 40, placeholder: 'Mazda RX-7 Spirit R...' },
    { id: 'maker', type: 'text', display: 'fav', label: 'Favorite manufacturer', optional: true, max: 30, placeholder: 'Porsche, Honda...' },
    { id: 'track', type: 'text', display: 'fav', label: 'Favorite track', optional: true, max: 40, placeholder: 'Nürburgring, Suzuka...' },
    { id: 'setup', type: 'choice', label: 'I drive with', optional: true, options: [
      { id: 'wheel', name: 'Wheel and pedals' }, { id: 'controller', name: 'Controller' }, { id: 'vr', name: 'PS VR2' },
    ] },
    { id: 'style', type: 'chips', label: 'How I race', optional: true, max: 3, options: [
      { id: 'sport', name: 'Sport mode' }, { id: 'collector', name: 'Car collector' }, { id: 'tuner', name: 'Tuner' },
      { id: 'photographer', name: 'Scapes photographer' }, { id: 'time-trials', name: 'Time trials' }, { id: 'clean', name: 'Clean racer' },
    ] },
  ],
}
