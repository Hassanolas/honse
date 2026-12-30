// Words with pictures. A piece inside a sentence is written as ⟦N|g5|your knight⟧ (letter|square|words):
// the page draws a small knight in front of the words and the square lights up. The voice reads only the words.
import { src } from './board.js';
import { sq, colorOf, typeOf, NAME } from './chess.js';

const TOKEN = /⟦([^|⟧]*)\|([^|⟧]*)\|([^⟧]*)⟧/g, up = s => s[0].toUpperCase() + s.slice(1);
export const token = (p, s, w) => `⟦${p}|${s}|${w}⟧`;
/** {f3} in a written text is the piece standing there, {f3|the bishop} uses other words, {:N|a knight} is only a picture and words */
export const pieces = (text, pos, me) => String(text || '').replace(/\{(:[KQRBNP]|[a-h][1-8])(?:\|([^}]*))?\}/g, (_, s, w, at, all) => {
  if (s[0] === ':') return token(s[1], '', w || ''); const p = pos && pos.b[sq(s)]; if (!p) return w || 'that square';
  let t = w || `${colorOf(p) === me ? 'your' : 'their'} ${NAME[typeOf(p)]}`; if (!at || /[.!?:]\s*(<b>)?$/.test(all.slice(0, at))) t = up(t); return token(p, s, t);
});
/** tokens become pictures. the text around them must be safe html already */
export const rich = html => String(html || '').replace(TOKEN, (_, p, s, w) => `<span class="pw"${s ? ` data-sq="${s}"` : ''}><img class="pi" data-pc="${p}" src="${src(p)}" alt="">${w}</span>`);
/** only the words, for reading aloud and for lists */
export const words = html => String(html || '').replace(TOKEN, '$3').replace(/<span class="aside[^"]*"[\s\S]*?<\/span>(?:<\/span>)?/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
/** the squares a sentence talks about */
export const squares = html => [...new Set([...String(html || '').matchAll(TOKEN)].flatMap(m => m[2].split(' ')).filter(Boolean))].map(sq);
