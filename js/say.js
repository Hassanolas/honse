// Words with pictures. A piece inside a sentence is written as ⟦N|g5|your knight⟧ (letter|square|words):
// the page draws a small knight in front of the words and the square lights up. The voice reads only the words.
import { src } from './board.js';
import { sq, colorOf, typeOf, NAME } from './chess.js';
import { state } from './store.js';

const TOKEN = /⟦([^|⟧]*)\|([^|⟧]*)\|([^⟧]*)⟧/g, up = s => s[0].toUpperCase() + s.slice(1);
export const token = (p, s, w) => `⟦${p}|${s}|${w}⟧`;
/** {f3} in a written text is the piece standing there, {f3|the bishop} uses other words, {:N|a knight} is only a picture and words */
export const pieces = (text, pos, me) => String(text || '').replace(/\{(:[KQRBNP]|[a-h][1-8])(?:\|([^}]*))?\}/g, (_, s, w, at, all) => {
  if (s[0] === ':') return token(s[1], '', w || ''); const p = pos && pos.b[sq(s)]; if (!p) return w || 'that square';
  let t = w || `${colorOf(p) === me ? 'your' : 'their'} ${NAME[typeOf(p)]}`; if (!at || /[.!?:]\s*(<b>)?$/.test(all.slice(0, at))) t = up(t); return token(p, s, t);
});
// Squares by name, like "your knight on f3": now and then, one in a sentence, two at the very most. The plain words stay the main thing.
// The same text always reads the same. ⟦@|e4|⟧ at the end of a text is the name of the green arrow.
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ h >>> 13) >>> 0; };
/** how many names this text gets. often: always one */
const many = t => { const k = +(state.set.sqn ?? 1), h = hash(t) % 100; return !k ? 0 : k > 1 ? (h < 30 ? 2 : 1) : h < 8 ? 2 : h < 42 ? 1 : 0; };
export function named(t) {
  const A = [...t.matchAll(TOKEN)], arrow = A.find(m => m[1] === '@'); t = t.replace(/⟦@\|[^⟧]*⟧/g, ''); const plain = t.replace(TOKEN, '$3').replace(/<[^>]+>/g, ''); if (plain.length < 42 || /\b[a-h][1-8]\b/.test(plain)) return t; let n = many(plain); if (!n) return t;
  if (arrow && /\b[Tt]he green arrow\b/.test(t)) { t = t.replace(/\b([Tt]he green arrow)\b(,?)/, (_, a, c) => `${a}, ${arrow[2].replace(/_/g, ' ')}${c || (/[.:!]/.test(t[t.indexOf(a) + a.length] || '') ? '' : ',')}`); n--; }
  // kings last: everybody knows where the king is
  const L = [...t.matchAll(TOKEN)].filter(m => /^[a-h][1-8]$/.test(m[2]) && /^(your|their|the|his|my|our) \w+$/i.test(m[3]) && !/^( on | to | from |'s|’s)/.test(t.slice(m.index + m[0].length))).sort((a, b) => /k/i.test(a[1]) - /k/i.test(b[1])), on = new Set(), sqs = new Set(arrow ? [arrow[2].slice(-2)] : []); for (const m of L) { if (on.size >= n) break; if (sqs.has(m[2])) continue; sqs.add(m[2]); on.add(m.index); }
  return on.size ? t.replace(TOKEN, (a, p, s, w, i) => (on.has(i) ? `⟦${p}|${s}|${w} on ${s}⟧` : a)) : t;
}
/** tokens become pictures. the text around them must be safe html already */
export const rich = html => named(String(html || '')).replace(TOKEN, (_, p, s, w) => `<span class="pw"${s ? ` data-sq="${s}"` : ''}><img class="pi" data-pc="${p}" src="${src(p)}" alt="">${w}</span>`);
/** only the words, for reading aloud and for lists */
export const words = html => String(html || '').replace(TOKEN, '$3').replace(/<span class="aside[^"]*"[\s\S]*?<\/span>(?:<\/span>)?/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
/** the squares a sentence talks about */
export const squares = html => [...new Set([...String(html || '').matchAll(TOKEN)].filter(m => m[1] !== '@').flatMap(m => m[2].split(' ')).filter(Boolean))].map(sq);
