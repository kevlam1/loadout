// Valorant: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 10):
// - Tiers: valorant-api.com /v1/competitivetiers, newest table (Episode5_CompetitiveTierDataTable): Iron 1-3, Bronze 1-3,
//   Silver 1-3, Gold 1-3, Platinum 1-3, Diamond 1-3, Ascendant 1-3, Immortal 1-3, Radiant (no divisions).
//   The table gives no RR maximum, so points allow up to 9999.
// - Roles: the four role names on the playable agents (Controller, Duelist, Initiator, Sentinel).
// - Agents, weapons and maps: data/valorant/*.json (scripts/fetch-data.mjs).
const tier = (id, name, divisions) => ({ id, name, divisions, icon: `assets/icons/valorant/ranks/${id}.webp` })
const TIERS = [
  tier('iron', 'Iron', true), tier('bronze', 'Bronze', true), tier('silver', 'Silver', true), tier('gold', 'Gold', true),
  tier('platinum', 'Platinum', true), tier('diamond', 'Diamond', true), tier('ascendant', 'Ascendant', true),
  tier('immortal', 'Immortal', true), tier('radiant', 'Radiant', false),
]
// The role icons are white shapes: mono tells the page to draw them as a mask in the text color.
const role = (id, name) => ({ id, name, icon: `assets/icons/valorant/roles/${id}.webp`, mono: true })
const ROLES = [role('duelist', 'Duelist'), role('initiator', 'Initiator'), role('controller', 'Controller'), role('sentinel', 'Sentinel')]

export default {
  id: 'valorant',
  mainsLabel: 'Agents',
  ign: 'Name#TAG', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Top agents', source: 'valorant/agents', max: 3, roles: ['Main', 'Secondary', 'Pocket'], headline: true },
    { id: 'role', type: 'choice', label: 'Main role', options: [...ROLES, { id: 'flex', name: 'Flex' }] },
    { id: 'rank', type: 'rank', label: 'Competitive rank', tiers: TIERS, divisions: ['1', '2', '3'], points: { label: 'RR', max: 9999 } },
    { id: 'weapon', type: 'pick', label: 'Favorite weapon', source: 'valorant/weapons', optional: true },
    { id: 'map', type: 'pick', label: 'Favorite map', source: 'valorant/maps', optional: true },
    { id: 'worst-map', type: 'pick', label: 'Map I dodge', source: 'valorant/maps', optional: true },
    { id: 'learning', type: 'pick', label: "Agent I'm learning", source: 'valorant/agents', optional: true },
    { id: 'team-role', type: 'chips', label: 'What I do for the team', optional: true, max: 3, options: [
      { id: 'entry', name: 'Entry' }, { id: 'igl', name: 'IGL' }, { id: 'lurker', name: 'Lurker' }, { id: 'anchor', name: 'Anchor' },
      { id: 'support', name: 'Support' }, { id: 'op-main', name: 'Op main' }, { id: 'clutch', name: 'Clutch player' }, { id: 'comms', name: 'Good comms' },
    ] },
    { id: 'crosshair', type: 'text', label: 'Crosshair code', optional: true, max: 120, placeholder: '0;P;c;5;h;0;m;1;0l;4;0o;2;0a;1;0f;0;1b;0' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'The Bucky is a sniper' },
  ],
}
