// Turns reviewed games into a picture of the player: what goes wrong most, with examples, and what to train.

/** every habit the app tracks. themes: puzzle themes that train it, lesson: where the course teaches it */
export const SKILLS = {
  safety: { name: 'Safe squares', bad: 'You put pieces where they can be taken', tip: 'Before you let go of a piece, ask: can anything take it here?', lesson: 'safe', themes: ['hangingPiece'], drill: 'safe' },
  threats: { name: 'Seeing threats', bad: "You miss what they're attacking", tip: 'After every move they make, ask: what does it attack now?', lesson: 'threats', themes: ['hangingPiece', 'defensiveMove'], drill: 'threat' },
  free: { name: 'Taking free pieces', bad: 'You leave free pieces on the board', tip: 'Look at every capture first. If nothing protects it, take it.', lesson: 'free', themes: ['hangingPiece'], drill: 'free' },
  mates: { name: 'Finding checkmate', bad: 'You miss checkmates', tip: 'Look at every check. One of them might be the last move.', lesson: 'mate1', themes: ['mateIn1', 'mateIn2', 'backRankMate'] },
  defence: { name: 'Stopping checkmate', bad: 'You walk into checkmate', tip: 'When their queen comes near your king, stop and find the check that ends the game.', lesson: 'scholar', themes: ['mateIn1', 'defensiveMove'] },
  tacticsD: { name: 'Avoiding tricks', bad: 'You allow forks, pins and skewers', tip: 'Knights fork. Before moving, look where their knights and queen can jump.', lesson: 'fork', themes: ['fork', 'pin', 'skewer'] },
  trades: { name: 'Good trades', bad: 'You give up more than you get', tip: 'Before you trade, ask: do I get more than I give?', lesson: 'values', themes: ['hangingPiece', 'capturingDefender'] },
  count: { name: 'Counting attackers', bad: "You don't count attackers and defenders", tip: 'More attackers than defenders means you win it.', lesson: 'count', themes: ['hangingPiece'] },
  forks: { name: 'Forks', bad: 'You miss forks', tip: 'One piece, two targets. Knights and queens do it best.', lesson: 'fork', themes: ['fork'] },
  pins: { name: 'Pins', bad: 'You miss pins', tip: 'A pinned piece protects nothing.', lesson: 'pin', themes: ['pin'] },
  skewers: { name: 'Skewers', bad: 'You miss skewers', tip: 'Attack the big piece in front, win the one behind.', lesson: 'skewer', themes: ['skewer'] },
  discovered: { name: 'Discovered attacks', bad: 'You miss discovered attacks', tip: 'Move one piece, attack with another.', lesson: 'discovered', themes: ['discoveredAttack'] },
  removing: { name: 'Removing the guard', bad: 'You miss chances to remove a guard', tip: 'What protects the piece you want? Take that first.', lesson: 'removing', themes: ['capturingDefender', 'deflection'] },
  trapping: { name: 'Trapping pieces', bad: 'You let trapped pieces escape', tip: 'A piece with no safe square is yours.', lesson: 'trapping', themes: ['trappedPiece'] },
  combos: { name: 'Combinations', bad: 'You miss moves that win material', tip: 'Look at checks, captures and attacks, in that order.', lesson: 'cct', themes: ['short', 'fork', 'capturingDefender'] },
  opening: { name: 'Opening rules', bad: 'You break opening rules', tip: 'Centre, knights and bishops out, castle. Queen later.', lesson: 'openrules', themes: ['opening'] },
  kingsafety: { name: 'King safety', bad: 'Your king gets into trouble', tip: 'Castle early and keep the pawns in front of the king at home.', lesson: 'kingsafety', themes: ['kingsideAttack', 'exposedKing'] },
  promotion: { name: 'Passed pawns', bad: 'You forget your passed pawns', tip: 'A pawn that nobody can stop must run.', lesson: 'passed', themes: ['promotion', 'advancedPawn'] },
  pawnends: { name: 'King and pawn endings', bad: 'You slip in king and pawn endings', tip: 'King in front of the pawn.', lesson: 'opposition', themes: ['pawnEndgame'] },
  endgames: { name: 'Endgames', bad: 'You lose the thread in the endgame', tip: 'Fewer pieces: bring the king out.', lesson: 'kingactive', themes: ['endgame', 'rookEndgame'] },
  stalemate: { name: 'Stalemate', bad: 'You give away wins by stalemate', tip: 'Always leave them one legal move.', lesson: 'stalemate', themes: ['mateIn2'] },
  plans: { name: 'Having a plan', bad: 'You run out of ideas', tip: 'No tactic? Improve your worst piece.', lesson: 'noplan', themes: ['quietMove', 'middlegame'] },
  attack: { name: 'Attacking the king', bad: "You don't finish attacks", tip: 'Bring more attackers than they have defenders.', lesson: 'attack', themes: ['kingsideAttack', 'attackingF2F7'] },
  time: { name: 'Using your clock', bad: 'You run out of time', tip: 'If you have been thinking for a long time, play a safe move.', lesson: 'clock', themes: ['mateIn1'] },
};
const W = { blunder: 3, mistake: 2, miss: 2, inaccuracy: .6 };
const isBad = s => s.c in W;

/** games: [{me, res, ores, steps, moves:[{clk}], tc, opening, my, opp, date, url, id}] newest last */
export function insights(games, extra = null) {
  games = games.filter(g => !g.coached); const n = games.length; if (!n) return null; // games played with somebody's help say nothing about the player
  const o = { n, win: 0, loss: 0, draw: 0, how: {}, skills: {}, phase: { opening: 0, middlegame: 0, endgame: 0 }, phaseMoves: { opening: 0, middlegame: 0, endgame: 0 }, counts: {}, acc: [], hung: {}, castled: 0, castleAt: [], openW: {}, openB: {}, time: { lost: 0, games: 0, slow: 0, avg: [], low: 0 }, punished: { chances: 0, taken: 0 } };
  games.forEach((g, gi) => {
    const won = g.res === 'win', lost = !won && !/agreed|repetition|stalemate|insufficient|50move|timevsinsufficient|draw/.test(g.res), fresh = (.4 + .6 * (gi + 1) / n) * (g.own ? 1.8 : 1); // newer games weigh more, games from this app most
    o[won ? 'win' : lost ? 'loss' : 'draw']++;
    if (lost) o.how[g.res] = (o.how[g.res] || 0) + 1;
    if (g.acc && g.acc[g.me] != null) o.acc.push(g.acc[g.me]);
    const mine = [...g.steps.map((s, i) => ({ ...s, i })).filter(s => s.turn === g.me), ...(g.und || []).map(s => ({ ...s, und: 1 }))];
    let castle = null;
    for (const s of mine) {
      o.counts[s.c] = (o.counts[s.c] || 0) + 1; o.phaseMoves[s.phase]++;
      if (/^O-O/.test(s.san)) castle = Math.floor(s.i / 2) + 1;
      const prev = g.steps[s.i - 1]; if (prev && (prev.c === 'blunder' || prev.c === 'mistake')) { o.punished.chances++; if (!isBad(s)) o.punished.taken++; }
      if (!isBad(s) || !s.why || s.aided) continue;
      o.phase[s.phase] += s.loss;
      const k = s.why.skill && SKILLS[s.why.skill] ? s.why.skill : 'plans', e = o.skills[k] = o.skills[k] || { n: 0, w: 0, ex: [] };
      e.n++; e.w += W[s.c] * (s.phase === 'endgame' && s.wb < .08 ? .3 : 1) * fresh;
      if (!s.und) e.ex.push({ g: gi, i: s.i, san: s.san, c: s.c, head: s.why.head, text: s.why.text, best: s.bestSan, loss: s.loss, drop: s.drop });
      if (['hangMoved', 'leftGuard', 'openLine', 'hang', 'ignored'].includes(s.why.k)) { const m = s.why.head.match(/\b(queen|rook|bishop|knight|pawn)\b/); if (m) o.hung[m[1]] = (o.hung[m[1]] || 0) + 1; }
    }
    if (castle) { o.castled++; o.castleAt.push(castle); }
    const op = g.opening ? g.opening[1].split(':')[0] : 'Other', side = g.me === 'w' ? o.openW : o.openB, r = side[op] = side[op] || { n: 0, w: 0, l: 0 }; r.n++; if (won) r.w++; else if (lost) r.l++;
    // clock
    const base = +(String(g.tc || '').split('+')[0]) || 0, inc = +(String(g.tc || '').split('+')[1]) || 0, clk = (g.moves || g.steps || []).map(m => m.clk);
    if (base >= 180 && clk.some(x => x !== undefined)) {
      o.time.games++; if (g.res === 'timeout') o.time.lost++;
      let last = base; mine.forEach(s => { const c = clk[s.i]; if (c === undefined) return; const used = Math.max(0, last - c + inc); o.time.avg.push(used); if (used > 45) o.time.slow++; last = c; });
      if (last < 60 && g.res !== 'win') o.time.low++;
    }
  });
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  o.accuracy = mean(o.acc); o.perMove = mean(o.time.avg); o.castleMove = mean(o.castleAt); delete o.acc; o.time.avg = undefined;
  if (o.time.lost) { const e = o.skills.time = { n: o.time.lost, w: o.time.lost * 5, ex: [] }; games.forEach((g, gi) => { if (g.res === 'timeout') e.ex.push({ g: gi, i: g.steps.length - 1 }); }); }
  // what the check-up and the puzzles say: a theme solved well counts down, one failed often counts up
  if (extra) for (const k in SKILLS) for (const t of SKILLS[k].themes) { const e = extra[t]; if (!e || e[0] + e[1] < 3) continue; const r = e[0] / (e[0] + e[1]); if (o.skills[k]) o.skills[k].w *= r > .8 ? .8 : r < .5 ? 1.25 : 1; else if (r < .5) o.skills[k] = { n: e[1], w: 3 * (1 - r), ex: [], puz: true }; }
  if (o.skills.plans) o.skills.plans.w *= .55; // the catch-all must not hide the real reasons
  for (const k in o.skills) { const s = o.skills[k]; s.ex.sort((a, b) => (b.loss || 0) - (a.loss || 0)); s.perGame = s.n / n; }
  o.focus = Object.entries(o.skills).sort((a, b) => b[1].w - a[1].w).map(([k]) => k);
  o.games = games; return o;
}
