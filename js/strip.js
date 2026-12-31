// Installed on an iPhone, the page is told a height without the status bar, although it starts underneath it. So a strip stays free at the bottom, as high as the status bar,
// and only the plain background shows there. The home line lies in it. So nobody has to keep room for the home line a second time, and the strip gets the colour of what stands right above.
let gap = 0, t = 0; const R = document.documentElement;
/** how high the strip is right now. 0 everywhere else */
function high() {
  if (navigator.standalone !== true) return 0; const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName)) return gap; // the keyboard is another matter
  const s = [screen.width, screen.height], full = innerWidth > innerHeight ? Math.min(...s) : Math.max(...s), g = full - innerHeight; return g >= 18 && g <= 70 ? g : 0;
}
/** the colour at the very bottom of the page */
function under() {
  const seen = c => c && c !== 'transparent' && !/^rgba\(.*, 0\)$/.test(c); let e = document.elementFromPoint(innerWidth / 2, innerHeight - 2);
  for (; e && e !== R; e = e.parentElement) { const s = getComputedStyle(e); if (+s.opacity < .5) continue; const im = s.backgroundImage; if (im && im !== 'none' && !/url\(|conic|radial/.test(im)) { const L = im.match(/rgba?\([^)]*\)/g); if (L && seen(L[L.length - 1])) return L[L.length - 1]; } if (seen(s.backgroundColor)) return s.backgroundColor; }
  return '';
}
function colour() { if (!gap) return; const c = under(); if (c) R.style.background = c.replace(/^rgba\(([^,]+,[^,]+,[^,]+),.*$/, 'rgb($1)'); }
/** something opened, closed or changed: look again now, and once more when it has come to rest */
const soon = () => { if (!gap) return; clearTimeout(t); requestAnimationFrame(colour); t = setTimeout(() => { colour(); t = setTimeout(colour, 700); }, 260); };
function fit() { const g = high(); if (g !== gap) { gap = g; if (g) R.style.setProperty('--sb', Math.max(0, 34 - g) + 'px'); else { R.style.removeProperty('--sb'); R.style.background = ''; } } soon(); }
if (navigator.standalone === true) { fit(); addEventListener('resize', fit); addEventListener('pageshow', fit); addEventListener('orientationchange', () => setTimeout(fit, 350)); addEventListener('focusout', () => setTimeout(fit, 120)); new MutationObserver(soon).observe(document.body, { childList: true, attributes: true, attributeFilter: ['data-view', 'data-look', 'style'] }); }
