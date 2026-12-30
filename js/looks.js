// What to look for in the rounds of a fight: three sentences for every kind of puzzle. Each one has to be true for every puzzle of its kind.
const L = {
  fork: ['There is a fork in here. Where does it start?', 'Look for one move with two targets.', 'Who can attack two at once?'],
  pin: ['There is a pin in here. Look along the lines!', 'Somebody can not move, because of who stands behind him.', 'Who is stuck? Use it!'],
  skewer: ['There is a skewer in here. Look along the lines!', 'Attack the big one. Who stands behind it?', 'The big one runs, and the one behind it is yours.'],
  discoveredAttack: ['Somebody steps aside, and somebody else attacks.', 'Who hides behind whom? Open the line!', 'One move opens a line. Which one?'],
  capturingDefender: ['Somebody in there has a job. Take the guard!', 'Who protects it? Get rid of him first.', 'Without the bodyguard, everything falls.'],
  trappedPiece: ['One of their pieces has no way out. Which one?', 'Look for somebody with nowhere to go.', 'Close the last door!'],
  hangingPiece: ['Something in there is not protected well enough. What is it?', 'Count who protects what. Somebody was forgotten!', 'They left something behind. Go and get it!'],
  mateIn1: ['Checkmate in one move. Which one is it?', 'One move, and the game is over!', 'Look at every check. One of them ends the game.'],
  backRankMate: ['Their king has no window. Look at his back row!', 'Who protects the back row? Not enough people!', 'Get somebody to the back row, and it is over.'],
  promotion: ['One of your pawns wants to be a queen. Help him!', 'How does the pawn get through?', 'Clear the road for your pawn!'],
  advancedPawn: ['One of your pawns is far ahead. He decides this one.', 'Look at your pawn at the front. He is the star here.', 'The further the pawn, the bigger the fear. Use it!'],
  enPassant: ['Remember the rule that everybody googles? You need it here.', 'Keep an eye on the pawns. One of them can do something strange.', 'The strange pawn move is hiding in here.'],
  defensiveMove: ['First look at what they want. Then answer it.', 'This one is about staying safe.', 'No panic. One move keeps everything together.'],
  attackingF2F7: ['Everything here is about their weakest pawn.', 'Their weakest pawn starts right next to the king. Look there!', 'Bring one more to the weak pawn!'],
  opening: ['The game just began, and somebody was careless already.', 'Somebody forgot something in the opening.', 'Traps live in the opening. Find this one!'],
  quietMove: ['Somewhere in here is a quiet move that wins.', 'Not every strong move makes noise.', 'Slow down. A quiet move is the key here.'],
  exposedKing: ['Their king has hardly any friends around him. Look at every check!', 'Nobody looks after that king. Go!', 'Every check is worth a look here.'],
  sacrifice: ['Give something away, and get more back!', 'This one costs something. It is worth it.', 'What would you never dare to give? Look again!'],
  kingsideAttack: ['All eyes on their king!', 'Attack! Who can still help?', 'Their king is in trouble. Look at every check!'],
  pawnEndgame: ['Only kings and pawns. Count the steps!', 'Your king is a strong piece now. Use him!', 'One step can decide this one. Count!'],
  rookEndgame: ['Rooks and pawns. Look at every check first!', 'Keep your rook busy. Who can he bother?', 'A lazy rook loses games. Wake him up!'],
  mateIn2: ['Checkmate in two moves. How does it start?', 'Think of the last picture first. How do you get there?', 'Two moves, and it is over. What comes first?'],
  smotheredMate: ['Their king is locked in by his own friends. Who can still reach him?', 'Remember who can jump over everybody.', 'He has no room to breathe. Give check!'],
  deflection: ['Somebody is busy protecting. Lure him away!', 'Who has to stay where he is? Make him move!', 'Who protects too much at once?'],
  doubleCheck: ['Two checks with one move. Find it!', 'Against two checks only the king can move. Use it!', 'One gives check. Who else?'],
  endgame: ['Few pieces are left. Every move counts.', 'Few pieces, so look at every single one.', 'Who gets there first? Count the steps!'],
  short: ['Checks first, then captures, then threats.', 'What did their last move change?', 'Ten seconds for the three questions. Then play!'],
};
const ANY = L.short;
/** themes: what the lesson is about, own: everything the puzzle is about, n: which round */
export function lookFor(themes, own, n) { const T = Array.isArray(themes) ? themes : [themes], k = T.find(t => L[t] && own.includes(t)) || T.find(t => T.length === 1 && L[t]); return (L[k] || ANY)[n % 3]; }
export const LOOKS = Object.values(L).flat();
export const ROUNDS = { first: 'Find the hit!', more: ['Again!', 'Next round!', 'Keep hitting!'], last: 'One more hit!', heart: 'Last heart. Careful!' };
