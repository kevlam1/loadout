// 2XKO: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 57), all on Riot's site, 2xko.riotgames.com:
// - Champions: the 18 in the champion gallery (data/2xko/champions.json), with League's names and icons.
// - A team is a duo: Wikipedia's article says players "switch between their Point (primary) and Assist (secondary)
//   characters", so the headline is two champions, Point and Assist.
// - Fuses: the six named in Riot's patch notes: Freestyle, Juggernaut, 2X Assist, Double Down, Sidekick (1.0.1 to 1.1.3)
//   and Teamfight ("a new Fuse", patch 1.2.1, May 11, 2026).
// - Ranked tiers: patch 1.2.1's rewards list "Iron ... Bronze ... Silver ... Gold ... Platinum ... Emerald ... Diamond
//   ... Master ... Grandmaster ... Challenger" (patch 1.0.3 lists the same ten). Divisions were not checked, so a tier
//   has none, and 2XKO's emblems differ from League's, so there are no rank pictures.
// - Riot announced on August 20, 2026 that active development ends by the end of 2026, with servers staying up.
const tier = (id, name) => ({ id, name, divisions: false })
const TIERS = [
  tier('iron', 'Iron'), tier('bronze', 'Bronze'), tier('silver', 'Silver'), tier('gold', 'Gold'), tier('platinum', 'Platinum'),
  tier('emerald', 'Emerald'), tier('diamond', 'Diamond'), tier('master', 'Master'), tier('grandmaster', 'Grandmaster'),
  tier('challenger', 'Challenger'),
]

export default {
  id: '2xko',
  mainsLabel: 'Duo',
  ign: 'Name#TAG',
  slots: [
    { id: 'duo', type: 'multi-pick', label: 'My duo', source: '2xko/champions', max: 2, roles: ['Point', 'Assist'], headline: true, help: 'Your two, point first' },
    { id: 'fuse', type: 'choice', label: 'Fuse', options: [
      { id: 'freestyle', name: 'Freestyle' }, { id: 'juggernaut', name: 'Juggernaut' }, { id: '2x-assist', name: '2X Assist' },
      { id: 'double-down', name: 'Double Down' }, { id: 'sidekick', name: 'Sidekick' }, { id: 'teamfight', name: 'Teamfight' },
    ] },
    { id: 'rank', type: 'rank', label: 'Ranked', tiers: TIERS },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 2, options: [
      { id: 'rushdown', name: 'Rushdown' }, { id: 'zoner', name: 'Zoner' }, { id: 'mixups', name: 'Mix-ups' },
      { id: 'tag-combos', name: 'Tag combos' }, { id: 'assist-calls', name: 'Assist caller' }, { id: 'parry', name: 'Parry fiend' },
    ] },
    { id: 'partner', type: 'text', display: 'fav', label: 'Duo partner', optional: true, max: 32, placeholder: 'Who you queue with' },
    { id: 'combo', type: 'text', display: 'fav', label: 'Go-to combo', optional: true, max: 60, placeholder: 'Your bread and butter' },
    { id: 'wish', type: 'pick', label: 'League champion I want in 2XKO', source: 'lol/champions', optional: true },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Freestyle is still too strong' },
  ],
}
