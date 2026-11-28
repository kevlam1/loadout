// Chess: the slots a player fills in to show who they are.
// Facts checked 2026-11-28 (log entry 24):
// - Openings: Lichess's chess-openings (CC0), 149 families (data/chess/openings.json).
// - Titles: FIDE Handbook, chapter B01 (2024 regulations): Grandmaster (GM), International Master (IM), FIDE Master (FM),
//   Candidate Master (CM), and Woman Grandmaster (WGM), Woman International Master (WIM), Woman FIDE Master (WFM),
//   Woman Candidate Master (WCM).
// - Pieces: Lichess's "fantasy" set by Maurizio Monge (MIT), copied as SVG.
// - Ratings are typed in (no site APIs), 100 to 4000.
const piece = (id, name) => ({ id, name, icon: `assets/icons/chess/pieces/${id}.svg` })
const rating = (id, label, optional) => ({ id, type: 'number', label, optional, min: 100, max: 4000, integer: true })

export default {
  id: 'chess',
  mainsLabel: 'Openings',
  ign: 'Chess.com or Lichess username', // the in-game name field's hint
  slots: [
    { id: 'mains', type: 'multi-pick', label: 'Favorite openings', source: 'chess/openings', max: 3, roles: ['As White', 'As Black', 'Surprise weapon'], headline: true },
    rating('chesscom-rapid', 'Chess.com rapid', false),
    { id: 'time-control', type: 'choice', label: 'Favorite time control', options: [
      { id: 'bullet', name: 'Bullet' }, { id: 'blitz', name: 'Blitz' }, { id: 'rapid', name: 'Rapid' }, { id: 'classical', name: 'Classical' }, { id: 'daily', name: 'Daily / correspondence' },
    ] },
    { id: 'piece', type: 'choice', label: 'Favorite piece', options: [piece('k', 'King'), piece('q', 'Queen'), piece('r', 'Rook'), piece('b', 'Bishop'), piece('n', 'Knight'), piece('p', 'Pawn')] },
    rating('chesscom-blitz', 'Chess.com blitz', true),
    rating('chesscom-bullet', 'Chess.com bullet', true),
    rating('lichess-rapid', 'Lichess rapid', true),
    rating('lichess-blitz', 'Lichess blitz', true),
    { id: 'title', type: 'choice', label: 'FIDE title', optional: true, options: [
      { id: 'gm', name: 'GM' }, { id: 'im', name: 'IM' }, { id: 'fm', name: 'FM' }, { id: 'cm', name: 'CM' },
      { id: 'wgm', name: 'WGM' }, { id: 'wim', name: 'WIM' }, { id: 'wfm', name: 'WFM' }, { id: 'wcm', name: 'WCM' },
    ] },
    { id: 'style', type: 'chips', label: 'Style', optional: true, max: 3, options: [
      { id: 'attacker', name: 'Attacker' }, { id: 'positional', name: 'Positional' }, { id: 'gambiteer', name: 'Gambiteer' },
      { id: 'endgame', name: 'Endgame grinder' }, { id: 'tactician', name: 'Tactician' }, { id: 'speed', name: 'Speed demon' },
      { id: 'puzzles', name: 'Puzzle addict' }, { id: 'theory', name: 'Theory nerd' },
    ] },
    { id: 'hero', type: 'text', display: 'fav', label: 'Favorite player', optional: true, max: 40, placeholder: 'Who you love to watch' },
    { id: 'hot-take', type: 'text', label: 'Hot take', optional: true, max: 80, placeholder: 'The London is a fine opening' },
  ],
}
