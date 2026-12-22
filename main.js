import { Valley, LIGHT, blend } from './valley.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = v => Math.min(1, Math.max(0, v));
const span = (v, a, b) => clamp((v - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const make = c => { try { return new Valley(c); } catch (e) { c.remove(); return null; } };

const mouse = [0, 0], soft = [0, 0];
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse[0] = e.clientX / innerWidth * 2 - 1; mouse[1] = 1 - e.clientY / innerHeight * 2; }
}, { passive: true });

const seen = new Map();
const near = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting)), { rootMargin: '15% 0px' });
const watch = el => { if (el) near.observe(el); return el; };

/* ---------- hero: the valley, then the K closes around it ---------- */
const rise = watch($('.rise')), stage = rise && $('.stage', rise);
const heroV = rise && make($('#valley'));
const cover = $('#cover'), heroCopy = $('.hero-copy'), kCopy = $('.k-copy'), lines = $$('.k-copy .line');
const K = [['M', 22, 8], ['L', 146, 8], ['L', 146, 16], ['C', 129, 19, 124, 27, 124, 44], ['L', 124, 122], ['L', 240, 40],
  ['C', 262, 24, 257, 19, 238, 16], ['L', 238, 8], ['L', 362, 8], ['L', 362, 16], ['C', 338, 19, 326, 27, 306, 42], ['L', 212, 112],
  ['L', 338, 260], ['C', 354, 279, 366, 285, 390, 287], ['L', 390, 294], ['L', 10, 294], ['L', 10, 287], ['C', 36, 284, 50, 274, 50, 250],
  ['L', 50, 46], ['C', 50, 26, 42, 19, 22, 16]];
const FX = 150, FY = 212;                       // a point deep inside the letter
const kPath = (s, x, y) => K.map(c => c[0] + c.slice(1).map((v, i) => ((i % 2 ? v * s + y : v * s + x)).toFixed(1)).join(' ')).join('') + 'Z';
const t0 = performance.now();

function drawHero(time) {
  const w = stage.clientWidth, h = stage.clientHeight, r = rise.getBoundingClientRect();
  let p = clamp(-r.top / Math.max(1, r.height - h));
  if (still) p = p < .4 ? 0 : 1;
  const wide = w > 900;
  const m = smooth(span(p, .14, .72));          // how far the K has closed
  const s1 = wide ? Math.min(w * .4, h * .74) / 384 : Math.min(w * .84, h * .56) / 384;
  const s0 = Math.max(w / 84, h / 96);
  const s = Math.exp(lerp(Math.log(s0), Math.log(s1), m));
  const kx = wide ? w * .29 : w * .5, ky = wide ? h * .52 : h * .37;   // where the K ends up
  const fx1 = kx + (FX - 200) * s1, fy1 = ky + (FY - 151) * s1;
  const fx = lerp(w * .5, fx1, m), fy = lerp(h * .52, fy1, m);
  const ox = fx - FX * s, oy = fy - FY * s;
  if (m > 0) cover.setAttribute('d', `M0 0H${w}V${h}H0Z` + kPath(s, ox, oy));
  cover.style.opacity = m > 0 ? 1 : 0;

  const out = span(p, .06, .24);
  heroCopy.style.opacity = 1 - out; heroCopy.style.transform = `translateY(${-out * 60}px)`;
  heroCopy.style.visibility = out >= 1 ? 'hidden' : '';
  kCopy.style.visibility = p > .6 ? 'visible' : 'hidden';
  lines.forEach((l, i) => { const e = smooth(span(p, .64 + i * .055, .76 + i * .055)); l.style.opacity = e; l.style.transform = `translateY(${(1 - e) * 34}px)`; });

  if (heroV) {
    const born = still ? 1 : 1 - Math.pow(1 - clamp((performance.now() - t0) / 3400), 3);
    const light = blend(LIGHT.dawn, LIGHT.day, smooth(span(p, .02, .6)));
    const unit0 = wide ? h * 1.04 : h * .6, cx0 = wide ? w * .68 : w * .52, cy0 = wide ? h * .5 : h * .79;
    heroV.size(w, h);
    heroV.draw({
      light, time, mx: soft[0], my: soft[1] * .5,
      cx: lerp(cx0, kx - 4 * s1, m), cy: lerp(cy0, ky, m),
      unit: Math.exp(lerp(Math.log(unit0), Math.log(290 * s1), m)),
      sunY: lerp(-.1, light.sunY, born) + .015 * m, shade: (wide ? .62 : .12) * (1 - m),
    });
  }
}

/* ---------- arch ---------- */
const archSec = watch($('.arch')), beats = $$('.beat > div');
let arch = null, archAsked = false;
async function loadArch() {
  archAsked = true;
  try { arch = (await import('./arch.bundle.js')).createArch($('#arch'), still); archSec.classList.add('live'); }
  catch (e) { archSec.classList.add('flat'); }
}
if (archSec) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!archAsked) loadArch(); } }, { rootMargin: '160% 0px' }).observe(archSec);

/* ---------- road ---------- */
const road = watch($('.road')), stops = $$('.stop');

/* ---------- night valley ---------- */
const night = watch($('.night')), nightV = night && make($('#night'));

/* ---------- guide page banner ---------- */
const banner = watch($('.banner')), bannerV = banner && make($('#banner'));

/* ---------- guide doorways: five views of the same valley, each at its own hour ---------- */
const VIEWS = [
  ['golden', .02, .54, 1.5], ['dawn', .72, .4, 1.9], ['day', -.28, .3, 1.9], ['dusk', .55, .6, 1.25], ['night', .1, .72, 1.15],
];
function paintDoors() {
  const c = document.createElement('canvas'), v = make(c); if (!v) return;
  $$('.door canvas').forEach((d, i) => {
    const [l, x, y, z] = VIEWS[i % 5], w = 360, h = 560;
    v.size(w, h, 1); v.draw({ light: LIGHT[l], cx: w * (.5 - (x - .3) * .5), cy: h * y, unit: h * z * .62, time: 40 + i * 9 });
    d.width = w; d.height = h; d.getContext('2d').drawImage(c, 0, 0);
  });
  v.gl.getExtension('WEBGL_lose_context')?.loseContext();
}
const doors = $('.doors');
if (doors) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paintDoors(); } }, { rootMargin: '120% 0px' }).observe(doors);

/* ---------- nav ---------- */
const nav = $('.nav'), menu = $('.menu-btn'), toned = $$('[data-tone]');
menu?.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
$$('.nav-links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); }));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); menu.focus(); } });
function tone() {
  let t = 'light';
  for (const el of toned) { const r = el.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44) t = el.dataset.tone; }
  if (rise) { const r = rise.getBoundingClientRect(); if (r.bottom > 44) t = -r.top / (r.height - innerHeight) > .4 ? 'light' : 'dark'; }
  nav.dataset.on = t;
}

/* ---------- one loop for everything, idle when nothing is on screen ---------- */
let last = performance.now(), lastY = -1, lastW = 0, lastH = 0;
function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden) { last = now; return; }
  const dt = now - last, time = still ? 20 : now / 1000 + 20; last = now;
  const moved = scrollY !== lastY || innerWidth !== lastW || innerHeight !== lastH;
  lastY = scrollY; lastW = innerWidth; lastH = innerHeight;
  if (moved) tone();
  if (still && !moved && !(arch && seen.get(archSec))) return;
  if (!still) for (const i of [0, 1]) soft[i] += (mouse[i] - soft[i]) * .05;
  const vh = innerHeight;

  if (rise && seen.get(rise)) { drawHero(time); if (heroV && now - t0 > 4000) heroV.pace(dt); }
  if (arch && seen.get(archSec)) {
    const t = beats.map(b => smooth(clamp((vh * .92 - b.getBoundingClientRect().top) / (vh * .5))));
    arch.frame(t, time, Math.min(dt, 60) / 1000, soft);
  }
  if (road && moved) {
    const r = road.getBoundingClientRect(), p = still ? 1 : clamp((vh * .68 - r.top) / r.height);
    road.style.setProperty('--p', p); stops.forEach((s, i) => s.classList.toggle('on', p > (i + .42) / 3));
  }
  if (nightV && seen.get(night)) {
    const w = night.clientWidth, h = night.clientHeight, wide = w > 900;
    nightV.size(w, h); nightV.pace(dt);
    nightV.draw({ light: LIGHT.night, time, mx: soft[0], my: soft[1] * .5, cx: wide ? w * .62 : w * .5, cy: wide ? h * .58 : h * .7, unit: wide ? h * .86 : h * .62, shade: .2 });
  }
  if (bannerV && seen.get(banner)) {
    const w = banner.clientWidth, h = banner.clientHeight, wide = w > 900;
    bannerV.size(w, h); bannerV.pace(dt);
    bannerV.draw({ light: LIGHT[banner.dataset.light], time, mx: soft[0], my: soft[1] * .5, cx: wide ? w * .74 : w * .6, cy: h * .56, unit: h * (wide ? 1.12 : .9), shade: .5 });
  }
}
if (rise) drawHero(20);
tone(); requestAnimationFrame(tick);

/* ---------- video ---------- */
$$('.play').forEach(b => b.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1`;
  f.title = b.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
  b.replaceWith(f); f.focus();
}));
$$('.yr').forEach(e => e.textContent = new Date().getFullYear());
