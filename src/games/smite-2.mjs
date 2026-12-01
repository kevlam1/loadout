// Smite 2: the slots a player fills in to show who they are.
// Facts (log entry 86): smite2.com builds its god list with scripts from an internal API (entry 20), and Wikipedia's
// "Smite_2" redirects to the first game's article, whose god table is Smite 1's roster. So gods are typed in. The five
// Conquest roles are the game's own (not rechecked), and so are the pantheons offered below.
const ROLES = ['Solo', 'Jungle', 'Mid', 'Carry', 'Support']
const PANTHEONS = ['Greek', 'Norse', 'Egyptian', 'Chinese', 'Hindu', 'Japanese', 'Mayan', 'Roman', 'Celtic', 'Arthurian', 'Yoruba', 'Polynesian', 'Slavic', 'Voodoo', 'Great Old Ones']
const opt = (n) => ({ id: n.toLowerCase().replace(/[^a-z]+/g, '-'), name: n })
export default {
  id: 'smite-2',
  mainsLabel: 'Role',
  ign: 'Your Smite name',
  slots: [
    { id: 'role', type: 'choice', label: 'Main role', headline: true, options: ROLES.map(opt) },
    { id: 'gods', type: 'text', display: 'fav', label: 'Top gods', max: 60, placeholder: 'Thor, Ymir, Anubis' },
    { id: 'rank', type: 'text', display: 'stat', label: 'Ranked', optional: true, max: 30, placeholder: 'Diamond II' },
    { id: 'pantheon', type: 'choice', label: 'Favorite pantheon', optional: true, options: PANTHEONS.map(opt) },
    { id: 'item', type: 'text', display: 'fav', label: 'Favorite item', optional: true, max: 30, placeholder: 'The one in every build' },
    { id: 'mode', type: 'choice', label: 'Favorite mode', optional: true, options: ['Conquest', 'Arena', 'Joust', 'Assault'].map(opt) },
    { id: 'from-smite-1', type: 'choice', label: 'Played Smite 1', optional: true, options: [{ id: 'yes', name: 'Since Smite 1' }, { id: 'new', name: 'New with Smite 2' }] },
  ],
}
