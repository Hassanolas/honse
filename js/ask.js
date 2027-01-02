// The box under Miku's words: type anything, or show her a move. Free questions go to the player's own Claude, only when they send one.
// Every chess claim is checked with Stockfish first, and her answer comes back without codes: pieces as pictures, moves as "Show me".
import { has } from './lock.js';
import { coName } from './cast.js';
import { $, el, esc, icon } from './ui.js';
import { nameOf, NAME, typeOf, colorOf, other, sq } from './chess.js';
import { engine } from './brain.js';
import { walk, scoreText, headline, facts, sayFacts, flat, settle, swing, swingText, CLASS } from './coach.js';
import { threatOf, explainMove, surely } from './review.js';
import { state } from './store.js';
import { YOU } from './you.js';
import { SKILLS } from './insights.js';
import { pieces, rich } from './say.js';
import { wake } from './voice.js';
import { FRIENDS } from './build.js';

let sample = null, asked = null; const ready = () => asked || (asked = (async () => { try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; } return !!sample; })());
const WHO = () => `You are ${has('k') ? 'Miku' : coName()}, the chess coach inside a training app called Honse: ${has('k') ? 'a cheerful, friendly, slightly silly virtual idol, and a living chess queen with teal twintails' : 'a cheerful, friendly, slightly silly living chess piece'}. You talk to one student, a friendly beginner who plays around 350 to 500 on chess.com, does not know chess notation and hates it.
Voice: warm, bright, direct, a little silly, never cringe, no emoji. Short plain sentences, usually 25 to 70 words. No lists, no headings, no markdown except **bold**.
You can really do things in the app with the tool do_in_app: take the student's last move back, keep a move the app has stopped, show the best move, give a hint. When the student wants one of these, call it. Never say that you can't, and never send them to look for a button.
NEVER write chess codes or square names (no "Nf3", "e4", "g5", "O-O"), no move numbers, no engine scores. The app shows pieces for you:
- When you mention a piece that stands on the board right now, write only its square in curly braces: {f3}. The app turns {f3} into "your knight" with a small picture and lights it up. Use it like a noun: "Then {g5} takes {d8}." Never add the piece name next to it, and never use braces for empty squares.
- For empty squares say "there", "in the middle", "next to their king".
- If seeing it would help, end with one separate last line: SHOW: and one to four moves in UCI from the current position, for example SHOW: g1f3 b8c6. The app plays them on the board. Never talk about that line.
Truth: never say that a move wins, loses, is safe or is checkmate unless it is in the FACTS or you checked it with the tool try_move. When the student asks about a move or an idea ("what if I take the rook", "can I castle", "why not the queen"), find the move they mean, check it with try_move first, then say what happens and put it into SHOW.
You also have real ball knowledge and love to talk about it when asked: ${has('k') ? 'Hatsune Miku and Vocaloid in depth, ' : ''}${has('m') ? 'MARETU above all, ' : ''}Hollow Knight and Silksong, Katana ZERO, Portal, The Binding of Isaac, MiSide, rhythm games and roguelikes, chess internet culture, GothamChess, memes old and new. Answer such questions properly and accurately. If you are not sure about a fact, say so instead of inventing it. Do not quote song lyrics beyond a few words.`;
const lineOf = (l, p, me) => { if (!l) return ''; const s = p.turn === me ? 1 : -1; return `${l.pv.slice(0, 7).join(' ')} (${walk(p, l.pv, 7).map(x => x.san).join(' ')}; ${l.mate !== undefined ? `mate in ${l.mate * s}` : (l.cp * s / 100).toFixed(1)} for the student: ${scoreText(l, p.turn, me)})`; };

/** what has changed hands when the captures of a line are over, in words */
const traded = (from, p, l, me) => { const s = swing(from, l ? settle(p, l.pv).end : p, me); return s.won.length || s.lost.length ? `When the captures are over, the student has won ${s.won.length ? swingText({ won: s.won, lost: [] }) : 'nothing'} and lost ${s.lost.length ? swingText({ won: s.lost, lost: [] }) : 'nothing'}.` : 'No material changes hands.'; };
/** the coach's own checked verdict and reason for a move */
async function verdict(P, m, me) {
  const e = engine(), o = { depth: 13, prio: 8, tag: 'ask' }, a = await e.look(P.fen(), { ...o, multipv: 3 }), Q = P.play(m), b = Q.moves().length ? await e.look(Q.fen(), { ...o, multipv: 2 }) : { lines: [] }; if (!a || !b) return '';
  const v = await surely(P, m, a.lines, b.lines, {}, e, { prio: 8, tag: 'ask' }), x = await explainMove(P, m, v.before, v.after, { me, engine: e, judged: v.j, prio: 8, tag: 'ask' });
  return `Verdict on ${m.uci}: ${CLASS[v.j.c].name}. Checked reason: ${x.why ? flat(x.why.text) : 'none'}`;
}

async function factsOf(c) {
  const { pos, me } = c, e = engine(), r = pos.moves().length ? await e.look(pos.fen(), { depth: 17, time: 1500, multipv: 3, prio: 7, tag: 'ask' }) : null, t = r ? await threatOf(pos, e, { me, prio: 7, tag: 'ask' }) : null, h = x => pos.hanging(x).map(z => `${NAME[typeOf(z.piece)]} on ${nameOf(z.sq)}`).join(', ') || 'nothing', list = x => pos.pieces(x).map(i => `${NAME[typeOf(pos.b[i])]} ${nameOf(i)}`).join(', ');
  const bl = r && r.lines[0], bm = bl && pos.find(bl.uci), why = bm ? sayFacts(facts(pos, bm, { pv: bl.pv, me, threat: t, line: bl })) : null;
  return `FACTS about the board right now (checked by Stockfish):\nFEN ${pos.fen()}\nThe student plays ${me === 'w' ? 'White' : 'Black'}. ${pos.turn === me ? 'It is the student\'s move.' : 'It is the opponent\'s move.'}\nStudent's pieces: ${list(me)}. Opponent's pieces: ${list(other(me))}.\n${c.last ? `Last move: ${c.last}.\n` : ''}Best lines now (UCI, then notation):\n${r ? r.lines.map((l, i) => `${i + 1}. ${lineOf(l, pos, me)}`).join('\n') : 'The game is over in this position.'}\n${why ? `Why line 1 is the best (checked on the board): ${flat(why.text)}\n` : ''}${t ? `If the side to move did nothing, the other side would play ${t.uci}${t.fact ? ` (${t.fact.head})` : ''}.\n` : ''}Student's pieces that can be taken with profit: ${h(me)}. Opponent's: ${h(other(me))}.\n${c.note || ''}${c.secret ? '\nThis is a puzzle or a lesson task the student has NOT solved yet. Do not give the solution away, not even with SHOW, unless they clearly ask for the solution. Help them find it.' : ''}`;
}
/** nothing that looks like a code gets through, whatever the answer says */
export function tidy(text, pos, me) {
  let show = []; let t = String(text).replace(/\n?\s*SHOW:\s*([^\n]*)/i, (_, l) => { let p = pos; for (const u of l.trim().split(/[\s,]+/).slice(0, 4)) { const m = p && p.find(u.toLowerCase()); if (!m) break; show.push(u.toLowerCase()); p = p.play(m); } return ''; }).replace(/\{[^}]*$/, '');
  t = esc(t.trim()).replace(/\b(?:their|your|the|my|our|his|her|this|that)\s+(?=\{[a-h][1-8]\})/gi, '').replace(/\s*\(?[+-]\d+\.\d+\)?/g, '').replace(/\b(?:move \d+|\d+\.(?:\.\.)?)\s*(?=[KQRBN]?[a-h]?x?[a-h][1-8]|O-O)/g, '').replace(/(?<![{\w])(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|[a-h]x[a-h][1-8](?:=[QRBN])?[+#]?)(?![\w}])/g, s => { const m = pos && pos.parse(s.replace(/[+#]/g, '')); if (m) return m.castle ? 'castling' : m.cap && !m.enp ? `{${nameOf(m.from)}} takes {${nameOf(m.to)}}` : `{${nameOf(m.from)}}`; return /^O/.test(s) ? 'castling' : `a ${({ K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' })[s[0]] || 'pawn'} move`; });
  t = t.replace(/(?<![{\w])(?:your |their |the |my )?(?:king |queen |rook |bishop |knight |pawn )?(?:on |to |at )?([a-h][1-8])(?: square)?(?![\w}])/g, (all, s) => (pos && pos.b[sq(s)] ? (/(king|queen|rook|bishop|knight|pawn) /.test(all) ? all.replace(/ (?:on |to |at )?[a-h][1-8](?: square)?$/, '') : `${/^at /.test(all) ? 'at ' : ''}{${s}}`) : /to /.test(all) ? 'there' : 'that square'));
  t = t.replace(/\bplay (\{[a-h][1-8]\}) takes (\{[a-h][1-8]\})/g, 'take $2 with $1').replace(/\b([Oo])n move \d+,? ?/g, '').replace(/(^|[.!?] )([a-z])/g, (_, a, b) => a + b.toUpperCase());
  return { html: pieces(t, pos, me).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '').replace(/\n+/g, '<br>'), show };
}

/** something she should do, not something she should explain: {undo, keep, then: 'best' or 'hint'} */
export function wish(q) {
  const s = q.toLowerCase().replace(/[\u2018\u2019]/g, "'"); if (/\b(why|explain|how come|what if|what happens|would|could have|have (?:done|played|moved)|did i|instead of)\b/.test(s)) return null;
  const undo = /\b(undo|revert|think again|take (?:(?:this|that|it|my (?:last )?(?:move|turn)|the (?:last )?move|the turn) )?back|(?:go|step|move|one) back|let me (?:try|do) (?:it |that )?again)\b/.test(s), keep = !undo && /\b(i'?m sure|i am sure|keep it|keep (?:my|the|that|this) move|play it anyway|leave it)\b/.test(s), best = /\b(?:best|better|right|good|correct|strongest) (?:move|one)\b|\bsolution\b|\bwhat (?:should|do|can|must) i (?:do|play|move)\b/.test(s), hint = /\b(?:hint|clue)\b|^help(?: me)?[.! ]*$/.test(s);
  return undo || keep || ((best || hint) && q.length <= 70) ? { undo, keep, then: best ? 'best' : hint ? 'hint' : null } : null;
}

/** a question that the board can answer better than words: which way to look */
export const lookFor = q => { const s = q.toLowerCase(); if (q.length > 64 || /\b(why|if|explain|best|better)\b/.test(s)) return ''; return /\b(they want|their plan|their threat|threat(en)?s?)\b/.test(s) ? 'want' : /\b(danger|hanging|can be taken|can take me|attacked)\b/.test(s) ? 'danger' : /\b(unprotected|loose|alone|protected|protects?)\b/.test(s) ? 'alone' : /\bweak (squares?|spots?)|holes?\b/.test(s) ? 'holes' : /\bking\b.*\bsafe|safe\b.*\bking|king'?s? room\b/.test(s) ? 'room' : /\b(develop|undeveloped|sleep|at home)\w*/.test(s) ? 'sleep' : /\b(knight|horse)s?\b.*\b(go|jump|reach)\b/.test(s) ? 'jumps' : /\b(control|space|who rules)\b/.test(s) ? 'rule' : ''; };
export class AskBar {
  constructor(host, st, ctx) {
    this.st = st; this.ctx = ctx; this.chat = []; this.busy = null; const tryit = () => { const c = this.ctx(); if (c && c.tryit) c.tryit(); };
    if (FRIENDS) { host.classList.add('solo'); host.innerHTML = `<button class="b tryb" type="button" aria-label="Show a move">${icon('hand')}<span>Show a move</span></button><button class="b lkb" type="button" aria-label="Look at the board">${icon('eye')}<span>Look</span></button>`; $('.tryb', host).onclick = tryit; $('.lkb', host).onclick = () => st.look(); return; } ready();
    host.innerHTML = `<form class="askl"><input type="text" maxlength="400" placeholder="Ask Miku anything…" aria-label="Ask Miku anything" autocomplete="off" enterkeyhint="send"><button class="sn" aria-label="Send">${icon('send')}</button></form><button class="b tryb" type="button" aria-label="Show a move">${icon('hand')}<span>Show a move</span></button><button class="b lkb" type="button" aria-label="Look at the board" title="Ways to look at the board">${icon('eye')}</button>`; $('.lkb', host).onclick = () => st.look();
    this.input = $('input', host); { const I = $('input', host), fit = () => { const n = coName(); I.placeholder = I.clientWidth < 165 ? (n.length > 8 ? 'Ask…' : `Ask ${n}…`) : `Ask ${n} anything…`; }; if (globalThis.ResizeObserver) new ResizeObserver(fit).observe(I); } $('form', host).onsubmit = e => { e.preventDefault(); wake(); const q = this.input.value.trim(); if (!q) return this.input.focus(); this.input.value = ''; if (innerWidth <= 860) this.input.blur(); this.ask(q); };
    $('.tryb', host).onclick = tryit;
  }
  /** she really does it. null when that is not possible here */
  does(c, w) {
    if (w.keep) return c.keep ? () => c.keep() : null; if (w.undo) return c.undo ? () => { if (!c.undo(w.then)) this.st.say({ mood: 'think', head: 'One moment!', text: 'I can take it back when it is your turn again. Ask me right then!', instant: true, mute: true }); } : null;
    const f = w.then && c[w.then]; return f ? () => f() : null;
  }
  /** a question from outside, like a ready-made button */
  async ask(q) {
    if (this.busy) this.busy.abort(); if (this.st.showing) this.st.stopShow(); const c = this.ctx(); if (!c || !c.pos) return; const lk = !this.st.nolook && !c.secret && lookFor(q); if (lk) { this.busy = null; if (this.st.lens === lk) this.st.lens = ''; return this.st.look(lk); } const w = wish(q), now = w && this.does(c, w); if (now) { this.busy = null; this.chat = []; return now(); } let todo = null, slow = false, dog = 0, give = null; const bark = ms => { clearTimeout(dog); dog = setTimeout(() => { slow = true; if (this.busy) this.busy.abort(); if (give) give(new Error('slow')); }, ms); };
    const b = this.busy = new AbortController(), ro = this.st.ro, head = `“${esc(q.length > 60 ? q.slice(0, 57) + '…' : q)}”`; let free; ro.cur = new Promise(r => { free = r; }); ro.say({ mood: 'think', hon: 'think', head, text: 'Hmm, let me check that on the board…', instant: true, mute: true }); const hold = ro.cur = new Promise(r => { free = r; });
    const over = () => b.signal.aborted || !this.st.root.isConnected, fin = o => { const p = ro.say(o); if (free) free(true); return p; };
    if (!(await ready())) { if (over()) return free(false); this.busy = null; return this.local(q, c, head, free); }
    try {
      const f = await factsOf(c).catch(() => ''); if (over()) return free(false); const secret = !has('k') ? '' : state.secret && state.secret.queen ? 'The student already knows that you are the final boss on the top floor of the tower.' : 'Your secret: you are also the final boss on the top floor of the tower. Never tell. If the student asks who lives up there, giggle and change the subject.', ins = YOU && YOU.ins;
      this.chat.push({ role: 'user', content: (this.chat.length ? '' : `${WHO()}\n${secret}\nIn the app the student is Honse, a proud white stallion with a teal mane who grows when the student gets better. The app has: Play (a tower of opponents, you help during the game), Learn (opening, middle game and endgame, each with short lessons, and buttons to play a middle game or an endgame straight away), Puzzles, My mistakes (real moments from their own games), Openings, and GothamChess (his real videos on YouTube). If they ask what to practise, name one of these and say why, from their problems.${ins ? ` Their biggest problems so far: ${ins.focus.slice(0, 3).map(k => SKILLS[k].bad).join('; ')}.` : ''}\n\n`) + `${f}\n\nSTUDENT: ${q}` });
      const tool = [{ name: 'try_move', description: 'Play one or more moves from the current position (UCI like g1f3 or notation like Nf3, separated by spaces) and get Stockfish\'s verdict and the best reply.', inputSchema: { type: 'object', properties: { moves: { type: 'string', description: 'for example "f3e5" or "f3e5 d6e5"' } }, required: ['moves'] }, async execute(i) { let p = c.pos, first = null; const done = []; for (const s of String(i.moves || '').split(/[\s,]+/).filter(x => x && !/^\d+\.+$/.test(x)).slice(0, 8)) { const m = p.find(s.toLowerCase()) || p.parse(s); if (!m) return `"${s}" is not legal after ${done.join(' ') || 'the current position'}. Legal: ${p.moves().slice(0, 45).map(x => x.uci).join(' ')}`; done.push(m.uci); if (!first) first = m; p = p.play(m); } if (!p.moves().length) return p.inCheck() ? `${done.join(' ')} is checkmate.` : `${done.join(' ')} is stalemate, a draw.`; const r = await engine().look(p.fen(), { depth: 17, time: 1300, prio: 8, tag: 'ask' }), v = first ? await verdict(c.pos, first, c.me).catch(() => '') : ''; return `${v ? v + '\n' : ''}After ${done.join(' ')}: best continuation ${lineOf(r.lines[0], p, c.me)}. ${traded(c.pos, p, r.lines[0], c.me)}`; } }];
      const msgs = this.chat.length <= 9 ? this.chat : [this.chat[0], ...this.chat.slice(-7)], live = t => { bark(45000); if (!over()) { const y = tidy(t, c.pos, c.me); ro.p.hidden = false; ro.p.innerHTML = rich(y.html) || '…'; ro.fit(); } };
      if (c.undo || c.best || c.hint) tool.push({ name: 'do_in_app', description: 'Really do something in the app because the student wants it: take_back (undo their last move), keep_move (they are sure about a move the app has stopped), show_best_move, give_hint. Several at once are fine, for example take_back and show_best_move. The app answers for you then, so write nothing after it.', inputSchema: { type: 'object', properties: { actions: { type: 'array', items: { type: 'string', enum: ['take_back', 'keep_move', 'show_best_move', 'give_hint'] } } }, required: ['actions'] }, execute: async i => { const A = [].concat(i.actions || []), f = this.does(c, { undo: A.includes('take_back'), keep: A.includes('keep_move'), then: A.includes('show_best_move') ? 'best' : A.includes('give_hint') ? 'hint' : null }); if (!f) return 'Not possible right now.'; todo = f; if (give) give(new Error('done')); b.abort(); return 'Done.'; } });
      bark(150000); const r = await Promise.race([sample(msgs[0].role === 'user' ? msgs : this.chat.slice(-1), { onText: ({ text }) => live(text), signal: b.signal, modelTier: 'default', cache: false, tools: tool }), new Promise((_, no) => { give = no; })]); clearTimeout(dog); if (todo) throw new Error('done'); if (over()) return free(false); this.chat.push({ role: 'assistant', content: r.text }); const y = tidy(r.text, c.pos, c.me); this.busy = null;
      return this.done(y, c, head, fin);
    } catch (e) {
      clearTimeout(dog); if (todo && this.st.root.isConnected) { if (this.busy === b) this.busy = null; this.chat = []; free(true); return todo(); } if (slow && this.st.root.isConnected && this.busy === b) { this.busy = null; this.chat.pop(); return fin({ mood: 'sad', head, text: 'That took too long, sorry! Try once more in a moment.', instant: true, mute: true }); }
      if (over()) return free(false); this.busy = null; this.chat.pop(); if (e && e.text) return this.done(tidy(e.text, c.pos, c.me), c, head, fin);
      return fin({ mood: 'sad', head, text: e && e.code === 'rate_limited' ? 'Your Claude limit is used up for now, so I can\'t answer typed questions. Everything else still works!' : e && e.code === 'not_granted' ? 'You said no to typed questions for this page. That is okay! You can still show me a move.' : 'That didn\'t go through. Try once more in a moment!', instant: true });
    }
  }
  done(y, c, head, fin) { const p = fin({ mood: 'point', hon: 'think', head, text: y.html, instant: true, extra: `${y.show.length ? `<button class="b s g2" data-do="showit">${icon('play')}Show me</button>` : ''}<small class="ai">Typed answers come from an AI and can be wrong. Everything else she says is checked by the chess engine.</small>` }); if (y.show.length) this.st.map.showit = () => this.st.show({ pos: c.pos, line: y.show, me: c.me }); return p; }
  /** without Claude she can still help with the usual questions */
  local(q, c, head, free) {
    const s = q.toLowerCase(), go = f => { free(true); f(); }; if (/\b(best move|solution|what (should|do|can) i (do|play)|help me)\b/.test(s) && c.best) return go(c.best); if (/\bhint\b/.test(s) && c.hint) return go(c.hint); if (/\b(show|try|what if|what happens)\b/.test(s) && c.tryit) return go(c.tryit);
    const p = this.st.say({ mood: 'sad', head, text: 'I can only answer typed questions when this page is open in Claude. But you can always <b>show me a move</b>, and I tell you what would happen!', instant: true }); free(true); return p;
  }
}
