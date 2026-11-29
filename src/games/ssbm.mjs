// Super Smash Bros. Melee (log entry 71): 26 fighters (data/ssbm/fighters.json). Played on GameCube controllers or
// box controllers, often notched; netplay through Slippi.
import { smashGame } from './smash-common.mjs'
export default smashGame('ssbm', {
  controllers: [{ id: 'gamecube', name: 'GameCube controller' }, { id: 'notched', name: 'Notched controller' }, { id: 'box', name: 'Box controller' }],
  extras: [
    { id: 'tech', type: 'text', display: 'fav', label: 'Favorite tech', optional: true, max: 40, placeholder: 'Wavedash, shine, multishine...' },
    { id: 'slippi', type: 'text', display: 'fav', label: 'Slippi code', optional: true, max: 12, placeholder: 'ABCD#123' },
  ],
})
