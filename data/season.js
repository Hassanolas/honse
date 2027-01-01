// The course as one story in twenty episodes (four of them only if somebody wants all, see js/story.js). Every episode takes the best of two or three older small lessons (data/course.js),
// asks harder questions, and something happens in the tower. Everybody lives there once, and everybody knows a bit.
// in: what happens before the lesson, out: after the fight is won. [who, feeling, what is said]. who: c the coach, h Honse, b the one who lives here, q the queen, n nobody says it, it is only told
import { COURSE } from './course.js';

const OLD = new Map(COURSE.flatMap(c => c.lessons.filter(l => !l.rep).map(l => [l.id, l])));
/** some steps of an older lesson: p('fork', 0, 3) */
const p = (id, ...k) => k.map(i => OLD.get(id).steps[i]);
const M = (skill, n = 2, tag) => ({ k: 'M', skill, n, ...(tag ? { tag } : {}) }), Z = (theme, up = 40) => ({ k: 'Z', theme, n: 1, up, max: 1150 }), X = (who, theme, o = {}) => ({ k: 'X', who, theme, up: 60, max: 1150, ...o });
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** the acts of the story: [name, colour] */
export const ACTS = [['Look first', '#4aa3ff'], ['The first moves', '#ff9d6b'], ['Two at once', '#8fca57'], ['Checkmate', '#ffc94d'], ['What now?', '#b79cf2'], ['The last room', '#ff8ac0']];

export const SEASON = [
  { id: 'e1', act: 0, ch: 'safety', t: 'What is it worth?', s: 'Prices, and counting the fighters', skill: 'trades', was: ['values', 'count'], who: 'gus',
    in: [['c', 'shock', 'Honse! The white queen is gone!'], ['c', 'think', 'Last night she stood on the big board. Now there is only an empty square.'], ['h', 'angry', 'Then we find her! Who loves expensive things?'], ['b', 'happy', 'Did somebody say expensive?']],
    out: [['b', 'sad', 'Fine! I did not take her. But somebody was in my shop last night.'], ['h', 'think', 'Who?'], ['b', 'neutral', 'Nobody. He bought two candles.'], ['c', 'think', 'Nobody was there? Then why are two candles missing?']],
    clue: ['flame', 'Nobody bought two candles.'],
    steps: [...p('values', 0, 2), ...p('count', 0, 2, 3), M('trades', 1), M('count', 1), X('gus', 'hangingPiece')] },
  { id: 'e2', act: 0, ch: 'safety', t: 'What does it attack?', s: 'Two questions for every move', skill: 'threats', was: ['threats', 'safe'], who: 'dot', vid: OLD.get('safe').vid,
    in: [['c', 'point', 'Dot lives next to the big board. She sees everything.'], ['b', 'neutral', 'I ask two questions, all day long. What does it attack? And is it safe there?'], ['b', 'happy', 'Can you keep up?']],
    out: [['b', 'happy', 'You have good eyes!'], ['b', 'neutral', 'At midnight I heard steps. I looked out, and I saw nobody.'], ['b', 'happy', 'He waved.'], ['c', 'think', 'Hm. So she saw no one.']],
    clue: ['footprints', 'Dot heard steps, and saw nobody.'],
    steps: [...p('threats', 0, 2, 4), ...p('safe', 0, 2, 3), M('threats', 2), M('safety', 1), X('dot', ['defensiveMove', 'hangingPiece'])] },
  { id: 'e3', act: 0, ch: 'safety', t: 'Who stands alone?', s: 'Free things, theirs and yours', skill: 'free', was: ['free', 'loose'], who: 'basil',
    in: [['b', 'happy', 'A queen? Maybe she lies under one of my towels. I leave everything lying around.'], ['c', 'happy', 'Perfect! Then we look for things that nobody protects.']],
    out: [['b', 'happy', 'My sunglasses! I looked for them for two years!'], ['b', 'neutral', 'Oh, and nobody borrowed two deck chairs. He wants to bring them back today.'], ['h', 'think', 'Two candles, two chairs...']],
    clue: ['umbrella', 'Nobody borrowed two deck chairs.'],
    steps: [...p('free', 0, 1), ...p('loose', 0, 2, 3), M('free', 2), X('basil', ['hangingPiece', 'fork'])] },
  { id: 'e4', act: 0, ch: 'safety', t: 'Stay calm', s: 'Five ways to save somebody', skill: 'defence', was: ['protect', 'defend'], who: 'boris',
    in: [['b', 'neutral', 'Stop. Nobody gets past me.'], ['h', 'cool', 'We only want to go upstairs.'], ['b', 'neutral', 'First show me that you stay calm when somebody attacks you.']],
    out: [['b', 'happy', 'Solid. You may pass.'], ['c', 'think', 'Did anybody come through last night?'], ['b', 'neutral', 'I told you already. Nobody gets past me.']],
    clue: ['brick-wall', 'Nobody got past Boris.'],
    steps: [...p('protect', 0, 2, 3), ...p('defend', 0, 2, 3), M('threats', 1), M('defence', 1), X('boris', 'defensiveMove')] },
  { id: 'e5', act: 0, ch: 'practical', t: 'Three questions', s: 'And a clock that does not wait', skill: 'combos', was: ['cct', 'clock'], who: 'fish', vid: OLD.get('cct').vid,
    in: [['b', 'neutral', 'Beep. Twenty-one suspects. Twenty are innocent.'], ['h', 'think', 'And the last one?'], ['b', 'happy', 'Answer three questions first. The clock is running.']],
    out: [['b', 'happy', 'Correct. Result: it was nobody. I am very, very sure.'], ['c', 'angry', 'What a useless machine!'], ['b', 'sad', 'That is not what I said.']],
    clue: ['brain', 'The computer is sure: it was nobody.'],
    steps: [...p('cct', 0, 1, 2), ...p('clock', 0), Z(['hangingPiece', 'fork']), M('combos', 2), X('fish', 'short', { t: 40 })] },

  { id: 'e6', act: 1, ch: 'openings', t: 'Three rules, two traps', s: 'Good for every opening', skill: 'opening', was: ['openrules', 'traps'], who: 'cond',
    in: [['b', 'neutral', 'Silence! First everybody comes out. Then the king goes home. Then we play.'], ['c', 'point', 'He means the opening! Three rules, and you always know what to do.']],
    out: [['b', 'happy', 'Bravo! You should have been at my concert last night.'], ['b', 'sad', 'The seat of the queen was empty. And next to it sat nobody. He cried at the end.']],
    clue: ['music', 'At the concert nobody cried.'],
    steps: [...p('openrules', 0, 3, 4), ...p('traps', 0, 1, 2), M('opening', 2), X('cond', 'opening')] },
  { id: 'e7', act: 1, ch: 'openings', t: 'The queen who came too early', s: 'Stop her, then chase her', skill: 'defence', was: ['scholar', 'queenearly'], who: 'sam', vid: OLD.get('queenearly').vid,
    in: [['b', 'happy', 'A queen has to come out on move two! I saw it in a video.'], ['h', 'angry', 'Did YOU bring her out?'], ['b', 'neutral', 'No! But let me show you how it works.']],
    out: [['b', 'sad', 'Okay, okay. Early queens only get into trouble.'], ['b', 'neutral', 'But ours did not run away. Somebody invited her. With flowers!'], ['h', 'shock', 'Who?'], ['b', 'happy', 'It is on the card. From nobody, with love.']],
    clue: ['gift', 'Flowers for the queen. The card says: from nobody.'],
    steps: [...p('scholar', 0, 2, 3), ...p('queenearly', 0, 2, 3), M('defence', 1), M('opening', 1), X('sam', ['attackingF2F7', 'opening'])] },
  { id: 'e8', act: 1, ch: 'openings', t: 'You have the black pieces', s: 'They go first. So what?', skill: 'opening', was: [], who: 'neigh',
    in: [['h', 'happy', 'Good evening! Did you...'], ['b', 'neutral', 'No.'], ['h', 'calm', 'I did not finish my...'], ['b', 'happy', 'No.'], ['c', 'happy', 'With the black pieces that is a good start! First you say no to their plan. Then you play your own.']],
    out: [['b', 'neutral', 'Yes. Fine. I heard somebody laugh upstairs.'], ['c', 'wow', 'Who?'], ['b', 'neutral', 'The queen. And nobody else.']],
    clue: ['audio-lines', 'Upstairs the queen laughed. And nobody else.'],
    steps: [
      { k: 'W', me: 'b', fen: START, beats: [['White goes first. So what? You answer.', 'e4;"e4 I go first!;~300;e5;"e5 And I go here.', 'happy'], ['They attack your pawn. Protect it with somebody who wants to come out anyway.', 'Nf3;>f3e5r;~400;Nc6;>c6e5', 'point'], ['They look at the weak pawn next to your king. No problem, you come out too.', 'Bc4;>c4f7r;~400;Bc5', 'talk'], ['One after the other. And then your king goes home.', 'O-O;Nf6;d3;O-O;"g8 Good night.', 'happy'], ['Now it is even. With the black pieces that is a good start.', '', 'thumb']] },
      { k: 'D', say: 'You have the black pieces. Answer them, three times in a row!', fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', line: ['e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'], good: 'One pawn in the middle and two knights out. Now you only have to castle.' },
      { k: 'D', say: 'They jump at you early. {g5} and {c4} both attack the pawn next to your king. Close the line!', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4', line: ['d5', 'exd5', 'Na5'], good: 'The pawn closed the line, and now your knight attacks the bishop.' },
      { k: 'W', me: 'b', fen: START, beats: [['And when they come with the other pawn? Same idea. Stop it right there.', 'd4;d5;"d5 No further.', 'point'], ['They offer you a pawn. Don\'t be greedy. Protect your own one.', 'c4;>c4d5r;~400;e6;>e6d5', 'think'], ['And then everybody comes out, like always.', 'Nc3;Nf6;Nf3;Be7;"e7 Room for the king!', 'happy']] },
      { k: 'D', say: '{c4} attacks your pawn in the middle. Protect it with another pawn.', fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2', line: ['e6'], alt: ['c6'], good: 'If they take, you take back, and you still stand in the middle.' },
      M('opening', 2), X('neigh', 'opening')] },

  { id: 'e9', act: 2, ch: 'tactics', t: 'Forks', s: 'One of yours, two of theirs', skill: 'forks', was: ['fork'], who: 'nettie',
    in: [['b', 'neutral', 'Shh! This is a library.'], ['b', 'happy', 'I know every crime story. In the end it is always the one nobody thinks of.'], ['c', 'hype', 'And I know every fork. Shall we?']],
    out: [['b', 'happy', 'Two for one. Like in the book!'], ['b', 'neutral', 'Look, a library card. "How to talk to people." Nobody borrowed it. Three times.']],
    clue: ['book-open', 'Nobody borrowed a book about talking to people.'],
    steps: [...p('fork', 0, 2, 3, 4), Z('fork', 60), M('tacticsD', 2, 'fork'), X('nettie', 'fork')] },
  { id: 'e10', act: 2, ch: 'tactics', t: 'Two on one line', s: 'Pins and skewers', skill: 'pins', was: ['pin', 'skewer'], who: 'mare',
    in: [['c', 'talk', 'This is King MARETU. He never says a word.'], ['h', 'happy', 'Did you see the queen?'], ['n', '', 'He looks at you for a long time. Then he draws a line on the floor.']],
    out: [['n', '', 'He gives you a drawing. Two crowns at one small table.'], ['c', 'think', 'The queen has a crown. Who has the other one?']],
    clue: ['pencil', 'A drawing: two crowns at one table.'],
    steps: [...p('pin', 0, 2, 3), ...p('skewer', 0, 2), Z(['pin', 'skewer'], 40), M('tacticsD', 1, 'pin'), M('tacticsD', 1, 'skewer'), X('mare', ['pin', 'skewer'])] },
  { id: 'e11', act: 2, ch: 'tactics', t: 'Behind somebody', s: 'Hidden attacks, and guards who are too busy', skill: 'discovered', was: ['discovered', 'removing', 'trapping'], who: 'hush',
    in: [['b', 'neutral', '...'], ['c', 'think', 'I think she wants to tell us something.'], ['b', 'neutral', 'Look behind the one in front.']],
    out: [['b', 'neutral', 'It was dark. I saw a crown. It floated up the stairs.'], ['h', 'shock', 'And who was under it?'], ['b', 'happy', 'Nobody.']],
    clue: ['moon', 'A crown floated up the stairs. Under it was nobody.'],
    steps: [...p('discovered', 0), Z('discoveredAttack', 20), ...p('removing', 0), Z(['capturingDefender', 'deflection'], 60), ...p('trapping', 1), M('tacticsD', 1, 'disc'), M('tacticsD', 1, 'trap'), X('hush', ['discoveredAttack', 'capturingDefender', 'trappedPiece'])] },

  { id: 'e12', act: 3, ch: 'mates', t: 'Five pictures of checkmate', s: 'Know them like faces', skill: 'mates', was: ['mate1', 'backrank'], who: 'vera',
    in: [['b', 'neutral', 'I take kings, darling. Not queens.'], ['b', 'happy', 'Do you want to see my collection? Five pictures. All of them end badly.']],
    out: [['b', 'happy', 'Exquisite. You may keep one of them.'], ['b', 'sad', 'Do you know who I feel sorry for? Nobody. He has the biggest room, and it is so quiet in there.']],
    clue: ['image', 'Vera feels sorry for nobody.'],
    steps: [...p('mate1', 0, 3), ...p('backrank', 0, 1, 2), Z('mateIn2', -40), M('mates', 2), X('vera', ['mateIn2', 'backRankMate', 'mateIn1'])] },
  { id: 'e13', act: 3, ch: 'mates', t: 'Finish it', s: 'A queen, a king, and no draw this time', skill: 'stalemate', was: ['ladder', 'kq', 'stalemate'], who: 'pip',
    in: [['b', 'sad', 'I had a queen and he had nothing! And then it was a draw. Why?'], ['c', 'happy', 'Oh Pip. Come here, we finish it together.']],
    out: [['b', 'happy', 'Checkmate! I can do it! I have to tell nobody!'], ['h', 'think', 'Why nobody?'], ['b', 'neutral', 'He always listens.']],
    clue: ['smile', 'When something good happens, Pip tells nobody.'],
    steps: [...p('stalemate', 0, 2), ...p('kq', 0, 1), ...p('ladder', 0), { k: 'D', say: 'Two rooks. Build the wall first, then push. Four moves!', fen: '8/8/8/6k1/8/8/R7/1R4K1 w - - 0 1', line: ['Rb4', 'Kf5', 'Ra5+', 'Kf6', 'Rb6+', 'Kf7', 'Ra7+'], good: 'Step by step, like on a ladder. The next one is checkmate.' }, { k: 'X', who: 'pip', rounds: [{ k: 'P', say: 'Your queen against a lonely king. Bring him to the edge, then bring your king. And no draw!', fen: '8/8/8/3k4/8/8/1Q6/6K1 w - - 0 1', goal: 'mate', max: 35 }] }] },
  { id: 'e14', act: 3, ch: 'middle', t: 'The king hunt', s: 'Everybody attacks together', skill: 'attack', was: ['attack', 'gift', 'kingsafety'], who: 'mort',
    in: [['b', 'neutral', 'This is my tower. I know every door and every key.'], ['c', 'happy', 'Then open the last one for us!'], ['b', 'happy', 'Hunt my king first. With everybody you have.']],
    out: [['b', 'sad', 'Enough! There are two keys for the last door. Here is one.'], ['h', 'think', 'And who has the other one?'], ['b', 'neutral', 'Nobody.']],
    clue: ['key-round', 'Nobody has the second key.'],
    steps: [...p('attack', 0), Z('kingsideAttack', 0), ...p('gift', 0, 1), ...p('kingsafety', 1), M('attack', 1), M('kingsafety', 1), X('mort', ['kingsideAttack', 'attackingF2F7'])] },

  { id: 'e15', act: 4, ch: 'middle', t: 'No idea what to do?', s: 'Ask who is bored', skill: 'plans', was: ['noplan', 'files'], who: 'rook',
    in: [['b', 'happy', 'We are LIVE! Chat wants to know: what is the plan?'], ['h', 'calm', 'We have no plan.'], ['c', 'happy', 'Then we ask who is bored. The bored ones make the best plans!']],
    out: [['b', 'happy', 'Chat found something! Look at the recording from last night.'], ['b', 'neutral', 'There is the queen on the stairs. And who holds the door for her? Nobody!'], ['c', 'think', 'I only see a door that opens by itself.']],
    clue: ['clapperboard', 'On the video nobody holds the door open.'],
    steps: [...p('noplan', 0, 2), ...p('files', 0, 2), Z('quietMove', 0), M('plans', 2), X('rook', ['quietMove', 'rookEndgame'])] },
  { id: 'e16', act: 4, ch: 'end', t: 'Small ones, big plans', s: 'Pawns who want to be queens', skill: 'promotion', was: ['pawnplay', 'passed', 'stoppawn', 'break'], who: 'nova',
    in: [['b', 'happy', 'I was a pawn once. Nobody believed in me.'], ['b', 'neutral', 'He said: just keep walking. So I did.'], ['c', 'think', 'What a nice... wait, who said that?']],
    out: [['b', 'happy', 'Look, from up here you can see the last window. There is light!'], ['h', 'shock', 'Two candles!']],
    clue: ['star', 'In the last window burn two candles.'],
    steps: [...p('pawnplay', 0, 2), ...p('passed', 0, 2), ...p('stoppawn', 2, 3), ...p('break', 0, 2), M('promotion', 1), X('nova', ['advancedPawn', 'promotion'])] },
  { id: 'e17', act: 4, ch: 'end', t: 'Win the won game', s: 'Trade, stay calm, bring it home', skill: 'endgames', was: ['tradeup', 'convert', 'rookend'], who: 'otto',
    in: [['b', 'neutral', 'You are close, my friend. This is when most people get careless.'], ['c', 'point', 'When you are ahead: trade, stay calm, bring it home!']],
    out: [['b', 'happy', 'Splendid. I brought tea to the last room. Two cups.'], ['c', 'think', 'Who drank it?'], ['b', 'neutral', 'The queen had one. Nobody had the other. With a lot of sugar.']],
    clue: ['coffee', 'Two cups of tea. Nobody takes a lot of sugar.'],
    steps: [...p('tradeup', 0, 1), ...p('rookend', 0, 2), M('trades', 1), M('endgames', 1), { k: 'X', who: 'otto', rounds: [{ k: 'P', say: 'You are a rook up. Play it out against somebody a bit stronger than you. Trade, then win.', fen: 'r1b3k1/pp3ppp/2n5/8/8/2N2N2/PP3PPP/R1B1R1K1 w - - 0 1', goal: 'win', vs: 950 }] }] },
  { id: 'e18', act: 4, ch: 'practical', t: 'You are losing. Good!', s: 'How to come back from nothing', skill: 'defence', was: ['tilt', 'reviewing'], who: 'sable',
    in: [['b', 'neutral', 'You have no queen, no thief and no idea. Most people give up here.'], ['h', 'angry', 'I don\'t.'], ['c', 'hype', 'That\'s my horse!']],
    out: [['b', 'neutral', 'You did not give up. Noted.'], ['b', 'neutral', 'Read your notes again. Slowly. Who did it?'], ['c', 'angry', 'Nobody did it! It says so on every page.'], ['b', 'happy', 'Exactly.']],
    clue: ['scan-eye', 'Read all the notes again. Slowly.'],
    steps: [
      { k: 'W', fen: 'r6k/8/1q6/8/8/6Qp/7P/7K w - - 0 1', beats: [['They have a rook more, and your king can\'t go anywhere. Is it over?', '"h1 I am stuck.', 'sad'], ['Wait. He can\'t move at all? Then you have a chance!', '*r g1 g2', 'think'], ['Give them your queen!', 'Qg7+;!brilliant;"g7 Take me!', 'hype'], ['They have to take her. And now you can\'t move, but nobody gives check.', 'Kxg7;"g7 Oops.', 'wow'], ['That is stalemate. A draw out of nothing! So never give up too early.', '', 'point']] },
      { k: 'D', say: 'Now you have the black pieces, and {b3} and {f1} are too much for you. Can your king move? Use that!', fen: '7k/7p/7P/4q3/8/1Q6/8/5RK1 b - - 0 1', line: ['Qh2+'], good: 'The king has to take, and you have no move left. Stalemate, a draw!' },
      { k: 'D', say: 'Two attackers more on their side. But their king can\'t hide from your queen. Give check, again and again!', fen: '6k1/6p1/5p2/7Q/8/8/1qr2PPP/6K1 w - - 0 1', line: ['Qe8+', 'Kh7', 'Qh5+', 'Kg8', 'Qe8+'], good: 'He runs in a circle. The same position three times is a draw.' },
      ...p('tilt', 0), M('', 3),
      { k: 'X', who: 'sable', rounds: [
        { k: 'D', say: 'A knight against a queen. That is over, right?', fen: '6k1/5ppp/2q5/3N4/8/8/5PPP/6K1 w - - 0 1', line: ['Ne7+', 'Kf8', 'Nxc6'], good: 'One jump, and you are the one who wins.' },
        { k: 'D', say: 'They have a queen, a rook and a bishop. You have one rook. Look at their king!', fen: '6k1/1b3ppp/8/8/8/8/1qr2PPP/3R2K1 w - - 0 1', line: ['Rd8#'], good: 'They forgot the back row.' },
        { k: 'D', say: 'Your king is stuck in the corner. You have seen this before!', fen: 'k6r/8/6q1/8/8/pQ6/P7/K7 w - - 0 1', line: ['Qb7+'], good: 'He has to take, and you can\'t move. A draw!' },
        { k: 'D', say: 'They are about to win. Don\'t let their king rest!', fen: '1k6/1p6/2p5/Q7/8/8/PPP2rq1/1K6 w - - 0 1', line: ['Qd8+', 'Ka7', 'Qa5+', 'Kb8', 'Qd8+'], good: 'Check after check after check. A draw!' },
      ] }] },

  { id: 'e19', act: 5, ch: 'end', t: 'The king wakes up', s: 'Now he has to walk', skill: 'pawnends', was: ['kingactive', 'opposition', 'kr'], who: 'kevin',
    in: [['b', 'sad', 'I can\'t come with you. The stairs! The dark! The draft!'], ['c', 'happy', 'In the endgame the king has to walk, Kevin. He is strong there!'], ['b', 'neutral', 'Strong? Me?']],
    out: [['b', 'happy', 'I walked ten steps! Did you see that?'], ['b', 'sad', 'You know, one king never leaves his room. Nobody ever visits him.'], ['h', 'shock', 'Wait. Nobody...'], ['c', 'mind', '...is a NAME?!']],
    clue: ['lightbulb', 'Nobody is a name.'],
    steps: [...p('kingactive', 0, 2), ...p('opposition', 0, 1, 2), ...p('kr', 0, 1), M('endgames', 1), { k: 'X', who: 'kevin', rounds: [{ k: 'P', say: 'King in front of the pawn. Make a queen.', fen: '8/8/3k4/8/3K4/8/3P4/8 w - - 0 1', goal: 'promote', max: 40 }] }] },
  { id: 'e20', act: 5, ch: 'practical', t: 'Nobody did it', s: 'The last room, and everything you know', skill: 'combos', was: [], who: 'nobody',
    in: [['n', '', 'The last door. Behind it somebody laughs.'], ['h', 'angry', 'Open up! We know who you are!'], ['b', 'neutral', 'Nobody is here.'], ['c', 'angry', 'We KNOW!'], ['b', 'happy', 'Oh. You know my name? Then play with me first. Show me everything you have learned!']],
    out: [['b', 'sad', 'I did not steal her. I only asked if she wants to play cards.'], ['q', '', 'He asked very nicely. And he loses all the time!'], ['b', 'neutral', 'I always tell people that nobody is lonely up here. They say: how nice.'], ['h', 'happy', 'Come down on Friday. We play chess.'], ['c', 'happy', 'And who brings the cake?'], ['b', 'happy', 'Nobody!']],
    clue: ['crown', 'The queen is back. And on Fridays we play with Nobody.'],
    steps: [
      { k: 'W', fen: 'rnb1k1nr/pppp1ppp/8/2b1p1q1/2B1P3/2N5/PPPP1PPP/R1BQK1NR w KQkq - 4 4', beats: [['Everything you know, one last time. What does it attack?', '>g5g2r;"g5 Just looking.', 'point'], ['What stands around alone?', '= 4k3/pp3ppp/2n5/3b4/8/1N6/PP3PPP/3RK3 w - - 0 1;*d5;~300;Rxd5', 'happy'], ['One of yours, two of theirs.', '= r3k3/pp3ppp/8/1N6/8/8/PP3PPP/4K3 w - - 0 1;Nc7+;>c7e8r;>c7a8r', 'hype'], ['Who stands behind somebody?', '= 4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1;Re1+;>e1e8r', 'think'], ['And always look for the end.', '= 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1;Rd8#;fx mate', 'hype'], ['You know all of this. Now show him!', '', 'thumb']] },
      { k: 'X', who: 'nobody', theme: ['hangingPiece', 'fork', 'pin', 'skewer', 'discoveredAttack', 'mateIn1', 'mateIn2', 'defensiveMove', 'backRankMate', 'promotion'], hp: 5, n: 10, up: 80, max: 1200 }] },
];

/** before the story begins: for everybody who is new to the pieces */
export const FIRST = [
  { id: 'b1', ch: 'basics', t: 'How they move', s: 'Everybody on the board, one after the other', skill: undefined, was: ['lines', 'knightm', 'pawns'], who: 'pip', steps: [...p('lines', 0, 1, 2), ...p('knightm', 0, 1), ...p('pawns', 0, 2, 3), { k: 'X', who: 'pip', rounds: [...OLD.get('lines').steps.find(s => s.k === 'X').rounds.slice(0, 2), ...OLD.get('knightm').steps.find(s => s.k === 'X').rounds.slice(0, 2)] }] },
  { id: 'b2', ch: 'basics', t: 'Check, castle, and one strange move', s: 'The rules that everybody forgets', skill: undefined, was: ['check', 'castling', 'enpassant'], who: 'dot', steps: [...p('check', 0, 1, 2), ...p('castling', 0, 1, 3), ...p('enpassant', 0, 1), { k: 'X', who: 'dot', theme: 'mateIn1' }] },
];

/** which episode an older lesson went into */
/** the ones that say again what others say: not in the short plan. each with the one that takes its place */
export const TWICE = { e8: 'e6', e11: 'e10', e14: 'e12', e18: 'e17' };
export const WENT = Object.fromEntries([...SEASON, ...FIRST].flatMap(e => e.was.map(w => [w, e.id])));
