// How the films of the lessons are written, without anything that needs a page: the tests read them too.
// A film is a list of beats: [what the coach says, what happens on the board, a feeling]. What can happen, one after the other, separated by ";":
//   Nf3        a real move, played calmly          a1-a5   a piece walks alone, without taking turns (a7-a8=Q: and changes)
//   "e4 Boo!   the piece on e4 says something      >b5c7   an arrow (>b5c7r red, >b5c7o orange, >b5c7b blue)       *e4 d5   light up squares (*r e4 red)
//   !blunder   a sign on the last move             fx      the big scene that belongs to the last move (fx mate, fx fork …)
//   <          one move back                       <<      back to where this position began                        = fen    another position
//   ~700       wait a moment                       ^e4     go closer, ^ away again                                  -        arrows and lights off
import { Pos, sq, colorOf } from './chess.js';

const COL = { '': 'green', r: 'red', o: 'orange', b: 'blue' };
/** the parts of a beat, as [kind, what] */
export const acts = s => String(s || '').split(';').map(x => x.trim()).filter(Boolean).map(x => (x === '<<' ? ['start'] : x === '<' ? ['back'] : x === '-' ? ['off'] : x[0] === '"' ? ['bub', x.slice(1, 3), x.slice(3).trim()] : x[0] === '>' ? ['ar', x.slice(1, 3), x.slice(3, 5), COL[x[5] || '']] : x[0] === '*' ? ['lit', x.replace(/^\*r?\s*/, '').split(/\s+/), x[1] === 'r' ? 'red' : 'teal'] : x[0] === '!' ? ['sign', x.slice(1)] : x[0] === '~' ? ['nap', +x.slice(1)] : x[0] === '^' ? ['zoom', x.slice(1)] : x[0] === '=' ? ['fen', x.slice(1).trim()] : /^fx\b/.test(x) ? ['fx', x.slice(2).trim()] : /^[a-h][1-8]-[a-h][1-8]/.test(x) ? ['walk', x.slice(0, 2), x.slice(3, 5), x[6]] : ['move', x]));
/** a piece that walks without taking turns: the position after it */
export function alone(p, a, b, as) { const q = new Pos(p.fen()), A = sq(a), B = sq(b), c = q.b[A], cap = q.b[B]; q.b[B] = as ? (colorOf(c) === 'w' ? as : as.toLowerCase()) : c; q.b[A] = null; q._m = null; return [q, { from: A, to: B, piece: c, cap: cap || null, promo: as ? as.toLowerCase() : undefined, uci: a + b }]; }
