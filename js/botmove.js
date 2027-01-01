// One move of somebody from the tower, for the games that have a table of their own.
import { engine, human } from './brain.js';
import { decide, styled } from './bots.js';
import { win } from './engine.js';

/** hist: all positions so far, the last one is the one to move in */
export async function botMove(bot, hist, tag = 'bot') {
  const P = hist[hist.length - 1], L = P.moves(); if (!L.length) return null; if (L.length === 1) return L[0]; let m = null;
  try {
    if (!bot.engine) { const h = await human(hist, bot.m, bot.m); if (h) m = await decide(bot, P, h.list, engine(), win, { tag }); }
    if (!m) { const r = await engine().look(P.fen(), bot.engine ? { ...bot.engine, ...(bot.style ? { multipv: 4 } : {}), prio: 6, tag } : { depth: 5, multipv: 5, prio: 6, tag }); if (r && bot.engine && bot.style && r.lines.length > 1) m = styled(bot, P, r.lines, win); if (r && !m) m = P.find(bot.engine ? r.best : r.lines[Math.floor(Math.random() * Math.min(4, r.lines.length))].uci); }
  } catch (e) { /* then any move */ }
  return m || L[Math.floor(Math.random() * L.length)];
}
