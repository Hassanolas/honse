// The words real players use. [word, what it is, what one says, when one says it, a board that shows it, an arrow on it].
// Learned in groups of four (GROUPS), one group after the other. New words go to the end: what somebody knows is kept by number.
// tests/check-words.mjs looks at every board.
export const WORDS = [
  ['Tempo', 'One move. Time, basically.', 'That costs a tempo.', 'Somebody moves the same piece twice in the opening.', 'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR', 'c3d5'],
  ['Development', 'Bringing your pieces out.', 'I was ahead in development.', 'Your pieces are out, and theirs still sleep.', 'rnbqkbnr/1p3p2/p1ppp1pp/8/2BPP3/2N2N2/PPP2PPP/R1BQ1RK1'],
  ['Theory', 'Moves that people know by heart.', 'That is still theory.', 'The first moves of an opening you learned.', 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R'],
  ['Out of book', 'The moment when nobody knows the moves any more.', 'We were out of book by move eight.', 'Any game, really.'],
  ['Initiative', 'They have to answer you, move after move.', 'I had the initiative.', 'You attack, and they only defend.'],
  ['Compensation', 'What you get back for something you gave away.', 'I had compensation for the pawn.', 'You are a pawn down, but your pieces are everywhere.', 'r1bqkb1r/pppp1ppp/2n2n2/8/2B1P3/2N2N2/PB3PPP/R2QK2R'],
  ['Sharp', 'One wrong move, and it is over.', 'It got very sharp.', 'Both kings are in danger.', 'rnbqkb1r/pppp1p1p/5n2/4N3/2B1PppP/8/PPPP2P1/RNBQK2R'],
  ['Solid', 'Safe, and hard to attack.', 'I kept it solid.', 'Nothing happened, and you are fine with that.', 'r1bqk2r/pp1nbppp/2p1pn2/3p4/2PP4/2N1PN2/PP3PPP/R1BQKB1R'],
  ['Outpost', 'A square where no pawn can chase your piece away.', 'That knight is on a great outpost.', 'A horse in the middle that nobody can kick out.', 'r4rk1/pp3ppp/3p4/3N4/4P3/8/PPP2PPP/R4RK1'],
  ['Open file', 'A line without any pawns on it.', 'I took the open file.', 'Your rook has a free road up the board.', '4r1k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1', 'd1d7'],
  ['Bad bishop', 'A bishop who stands behind his own pawns.', 'They are stuck with the bad bishop.', 'Their pawns stand on the same colour as their bishop.', '2b3k1/1p4pp/p3p3/3p1p2/3P1P2/4PN2/PP4PP/6K1'],
  ['The bishop pair', 'You have both bishops, and they don\'t.', 'I have the bishop pair.', 'You traded a knight for one of their bishops.', 'r4rk1/ppp2ppp/2n2n2/8/8/2BB4/PPP2PPP/R4RK1'],
  ['The exchange', 'A rook against a knight or a bishop.', 'I was up the exchange.', 'You won a rook and gave a knight or a bishop for it.', '6k1/5ppp/4n3/8/8/8/5PPP/3R2K1'],
  ['Weak squares', 'Squares that no pawn can protect any more.', 'The dark squares were very weak.', 'The pawns in front of a king have moved.', '5rk1/5p1p/6pQ/8/8/6N1/5PPP/6K1'],
  ['Prophylaxis', 'Stopping their plan before it starts.', 'A bit of prophylaxis.', 'You made a small quiet move, and it stopped something.', 'rnbqkb1r/ppp2ppp/3p1n2/4p3/2B1P3/3P1N1P/PPP2PP1/RNBQK2R', 'h3g4'],
  ['In-between move', 'You don\'t take back at once. First there is a check, or a bigger threat.', 'I had an in-between move there.', 'Everybody expects you to take back, and you don\'t.'],
  ['Passed pawn', 'No pawn of theirs can stop it any more.', 'The passed pawn decided it.', 'One of your pawns is on the way to a queen.', '6k1/5ppp/8/3P4/8/8/5PPP/6K1', 'd5d8'],
  ['Technique', 'Winning what is already won.', 'The rest was technique.', 'You are a rook up. Say it calmly.', '5k2/5ppp/8/8/8/8/5PPP/3R2K1'],
  ['Zugzwang', 'You have to move, and every move makes it worse.', 'It was zugzwang.', 'Only in endgames, and only when it is true. People check this one.', '8/8/8/4pK2/3kP3/8/8/8'],
  ['Fortress', 'The weaker side builds a wall that nobody gets through.', 'I held a fortress.', 'You were losing, and they could not get in.', 'k7/8/K7/P7/8/4B3/8/8'],
  ['Swindle', 'Saving a lost game with a trick.', 'I swindled it.', 'You were lost. They didn\'t notice.'],
  ['Time trouble', 'Almost no time left.', 'We were both in time trouble.', 'The last ten moves took twenty seconds.'],
  ['Post-mortem', 'Talking about the game right after it.', 'Do you want to look at it again?', 'Right after the handshake. This is what real players do.'],
  ['The question', 'Works after every game.', 'Did you consider the knight jump?', 'Ask it about any move. They will look.'],
  // pawns
  ['Doubled pawns', 'Two of them behind each other.', 'I gave them doubled pawns.', 'You took something, and a pawn had to take back sideways.', 'r1bqkb1r/ppp2ppp/2p2n2/4p3/4P3/3P1N2/PPP2PPP/RNBQK2R'],
  ['Isolated pawn', 'A pawn without a friend next to it.', 'I played against the isolated pawn.', 'Their pawn in the middle stands all alone.', 'r4rk1/pp3ppp/4pn2/8/3P4/5N2/PP3PPP/R4RK1'],
  ['Backward pawn', 'The others walked ahead, and it can\'t follow.', 'That pawn is backward.', 'Your rook looks at a pawn that has been left behind.', 'r4rk1/pp3ppp/3p1n2/2p1p3/4P3/2N5/PPP2PPP/3R1RK1', 'd1d6'],
  ['Pawn chain', 'Pawns that protect each other, one after the other.', 'You attack a chain at the base.', 'The middle is closed, and everybody asks where to start.', 'rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/2P5/PP3PPP/RNBQKBNR'],
  // kings
  ['Back rank', 'The last row, where a king gets locked in behind his own pawns.', 'My back rank was weak.', 'A rook comes down, and your king can\'t get out.', '3r2k1/5ppp/8/8/8/8/5PPP/6K1', 'd8d1'],
  ['Luft', 'German for air. One small pawn step, so the king can breathe.', 'First I made some luft.', 'You moved a pawn next to your king, just to be safe.', 'r5k1/5pp1/7p/8/8/7P/5PP1/R5K1'],
  ['Opposite castling', 'One king left, the other one right.', 'We castled on opposite sides, so it was a race.', 'Both of you throw pawns at the other king.', '2kr3r/ppp2ppp/2n2n2/8/8/2N2N2/PPP2PPP/R4RK1'],
  ['Fianchetto', 'The bishop lives next to the corner and looks down the long diagonal.', 'I like to fianchetto.', 'Say it the Italian way: fian-ket-to.', 'rnbqk2r/ppppppbp/6pn/8/8/8/PPPPPPPP/RNBQKBNR', 'g7b2'],
  // tricks with a name
  ['Double check', 'Two of them give check at once. Only the king can move.', 'It was a double check.', 'Nobody can block it, nobody can take. He has to run.', 'r1bqk2r/pppp1ppp/5N2/8/8/8/PPPP1PPP/R1BQR1K1'],
  ['Battery', 'Two pieces behind each other on one line.', 'I set up a battery.', 'Queen and bishop look at the same square next to the king.', 'r4rk1/ppp2ppp/5n2/8/8/3Q4/PPB2PPP/R4RK1', 'd3h7'],
  ['Smothered mate', 'The king is surrounded by his own people, and a knight finishes it.', 'I got a smothered mate.', 'The nicest one there is. Say it slowly.', 'r5rk/5Npp/8/8/8/8/5PPP/6K1'],
  ['Overloaded', 'One guard with two jobs.', 'The queen was overloaded.', 'She protects two things. You take one, and the other one falls.', '3q2k1/5ppp/8/3n4/7b/5N2/8/3R2K1', 'd1d5'],
  // trades
  ['Material', 'Everything you still have, added up.', 'I was up material.', 'You have more than they do. It sounds better than "more".'],
  ['Minor piece', 'A knight or a bishop.', 'I was up a minor piece.', 'You won a knight for free.'],
  ['Simplify', 'Trading when you are ahead, so less can go wrong.', 'I just simplified.', 'You are a piece up, and you trade the queens.'],
  ['Hanging', 'Nobody protects it.', 'That was just hanging.', 'Somebody asks how you won the bishop.'],
  // endgames
  ['Opposition', 'The kings face each other. Whoever has to move must step aside.', 'I had the opposition.', 'Only kings and pawns are left.', '8/8/3k4/8/3K4/3P4/8/8'],
  ['Opposite bishops', 'Yours walks on light squares, theirs on dark. They never meet.', 'Opposite bishops, so it was very drawish.', 'You are a pawn up, and you still can\'t win.', '6k1/5ppp/4b3/8/8/4B3/5PPP/6K1'],
  ['Perpetual', 'Check after check after check. A draw.', 'I had a perpetual.', 'You were losing, and your queen didn\'t stop.'],
  ['Underpromotion', 'Taking a knight or a rook instead of a queen.', 'I underpromoted.', 'You needed a knight, right now, with check.'],
  // online
  ['Flag', 'The time runs out.', 'They flagged me.', 'You were winning, and your clock was not.'],
  ['Premove', 'A move you enter before they have moved.', 'I premoved it.', 'That is why you gave away the queen.'],
  ['Tilt', 'Playing on, angry, after a loss.', 'I was on tilt.', 'Five losses in one evening.'],
  ['Elo', 'The number behind your name. It was a person: Arpad Elo.', 'What is your Elo?', 'The first question everywhere. The usual answer: "Online, or real?"'],
  // attack
  ['Sacrifice', 'You give something away on purpose.', 'I sacrificed a piece for the attack.', 'On purpose. That part matters.', 'r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R'],
  ['Pawn storm', 'Your pawns run at their king.', 'I went for the pawn storm.', 'Your king is on the other side, so you can.', 'r4rk1/ppp2ppp/2np1n2/4p3/4P1PP/2NP1P2/PPPQ4/2KR3R', 'g4g5'],
  ['Quiet move', 'No check, no capture, and still the strongest one.', 'And then came the quiet move.', 'They looked at every check, and it was none of them.'],
  ['The threat', 'The oldest sentence in chess.', 'The threat is stronger than the execution.', 'Somebody waits instead of taking. Nod while you say it.'],
  // sounds good everywhere
  ['Unclear', 'Nobody knows who is better.', 'The position is unclear.', 'You have no idea. This is how one says it.'],
  ['Concrete', 'Looking at the real moves instead of the rules.', 'You have to be concrete here.', 'Somebody quotes a rule at you.'],
  ['Natural move', 'The one that everybody would play.', 'It was the natural move.', 'Your move was wrong, but it looked fine.'],
  ['Engine move', 'One that only a computer finds.', 'That is an engine move.', 'The computer shows something you would never have seen.'],
  // openings
  ['Gambit', 'You offer a pawn in the opening and want something for it.', 'I only play gambits.', 'Somebody asks why you are a pawn down on move three.', 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR'],
  ['Main line', 'The way most strong games go.', 'I know the main line.', 'You know six moves of it. That is fine.'],
  ['Sideline', 'The small road next to the big one.', 'I prepared a sideline.', 'You forgot the main line.'],
  ['Transpose', 'Other order, same position.', 'It transposed.', 'You mixed up the moves, and it came out right anyway.'],
];
/** the lessons: [name, symbol, the words] */
export const GROUPS = [['The first ten moves', 'flag', [0, 1, 2, 3]], ['Who is better?', 'scale', [4, 5, 6, 7]], ['Good places, bad places', 'map-pin', [8, 9, 10, 13]], ['Counting like a pro', 'coins', [36, 37, 39, 12]], ['About pawns', 'chess-pawn', [24, 25, 26, 27]], ['About kings', 'crown', [28, 29, 30, 31]], ['Sounds good everywhere', 'audio-lines', [52, 53, 54, 55]], ['Tricks with a name', 'sparkles', [32, 33, 34, 35]], ['After the game', 'message-circle', [20, 21, 22, 23]], ['The attack', 'swords', [48, 49, 50, 51]], ['Ahead', 'trending-up', [16, 17, 38, 11]], ['Online', 'timer', [44, 45, 46, 47]], ['Few pieces left', 'hourglass', [40, 41, 42, 43]], ['Talking about openings', 'book-open', [56, 57, 58, 59]], ['Showing off', 'venetian-mask', [14, 15, 18, 19]]];
