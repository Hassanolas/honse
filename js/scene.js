// A little scene with the cast: what is behind the top door.
import { el, $, esc, wait, calm, icon } from './ui.js';
import { CAST, pic } from './cast.js';
import { play as snd, blip } from './sound.js';
import { shake, burst, confetti, fxOn } from './fx.js';

const SIDE = { kevin: 'l', honse: 'l', miku: 'r' };
/** lines: [{who, m, t, at, fx, col, name}]. Tap goes on. resolves true when it was watched, false when skipped */
export function scene(lines, { skip = true } = {}) {
  return new Promise(done => {
    const back = document.activeElement, R = el(`<div class="scene" role="dialog" aria-modal="true" aria-label="Scene" tabindex="-1"><div class="rays"></div><div class="stg"><div class="actor lft"><img alt=""></div><div class="actor rgt"><img alt=""></div></div><div class="box"><b></b><p aria-live="polite"></p><span class="go">${icon('chevron-right')}</span></div>${skip ? `<button class="skip">Skip</button>` : ''}</div>`); document.body.append(R); requestAnimationFrame(() => R.classList.add('on')); R.focus();
    for (const l of lines) if (l.who) { const i = new Image(); i.src = pic(l.who, l.m); }
    const p = $('.box p', R), n = $('.box b', R), S = { l: $('.actor.lft', R), r: $('.actor.rgt', R) }; let i = -1, typing = false, id = 0, over = false;
    const end = v => { if (over) return; over = true; id++; document.removeEventListener('keydown', key, true); R.classList.remove('on'); setTimeout(() => R.remove(), 320); if (back && back.focus) back.focus({ preventScroll: true }); done(v); };
    const next = async () => {
      const L = lines[++i]; if (!L) return end(true); const k = ++id, at = L.at || SIDE[L.who] || 'r', s = S[at], im = $('img', s), other = S[at === 'l' ? 'r' : 'l']; typing = true; R.style.setProperty('--c', L.col || CAST[L.who].col); R.classList.toggle('dark', !!L.dark); if (L.alone) other.classList.remove('in');
      const src = pic(L.who, L.m), same = s.dataset.w === L.who; if (!same) s.classList.remove('in'); await wait(!same && s.dataset.w ? 140 : 0); if (k !== id) return; im.src = src; s.dataset.w = L.who; s.classList.add('in'); s.classList.remove('dim'); other.classList.add('dim'); if (!calm()) im.animate([{ transform: 'scale(1.1,.86) translateY(7%)' }, { transform: 'scale(.95,1.07) translateY(-3%)' }, { transform: 'none' }], { duration: 330, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      if (L.fx === 'boss') { snd('boss'); if (fxOn()) { shake(R, 1.6); R.classList.add('gl'); setTimeout(() => R.classList.remove('gl'), 900); } } else if (L.fx === 'party') { confetti(90); snd('win'); } else if (L.fx) snd(L.fx); else snd('pop');
      n.textContent = L.name || CAST[L.who].name; p.innerHTML = L.t.replace(/(<[^>]+>)|([^\s<]+)/g, (_, tag, w) => tag || `<span class="w">${w}</span>`); let c = 0; for (const w of p.querySelectorAll('.w')) { if (k !== id) return; w.classList.add('in'); if (!typing) continue; if (c++ % 2 === 0) blip(c, L.who); if (!calm()) await wait(85); } if (k === id) typing = false;
    };
    const tap = () => { if (typing) typing = false; else next(); };
    const key = e => { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); tap(); } else if (e.key === 'Escape' && skip) { e.stopPropagation(); end(false); } };
    document.addEventListener('keydown', key, true); R.addEventListener('click', e => (e.target.closest('.skip') ? end(false) : tap())); next();
  });
}

export const DOOR = [
  { who: 'honse', m: 'think', t: 'The top floor. No name on the door. Somebody is humming in there.', alone: true },
  { who: 'kevin', m: 'panic', t: 'Nobody ever came back from this floor! Knock if you dare. I will wait here. Behind you.' },
  { who: 'miku', m: 'happy', t: 'Coming! ...Oh! Hi hi! It\'s you! You found my room!' },
  { who: 'honse', m: 'shock', t: 'Miku? You LIVE up here?' },
  { who: 'miku', m: 'neutral', t: 'Of course, silly! Do you want some juice?' },
  { who: 'honse', m: 'think', t: 'Wait. This is the boss floor. So where is the boss?' },
  { who: 'miku', m: 'think', t: 'Um...' },
  { who: 'miku', m: 'b_neutral', t: '<b>Queen Miku. Level 3939.</b>', fx: 'boss', dark: true, alone: true, name: '初音ミク', col: '#05292b' },
  { who: 'miku', m: 'b_happy', t: 'Every hint. Every best move. Did you really think I was guessing?', dark: true, name: '初音ミク', col: '#05292b' },
  { who: 'kevin', m: 'panic', t: 'THAT is who I have been MARRIED to?!', dark: true, col: '#05292b' },
  { who: 'miku', m: 'b_neutral', t: 'Show me what I taught you. And don\'t worry: tomorrow I am your coach again.', dark: true, name: '初音ミク', col: '#05292b' },
];
