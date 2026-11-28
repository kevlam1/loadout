// Teamfight Tactics: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 17):
// - Ranked tiers: Riot's "Teamfight Tactics Ranked FAQ" (support.riotgames.com, March 10, 2026): "the same Tiers are
//   available: Iron, Bronze, Silver, Gold, Platinum, Emerald, and Diamond, as well as Master, Grandmaster and
//   Challenger", with divisions IV to I below Master (as in League). Double Up: "the same metallic tiers ... with four
//   divisions per tier" (support article "TFT Double Up", April 9, 2025). The rank art is the same as League's, so the
//   League emblems are reused. Hyper Roll's ranks could not be confirmed, so there is no Hyper Roll slot.
// - Champions and traits: Set 17, the current regular set; Little Legends by species: data/tft/*.json.
const tier = (id, name, divisions) => ({ id, name, divisions, icon: `assets/icons/lol/ranks/${id}.webp` })
const TIERS = [
  tier('iron', 'Iron', true), tier('bronze', 'Bronze', true), tier('silver', 'Silver', true), tier('gold', 'Gold', true),
  tier('platinum', 'Platinum', true), tier('emerald', 'Emerald', true), tier('diamond', 'Diamond', true),
  tier('master', 'Master', false), tier('grandmaster', 'Grandmaster', false), tier('challenger', 'Challenger', false),
]
const rank = (id, label, optional) => ({ id, type: 'rank', label, optional, tiers: TIERS, divisions: ['IV', 'III', 'II', 'I'], points: { label: 'LP', max: 9999 } })

export default {
  id: 'tft',
  mainsLabel: 'Champions',
  ign: 'Name#TAG', // the in-game name field's hint
  slots: [
    // TFT players talk about their carry, so the roles are Carry / Tank / Flex rather than Main / Secondary / Pocket.
    { id: 'mains', type: 'multi-pick', label: 'Favorite champions (Set 17)', source: 'tft/champions', max: 3, roles: ['Carry', 'Tank', 'Flex'], headline: true },
    { id: 'traits', type: 'multi-pick', label: 'Favorite traits', source: 'tft/traits', max: 3 },
    rank('rank', 'Ranked', false),
    rank('double-up', 'Double Up', true),
    { id: 'legend', type: 'pick', label: 'Little Legend', source: 'tft/legends', optional: true },
    { id: 'comp', type: 'text', display: 'fav', label: 'Go-to comp', optional: true, max: 60, placeholder: 'Reroll Briar with Anima' },
    { id: 'playstyle', type: 'chips', label: 'Playstyle', optional: true, max: 3, options: [
      { id: 'reroll', name: 'Reroll' }, { id: 'fast-8', name: 'Fast 8' }, { id: 'flex', name: 'Flex' }, { id: 'econ', name: 'Econ' },
      { id: 'lose-streak', name: 'Lose-streak' }, { id: 'win-streak', name: 'Win-streak' }, { id: 'forcer', name: 'One-comp forcer' },
      { id: 'augment-gambler', name: 'Augment gambler' }, { id: 'scouter', name: 'Always scouting' },
    ] },
    { id: 'duo', type: 'text', display: 'fav', label: 'Double Up partner', optional: true, max: 32, placeholder: 'Their name' },
    { id: 'top4', type: 'number', label: 'Top 4 rate', optional: true, min: 0, max: 100, unit: '%' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'Fast 8 is always right' },
  ],
}
