// Where somebody has been. Back goes to the page before, and every page opens again at the height it was left.
import { $, $$ } from './ui.js';
import { SITE } from './build.js';

/** the Back button of the browser: only in the app of its own. never on an iPhone or iPad: there a swipe from the edge of the board would throw people out of their game */
const PUSH = SITE && !/iP(hone|ad|od)/.test(navigator.userAgent) && !(/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), KEY = 'honse-trail';
const same = (a, b) => { const x = Object.keys(a || {}), y = Object.keys(b || {}); return x.length === y.length && x.every(k => a[k] === b[k]); };
const flat = o => (Object.values(o || {}).every(v => v === null || typeof v !== 'object') ? o : {});

/** view: what scrolls. sub: pages that are left for good (a game, a lesson): Back never opens them again. open(v, o): shows a page */
export function trail(view, sub, open) {
  let L = [], at = -1, mute = 0, going = false, busy = 0; const Q = [];
  /** the browser goes back a moment later, not at once. what comes in that moment waits for it: a new page put in too early would end up in the wrong place, and the next Back would leave the app */
  const free = () => { clearTimeout(busy); busy = 0; while (Q.length && !busy) Q.shift()(); }, go = d => { mute++; history[d](); clearTimeout(busy); busy = setTimeout(free, 700); }, then = f => (busy ? Q.push(f) : f());
  if (PUSH) try { const i = history.state && history.state.i; if (i > 0) { L = JSON.parse(sessionStorage[KEY] || '[]').slice(0, i); at = L.length === i ? i - 1 : -1; } } catch (e) { /* starts anew */ }
  const put = (how, v, quiet) => then(() => write(how, v, quiet, at, L.map(t => ({ v: t.v, o: flat(t.o), y: t.y })))), write = (how, v, quiet, at, now) => {
    const url = '#' + (sub[v] ? location.hash.slice(1) || 'home' : v);
    try {
      if (PUSH) { history[how]({ i: at }, '', url); sessionStorage[KEY] = JSON.stringify(now); }
      else if (!quiet && !sub[v] && location.hash.slice(1) !== v) history.replaceState(null, '', url);
    } catch (e) { /* framed, or no room */ }
  };
  if (PUSH) addEventListener('popstate', e => {
    if (mute) { mute--; free(); return; }
    const i = e.state && e.state.i; if (i === undefined || i === null) return;
    const top = $$('.scrim.on,.fin.on').pop(), x = top && $('[data-do=x]', top);
    if (x && i < at) { go('forward'); x.click(); return; } // first the window that lies on top
    const t = L[i]; if (t && sub[t.v] && i > at) { go('back'); return; }
    if (L[at]) L[at].y = view.scrollTop;
    at = i; going = true; if (!t) L[i] = { v: 'home', o: {} }; open(L[i].v, L[i].o); going = false;
  });
  /** the page is about to go */
  const leave = () => { if (!going && L[at]) L[at].y = view.scrollTop; };
  /** a new page is there. comes back to the height where it was left */
  const enter = (v, o, quiet) => {
    const b = L[at - 1], c = L[at], cut = n => { L.length = n; L.push({ v, o }); }; let y = 0;
    if (going) y = c.y;
    else if (quiet) { cut(++at); put('replaceState', v, quiet); }
    else if (b && b.v === v && same(b.o, o)) { at--; y = b.y; if (PUSH) then(() => go('back')); else put('', v); }
    else if (c && (sub[c.v] || (c.v === v && same(c.o, o)))) { cut(at); put('replaceState', v); }
    else { cut(++at); put('pushState', v); }
    if (!y || v === 'path' || sub[v]) return;
    view.scrollTop = y; let was = view.scrollTop; if (was >= y - 4) return;
    for (const ms of [60, 200, 450, 900]) setTimeout(() => { if (L[at] && L[at].v === v && view.scrollTop === was && was < y - 4) { view.scrollTop = y; was = view.scrollTop; } }, ms);
  };
  /** what the page before was opened with, if it is this one */
  const before = v => (L[at - 1] && L[at - 1].v === v ? L[at - 1].o : {});
  return { leave, enter, before, get prev() { return L[at - 1] ? L[at - 1].v : ''; }, get list() { return L.map(t => t.v).join(' ') + ' @' + at; } };
}
