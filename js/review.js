// Goes through a whole game with the engine: a judgement for every move, reasons for the important ones,
// and a summary of what went right and wrong.
import { Pos, START, typeOf, other, VAL, colorOf } from './chess.js';
import { win } from './engine.js';
import { facts, sayFacts, judge, badWhy, plainReply, gameAccuracy, walk, honest, costly, tricky, trickyWhy } from './coach.js';

let BOOK = null; // Map: position key -> [eco, name] ; positions along the way have name of the last named one
function* reading(rows) {
  const B = new Map(), steps = new Set(), cache = new Map([['', new Pos()]]);
  for (const [eco, name, line] of rows) {
    const u = line.split(' '); let path = '', p = cache.get('');
    for (const m of u) { const np = path ? path + ' ' + m : m; let q = cache.get(np); if (!q) { q = p.go(m); cache.set(np, q); } p = q; path = np; steps.add(p.key()); }
    B.set(p.key(), [eco, name]); yield;
  }
  B.steps = steps; return B;
}
export function loadBook(rows) { const g = reading(rows); let r; do r = g.next(); while (!r.done); return (BOOK = r.value); }
/** the same in small bites, so the screen never stands still for it */
export async function loadBookSoftly(rows, bite = 5) { const g = reading(rows); for (;;) { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < bite); if (r.done) return (BOOK = r.value); await new Promise(f => setTimeout(f, 0)); } }
export const inBook = pos => !!BOOK && BOOK.steps.has(pos.key());
export const bookName = pos => (BOOK && BOOK.get(pos.key())) || null;

/** the last named opening reached in a list of uci moves */
export function openingOf(uci, fen = START) {
  let p = new Pos(fen), name = null; for (const u of uci.slice(0, 24)) { p = p.go(u); if (!p) break; const n = bookName(p); if (n) name = n; } return name;
}

/** what the other side would do if it could move twice: engine line + first reason */
export async function threatOf(pos, engine, { depth = 9, prio = 0, tag, me } = {}) {
  if (pos.inCheck() || !pos.moves().length) return null;
  const q = pos.pass(); if (q.inCheck(pos.turn) === false && q.inCheck()) return null;
  if (q.inCheck(other(q.turn))) return null; // illegal to pass here
  const r = await engine.look(q.fen(), { depth, prio, tag }); if (!r || !r.lines[0]) return null;
  const l = r.lines[0], m = q.find(l.uci); if (!m) return null;
  const F = facts(q, m, { pv: l.pv, me, line: l });
  return { uci: l.uci, san: q.san(m), mate: l.mate, cp: l.cp, pv: l.pv, fact: F[0] || null, facts: F };
}

/** full reasons for one judged move */
/** why a move was bad. "they win something" is only said when nobody gets away in a second, deeper look at the position where they would have to. {why, reply} */
export async function whyBad(P, m, r, opt, engine, { prio = 0, tag } = {}) {
  const w = badWhy(P, m, r, opt); if (!r || !w || !w.deep || !engine) return { why: w, reply: r };
  const q = P.play(m), x = q.find(r.uci), R = x && q.play(x), d = R && R.moves().length ? await engine.look(R.fen(), { depth: 15, time: 600, multipv: 1, prio, tag }) : null, l = d && d.lines[0]; if (!l) return { why: w, reply: r };
  const r2 = { uci: r.uci, depth: l.depth, pv: [r.uci, ...l.pv], ...(l.mate !== undefined ? { mate: -l.mate } : { cp: -l.cp }) }; return { why: badWhy(P, m, r2, opt), reply: r2 };
}
export async function explainMove(P, m, before, after, { me, last = null, engine, judged, prio = 0, tag } = {}) {
  const best = before[0] && P.find(before[0].uci), bad = ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(judged.c);
  const threat = bad || judged.isBest ? await threatOf(P, engine, { prio, tag, me }) : null;
  const bf = best ? facts(P, best, { pv: before[0].pv, me, last, threat, line: before[0] }) : [];
  const out = { bestSan: best ? P.san(best) : null, bestUci: best ? best.uci : null, bestSay: sayFacts(bf) };
  if (bad) { const y = await whyBad(P, m, plainReply(P, m, after), { me, best, bestFacts: bf, threat, last, judged, bpv: before[0] ? before[0].pv : [], bl: before[0], al: after && after[0] }, engine, { prio, tag }); if (y.reply) out.reply = (y.reply.pv || [y.reply.uci]).slice(0, 8); out.why = y.why; }
  else if (judged.c === 'tricky') { const k = tricky(P, m, before, after, { last, lv: judged.lv }); out.why = k ? trickyWhy(P, m, k, me) : null; }
  else { const l = before.find(x => x.uci === m.uci), f = l && best && m.uci === best.uci ? bf : facts(P, m, { pv: l ? l.pv : [m.uci, ...((after && after[0] && after[0].pv) || [])], me, last, threat, line: l || null }); out.why = sayFacts(f); const h = P.turn === me ? honest(P, m, before, after) : null; if (h && h.honest) out.why = h; else if (h) { const y = out.why, t = y && !/^(quiet|safe)/.test((y.kinds || [])[0] || '') && !/in danger/.test(y.text); out.why = { sq: [], ar: [], ...(t ? y : {}), kinds: [], head: y ? y.head : '', gone: 1, lead: `${h.text}${t ? ` ${y.lead}` : ''}`, text: `${h.text}${t ? ` ${y.text}` : ''}` }; }  else if (P.turn === me && out.why && /Nothing of yours is in danger/.test(out.why.text) && costly(P, m, after)) { const cutt = x => String(x || '').replace(/\s*Nothing of yours is in danger(?: after it)?\./g, '').trim() || 'A quiet move.'; out.why = { ...out.why, lead: cutt(out.why.lead), text: cutt(out.why.text) }; } }
  return out;
}

/** is a move really clearly worse than the best one? a long second look, so a busy or slow device doesn't change the answer. null: no */
export async function clearly(P, m, engine, { prio = 5, tag } = {}) {
  const a = await engine.look(P.fen(), { depth: 18, time: 3500, multipv: 2, prio, tag }), b = a && await engine.look(P.play(m).fen(), { depth: 18, time: 3500, multipv: 2, prio, tag }); if (!a || !b || !a.lines.length || !b.lines.length) return null;
  const loss = win(a.lines[0]) - (1 - win(b.lines[0])); return a.lines[0].uci !== m.uci && loss >= .1 ? { before: a.lines, after: b.lines, loss } : null;
}
export const STRONG = ['tricky', 'inaccuracy', 'mistake', 'miss', 'blunder', 'brilliant', 'great'];
/**
 * a verdict. anything strong gets a second and much deeper look first, and only that one counts. {j, before, after}
 * measured on 1,032 moves against a depth 17 analysis: false alarms went from 22 to 2. praise needs no second look, it was only wrong in positions that were won or lost anyway
 */
export async function surely(P, m, before, after, opt, engine, { depth = 18, time = 800, prio = 5, tag } = {}) {
  const j = judge(P, m, before, after, opt); if (!STRONG.includes(j.c) || !P.play(m).moves().length || !before.length || !after.length || (before[0].depth || 0) >= depth - 1) return { j, before, after };
  const Q = P.play(m);
  const a = await engine.look(P.fen(), { depth, time, multipv: 3, prio, tag }), b = a && await engine.look(Q.fen(), { depth, time, multipv: 2, prio, tag });
  return a && b && a.lines.length && b.lines.length ? { j: judge(P, m, a.lines, b.lines, opt), before: a.lines, after: b.lines } : { j, before, after };
}

/**
 * game: {fen, moves:[{uci, clk}]}. Calls onStep(i, n) while it works. Returns {steps, acc:{w,b}, counts, opening}
 */
export async function reviewGame(game, engine, { me = 'w', depth = 12, onStep, tag = 'review', prio = -1, explain = true, lv = null } = {}) {
  const pos = [new Pos(game.fen || START)], mv = [];
  for (const x of game.moves) { const m = pos[pos.length - 1].find(x.uci); if (!m) break; mv.push(m); pos.push(pos[pos.length - 1].play(m)); }
  const L = [];
  for (let i = 0; i < pos.length; i++) {
    if (!pos[i].moves().length) L.push([]);
    else { const r = await engine.look(pos[i].fen(), { depth, multipv: 3, tag, prio }); if (!r) return null; L.push(r.lines); }
    onStep && onStep(i + 1, pos.length);
  }
  const steps = []; let prevLoss = 0, prevEp = 0;
  for (let i = 0; i < mv.length; i++) {
    const P = pos[i], m = mv[i], v = await surely(P, m, L[i], L[i + 1], { book: inBook(pos[i + 1]), prevSwing: prevLoss, prevEp, lv: lv ? lv[P.turn] : 0, last: mv[i - 1] || null }, engine, { time: 1200, prio, tag }), j = v.j; prevEp = j.ep || 0; L[i] = v.before; L[i + 1] = v.after;
    const s = { uci: m.uci, san: P.san(m), c: j.c, ...(j.ep === undefined ? {} : { ep: +j.ep.toFixed(3) }), loss: +j.loss.toFixed(3), drop: j.drop, wb: +j.before.toFixed(3), wa: +j.after.toFixed(3), phase: P.phase(), turn: P.turn, line: L[i][0] ? { cp: L[i][0].cp, mate: L[i][0].mate } : null };
    if (explain) { const e = await explainMove(P, m, L[i], L[i + 1], { me, last: mv[i - 1] || null, engine, judged: j, prio, tag }); if (!e) return null; Object.assign(s, e); s.pv = L[i][0] ? L[i][0].pv.slice(0, 8) : []; if (!s.reply) s.reply = L[i + 1][0] ? L[i + 1][0].pv.slice(0, 8) : []; }
    steps.push(s); prevLoss = j.c === 'book' ? 0 : j.loss;
  }
  const acc = {}, counts = { w: {}, b: {} };
  for (const c of 'wb') { const a = steps.filter(s => s.turn === c && s.c !== 'book' && s.c !== 'forced'); acc[c] = gameAccuracy(a.map(s => s.loss)); for (const s of steps) if (s.turn === c) counts[c][s.c] = (counts[c][s.c] || 0) + 1; }
  return { steps, acc, counts, opening: openingOf(mv.map(m => m.uci), game.fen), end: pos[pos.length - 1].fen() };
}
