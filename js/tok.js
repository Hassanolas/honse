// Small scenes that look like the chess clips on a phone: a live chat, words in the middle of the picture, a timer. Used by moments.js, which draws everything else.
import { el, $ } from './ui.js';
import { play as snd } from './sound.js';
import { typeOf } from './chess.js';

const rnd = L => L[Math.floor(Math.random() * L.length)], mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const WHO = ['rookie_mistake', 'pawnstar', 'zug_zwang', 'e4enjoyer', 'not_a_bot', 'bishop.fan', 'hippo88', 'queenless', 'castle_early', 'grandma.plays', 'endgame_andy', 'knight.shift', 'tempo.thief', 'just_looking', 'pinned_since_2019'];
const CHAT = ['no way', 'bro what', 'he cooked', 'who let them cook', 'clip it', 'CLIP IT', 'that is not a human move', 'my coach would cry', 'check the cables', 'W', 'W', 'I need to lie down', 'explain it like I am a pawn', 'I saw it too. I did not', 'engine in the sock', 'somebody call somebody', 'I just got here what happened', 'the horse knew', 'that is illegal. it is not?', 'mom come look', 'nah', 'sit down'];
/** the picture gets narrow bars, like something filmed upright */
const bars = S => { const d = el('<div class="tkb"></div>'); S.L.append(d); d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); return d; };

/** a live stream: comments run up, and hearts */
export async function live(S, { s, t }) {
  const [x, y, w] = S.px(s); void w; void x; void y; S.dim(s, .62, 14); const a = S.actor(s), up = S.xy(s)[1] > 4, box = el(`<div class="tkl${up ? ' lo' : ''}"><header><i>LIVE</i><b>${(8 + Math.random() * 30).toFixed(1).replace('.', ',')}00</b></header><ol></ol></div>`), ol = $('ol', box), C = mix(CHAT).slice(0, 9), N = mix(WHO); S.L.append(box); if (a) { a.classList.add('glow'); a.animate([{ transform: 'none' }, { transform: 'translateY(-10%) scale(1.3)' }], { duration: 420, fill: 'forwards', easing: 'ease-out' }); } snd('stage'); S.text(t, '#0f9488', { y: up ? 58 : 42, size: .82 });
  for (let i = 0; i < 9 && !S.off; i++) { const li = el(`<li><b>${N[i]}</b><span>${C[i]}</span></li>`); ol.append(li); li.animate([{ opacity: 0, transform: 'translateY(60%)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' }); if (i % 2 === 0) { const h = el(`<i class="tkh" style="--x:${(Math.random() * 8 - 4).toFixed(1)}cqw;--c:${rnd(['#ff5fa8', '#ff2b43', '#39f0e2', '#ffd35a'])}"></i>`); box.append(h); } await S.nap(215); } await S.nap(900);
}
/** a number that nobody has ever explained. good: up, bad: down, a lot */
export async function aura(S, { s, good = true, n }) {
  const k = n || (good ? rnd([100, 250, 500, 1000]) : rnd([1000, 2500, 10000])), [a, b] = S.b.xy(s), d = el(`<div class="tka ${good ? 'up' : 'dn'}" style="left:${Math.max(1.3, Math.min(5.7, a + .5)) * 12.5}%;top:${(b > 1 ? b : b + 1.6) * 12.5}%"><b>${good ? '+' : '−'}0</b><small>aura</small></div>`); S.L.append(d); snd(good ? 'star' : 'tuba'); const t0 = performance.now(), B = $('b', d), f = t => { const q = Math.min(1, (t - t0) / 620); B.textContent = `${good ? '+' : '−'}${Math.round(k * q ** 2).toLocaleString('en-US')}`; if (q < 1 && !S.off) requestAnimationFrame(f); else B.textContent = `${good ? '+' : '−'}${k.toLocaleString('en-US')}`; }; requestAnimationFrame(f);
  d.animate([{ transform: 'translate(-50%,-40%) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-100%) scale(1)', opacity: 1, offset: .16 }, { transform: `translate(-50%,${good ? -130 : -70}%) scale(1)`, opacity: 1, offset: .82 }, { transform: `translate(-50%,${good ? -210 : 20}%) scale(.95)`, opacity: 0 }], { duration: 2100, easing: 'ease-out', fill: 'forwards' }); await S.nap(2000);
}
/** a sentence on top, and the camera goes in slowly */
export async function pov(S, { s, t }) {
  const R0 = S.b.root, f = ['.sqs', '.pcs', '.marks'].map(q => $(q, R0)).filter(Boolean), [cx, cy] = S.xy(s), o0 = R0.style.overflow; R0.style.overflow = 'hidden'; S.undo.push(() => { R0.style.overflow = o0; }); bars(S); const c = el(`<div class="tkp">${t || rnd(['POV: you saw it one second later', 'POV: you were thinking about dinner', 'POV: it looked safe', 'POV: you hear the piece click'])}</div>`); S.L.append(c); snd('freeze'); S.dim(s, .72, 11, 500); for (const q of f) { q.style.transition = 'transform 1.9s cubic-bezier(.3,.1,.3,1)'; q.style.transformOrigin = `${cx * 12.5}% ${cy * 12.5}%`; q.style.transform = 'scale(1.28)'; S.undo.push(() => { q.style.transition = 'transform .25s'; q.style.transform = ''; setTimeout(() => { q.style.transition = ''; q.style.transformOrigin = ''; }, 260); }); } await S.nap(2200);
}
/** everything stops, and somebody begins to tell his story */
export async function yep(S, { s }) {
  const p = S.b.els.get(s), t = p ? typeOf(p.dataset.p) : 'p', r = S.b.root; r.classList.add('frozen'); S.undo.push(() => r.classList.remove('frozen')); const a = S.actor(s, false); if (a) { a.classList.add('glow'); a.animate([{ transform: 'none' }, { transform: 'scale(1.25)' }], { duration: 260, fill: 'forwards' }); } snd('rewind'); await S.nap(420);
  const [, y] = S.xy(s), c = el(`<div class="tky" style="top:${y > 4 ? 14 : 72}%"><p>Yep. That's ${t === 'q' ? 'me' : `me. The ${{ n: 'horse', b: 'bishop', r: 'rook', p: 'pawn', k: 'king' }[t]}`}.</p><p>You're probably wondering how I got here.</p></div>`); S.L.append(c); const P = c.querySelectorAll('p'); P[1].style.opacity = 0; snd('tab'); await S.nap(900); if (!S.off) P[1].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'forwards' }); snd('tab'); await S.nap(1700);
}
/** a timer with splits: this was a very short game */
export async function split(S, { k, n = 0 }) {
  const a = S.actor(k); if (a) { a.style.transformOrigin = '50% 88%'; a.animate([{ transform: 'none' }, { transform: 'rotate(88deg)', offset: .7 }, { transform: 'rotate(80deg)', offset: .85 }, { transform: 'rotate(86deg)' }], { duration: 700, fill: 'forwards', easing: 'ease-in' }); } snd('slam'); const L = [['Opening', .3], ['They relax', .55], ['They notice', .9], ['Checkmate', 1]], b = el(`<div class="tks"><h3>Chess<small>Any%</small></h3><ol>${L.map(([t]) => `<li><span>${t}</span><b></b></li>`).join('')}</ol><strong>0</strong><em>moves</em></div>`); S.dim(null, .5); S.L.append(b); const R = b.querySelectorAll('li'), T = $('strong', b), N = Math.max(2, n);
  for (let i = 0, c = 0; i < 4 && !S.off; i++) { const to = Math.max(i + 1, Math.round(N * L[i][1])); for (; c < to && !S.off; c++) { T.textContent = c + 1; await S.nap(Math.min(90, 620 / N)); } R[i].classList.add('on'); $('b', R[i]).textContent = to; snd('tab'); await S.nap(150); } b.classList.add('pb'); T.textContent = N; snd('win'); await S.nap(1900);
}
/** words in the middle of the picture, one or two at a time */
export async function cap(S, { s, t }) { const [, y] = S.xy(s), L = (t || rnd(['THEY JUST|LEFT IT|THERE', 'FREE|IS|FREE', 'NOBODY|WAS|WATCHING IT', 'DON\'T MIND|IF I|DO'])).split('|'), d = el(`<div class="tkc" style="top:${y > 4 ? 26 : 70}%"></div>`); S.L.append(d); for (const w of L) { if (S.off) break; d.innerHTML = `<b>${w}</b>`; d.firstChild.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'none' }], { duration: 170 }); snd('tab'); await S.nap(400); } await S.nap(420); }
