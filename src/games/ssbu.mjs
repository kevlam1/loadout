// Super Smash Bros. Ultimate (log entry 71): 89 fighters, 76 plus 13 DLC (data/ssbu/fighters.json). Elite Smash and
// Global Smash Power are shown in the game; both are typed in here. Alt costumes are numbered 1 to 8 in the game.
import { smashGame } from './smash-common.mjs'
export default smashGame('ssbu', {
  rank: { id: 'gsp', type: 'text', display: 'stat', label: 'GSP or Elite Smash', max: 30, placeholder: 'Elite Smash, 14.2M' },
  extras: [
    { id: 'costume', type: 'number', label: 'Main\'s costume number', optional: true, min: 1, max: 8 },
    { id: 'mii', type: 'text', display: 'fav', label: 'Mii Fighter moveset', optional: true, max: 30, placeholder: '1111, 3122...' },
  ],
})
