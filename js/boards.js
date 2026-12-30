// Which board belongs to what the player is doing. The pictures in img/board come from tools/boards.py, the colours below them are in app.css.
import { state } from './store.js';
import { landOf } from './lands.js';

export const TEX = { play: 'Porcelain', puzzle: 'Jigsaw', mistakes: 'Notebook', lessons: 'Chalkboard', openings: 'Old book', review: 'Blueprint', drill: 'Arcade' };
const BY = { game: 'play', play: 'play', home: 'play', me: 'play', path: 'play', puzzles: 'puzzle', mistakes: 'mistakes', learn: 'lessons', lesson: 'lessons', openings: 'openings', opening: 'openings', games: 'review', review: 'review', drill: 'drill', gotham: 'play', album: 'play' };
/** the name of the board for a page. nothing when the player wants one board everywhere */
export function boardFor(v, o = {}) {
  if (state.set.tex === 0) return ''; if (o && o.road) return landOf(o.road.c).id; if (v === 'puzzle') return o && (o.mode === 'mine' || o.mode === 'after') ? 'mistakes' : 'puzzle'; return BY[v] || 'play';
}
