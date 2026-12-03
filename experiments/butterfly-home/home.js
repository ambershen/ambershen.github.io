// The home page: prototype H, "One line" (h-quiet.html?v=short), without the prototype's switches.
// A wall of butterflies; four of them are guides, one for each section. Click one and its section lies
// over the wall as a veil, with a strip beside it where the guides wait (it folds away: ‹ ›). Sketchbook
// and Video are immersive: the strip starts folded, the veil goes almost black and the wall stops.
// The sections themselves are the flower page (/flower/#work …), shown in a frame.
import { makeHouse, SECTIONS } from './common.js';
import { themeToggle, isLight, onThemeChange } from '../../src/theme.js';

const FLOWER = '/flower/';
const ABOUT = { key: 'about', label: 'About', href: '/#about', n: 56 };            // paper kite
const SECS = [...SECTIONS.map(s => s.key === 'video' ? { ...s, n: 118 } : s), ABOUT],   // (Video: a green birdwing here)
      IMMERSIVE = new Set(['sketchbook', 'video']);
// Every hash the flower page routes opens the veil. These say which guide a hash belongs to (#work/soft-matter → work).
const KEYS = { work: 'work', sketchbook: 'sketchbook', gallery: 'sketchbook', video: 'video', film: 'video', tutorials: 'video', teaching: 'video', about: 'about' };
const keyOf = hash => KEYS[hash.slice(1).split('/')[0]] || null;
const isSection = hash => hash.length > 1 && hash !== '#home' && hash !== '#contact';

const PHONE = matchMedia('(max-width: 700px)');
const big = () => PHONE.matches ? 0.9 : 1.5, BIG = big();
// how much colour and light the other butterflies keep: at rest, and when a guide is pointed at or a section is open.
// On paper they are not dimmed (a darker butterfly would stand out more, not less), only greyed.
const MUTED = () => isLight() ? { ambient: 0.5, dim: 1 } : { ambient: 0.5, dim: 0.9 }, GREY = () => isLight() ? { ambient: 0.15, dim: 1 } : { ambient: 0.15, dim: 0.75 };

// No WebGL2, or the butterfly files did not load: the flower page is the whole site without the wall.
let house = null;
try { house = makeHouse({ light: isLight(), count: 14, fade: 0.0035, guides: SECS, guide: { size: BIG, orbit: 14 } }); } catch {}
if (!house) location.replace(FLOWER + location.hash);
else {
  const marks = document.querySelector('#marks'), panel = document.querySelector('.panel');
  const intro = document.querySelector('.intro'), foot = document.querySelector('.foot');
  const narrow = PHONE;
  // light and dark: a toggle in the top bar and one in the panel's bar; the wall eases from black to paper
  document.querySelector('.bar nav').append(themeToggle());
  panel.querySelector('.x').before(themeToggle());
  house.tone.light = isLight() ? 1 : 0;
  onThemeChange(() => { house.tone.light = isLight() ? 1 : 0; });
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let px = -1e4, py = -1e4, moved = 0, held = null, open = null, frame = null, folded = false;   // open: { key, hash } while the veil is up

  // ---- the guides: a box around each
  house.guides.forEach((f, gi) => {
    const box = document.createElement('div'); box.className = 'box';
    box.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/></svg><b></b>';
    box.querySelector('b').textContent = f.guide.label;
    marks.append(box); f.box = box;
    f.nr = 0; f.demo = 0; f.bx = f.x; f.by = f.y; f.bs = 0; f.gi = gi;
  });

  // ---- where things go
  const introRight = () => intro.getBoundingClientRect().right, introBottom = () => intro.getBoundingClientRect().bottom;
  const layout = () => { house.region = narrow.matches ? [0.05, 0.95, 0.42, 0.9] : [0.46, 0.97, 0.08, 0.92]; };
  layout(); addEventListener('resize', layout);
  house.bounds = (f, m) => open ? [m, m, house.W - m, house.H - m]
    : narrow.matches ? [m, introBottom() + m + 20, house.W - m, house.H - m - 110]
    : [Math.max(house.W * 0.5, introRight() + 60) + m, m + 70, house.W - m, house.H - m - 20];
  const rest = f => { f.guide.rush = 0; house.setMode(f, 'free'); };
  const STRIP = () => narrow.matches ? 100 : 128;                 // the strip: a column at left, or a row along the bottom on a phone (where the thumb is)
  const perch = i => () => {
    const n = house.guides.length, W = house.W, H = house.H;
    return narrow.matches ? [W / 2 + (i - (n - 1) / 2) * Math.min(110, W / (n + 0.5)), H - 62] : [64, H * (0.5 + (i - (n - 1) / 2) * (n > 3 ? 0.19 : 0.21))];
  };

  // ---- the panel
  const tabs = panel.querySelector('.tabs'), stripBtn = panel.querySelector('.strip');
  for (const s of SECS) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = s.label; b.dataset.key = s.key; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => show('#' + s.key)); tabs.append(b);
  }
  const mark = () => { for (const b of tabs.children) b.toggleAttribute('aria-current', !!open && b.dataset.key === open.key); };
  const setFold = v => { folded = v; stripBtn.textContent = narrow.matches ? (v ? '⌃' : '⌄') : (v ? '›' : '‹'); stripBtn.setAttribute('aria-label', v ? 'Show the butterflies' : 'Fold the butterflies away'); };
  stripBtn.addEventListener('click', () => setFold(!folded));
  // Moving about inside the section (a project opens, Back) is followed here, so the address bar can be shared.
  const follow = () => {
    if (!open) return;
    let h; try { h = frame.contentWindow.location.hash; } catch { return; }
    if (!isSection(h)) { hide(); return; }
    if (h === open.hash) return;
    const key = keyOf(h);
    if (key !== open.key) setFold(IMMERSIVE.has(key));
    open = { key, hash: h }; mark();
    history.replaceState(null, '', h);
  };
  const ensureFrame = hash => {
    if (frame) return false;
    frame = document.createElement('iframe'); frame.title = 'Section'; frame.src = FLOWER + (hash || '#work'); frame.tabIndex = -1;
    // the section fades in once its page is there, not as it is put together
    frame.addEventListener('load', () => { try { frame.contentWindow.addEventListener('hashchange', follow); } catch {} requestAnimationFrame(() => requestAnimationFrame(() => frame.classList.add('ready'))); });
    setTimeout(() => frame.classList.add('ready'), 4000);
    panel.append(frame);
    return true;
  };
  (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => ensureFrame(), { timeout: 1500 });   // (fetched ahead, as soon as the wall is up, so the first section opens at once)

  const show = hash => {
    if (open && open.hash === hash) return;
    const first = !open, key = keyOf(hash), fresh = ensureFrame(hash);
    if (first || key !== open.key) setFold(IMMERSIVE.has(key));
    open = { key, hash }; held = null;
    // replace, not src or hash: the frame must not add a history entry of its own for a move made out here
    if (!fresh) { try { if (frame.contentWindow.location.hash !== hash) frame.contentWindow.location.replace(FLOWER + hash); } catch {} }
    document.body.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); frame.tabIndex = 0;
    mark();
    house.guides.forEach((h, i) => { h.guide.rush = 4; house.setMode(h, 'perch', perch(i)); });
    if (location.hash !== hash) history[first ? 'pushState' : 'replaceState'](null, '', hash);
  };
  const hide = fromHistory => {
    if (!open) return;
    open = null;
    document.body.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); if (frame) frame.tabIndex = -1;
    mark();
    for (const g of house.guides) rest(g);
    if (!fromHistory) history.pushState(null, '', location.pathname + location.search);   // (Back opens the section again)
  };
  const sync = () => { isSection(location.hash) ? show(location.hash) : hide(true); };
  addEventListener('popstate', sync);
  panel.querySelector('.x').addEventListener('click', () => hide());
  panel.querySelector('.home').addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); hide(); });   // the name is always there, and leads home
  addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) hide(); });

  // ---- pointer
  // which guide is at a point: the butterfly itself, or anywhere in its box (a bigger thing to hit)
  const at = (x, y) => house.hit(x, y, { guidesOnly: true, reach: 1.3 })
    || house.guides.find(g => g.bs && Math.abs(x - g.bx) < g.bs * 0.56 && Math.abs(y - g.by) < g.bs * 0.56) || null;
  const inPanel = (x, y) => { const r = panel.getBoundingClientRect(); return x >= r.left && y >= r.top; };
  addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY; moved = performance.now();
    document.body.classList.toggle('over', !e.target.closest?.('.panel, dialog') && !!at(px, py));
  });
  document.documentElement.addEventListener('pointerleave', () => { px = py = -1e4; });
  addEventListener('click', e => {
    if (e.target.closest('dialog')) return;
    const a = e.target.closest('a[data-key]');
    if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); show('#' + a.dataset.key); return; }
    if (e.target.closest('a, button')) return;
    const f = at(e.clientX, e.clientY);
    if (f) show('#' + f.guide.key); else if (open && !inPanel(e.clientX, e.clientY)) hide();
  });

  // ---- scroll: the four guides line up, and Work opens
  // The page does not scroll, so the wheel (or a swipe up) turns it instead, back and forth. The four guides leave the
  // wall for the column at the left where they wait beside an open section, growing smaller as they go; the wall loses
  // its colour and the line fades. At the end Work opens over it. Let go half way and it settles at the nearer end.
  let pull = 0, pulledAt = 0, arranged = false, scrolledIn = false;   // scrolledIn: Work was opened by scrolling, so the line stays gone while it fades in
  const lerp = (a, b, t) => a + (b - a) * t;
  const tug = d => { if (open || document.querySelector('dialog[open]')) return; pull = clamp(pull + d); pulledAt = performance.now(); };
  addEventListener('wheel', e => { if (!e.target.closest?.('.panel, dialog')) tug(e.deltaY / 1100); }, { passive: true });
  let ty = null;
  addEventListener('touchstart', e => { ty = e.target.closest?.('.panel, dialog, a, button') ? null : e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', e => { if (ty === null) return; const y = e.touches[0].clientY; tug((ty - y) / 460); ty = y; }, { passive: true });
  const arrange = () => {
    held = null; ensureFrame('#work');
    house.guides.forEach((g, i) => {
      const x0 = g.x, y0 = g.y, to = perch(i); g.guide.rush = 4;
      house.setMode(g, 'perch', () => { const [x, y] = to(), e = ease(clamp(pull / 0.85)); return [lerp(x0, x, e), lerp(y0, y, e)]; });
    });
  };

  // ---- each frame
  let born = 0, opT = 0, foldT = 0, idleT = 0;
  let clock = performance.now();
  house.onFrame(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - clock) / 1000); clock = now;   // (its own clock: the wall may be paused)
    born += dt;
    const G = house.guides;
    if (open) pull = 0;
    else if (pull >= 1) { pull = 0; arranged = false; scrolledIn = true; show('#work'); }
    else if (pull > 0 && now - pulledAt > 260) pull = clamp(pull + (pull > 0.5 ? 1 : -1) * dt * 1.2);
    if (!open) scrolledIn = false;
    const want = !open && pull > 0.02, pe = open && scrolledIn ? 1 : ease(clamp(pull / 0.85));
    if (want !== arranged) { arranged = want; if (want) arrange(); else if (!open) for (const g of G) rest(g); }
    if (arranged) for (const g of G) {   // they follow the scroll closely, not at their own pace
      const [ax, ay] = g.anchor(), c = Math.min(1, dt * 5), dx = ax - g.x, dy = ay - g.y, far = clamp((Math.hypot(dx, dy) - 10) / 60);
      g.x += dx * c; g.y += dy * c;
      // and face the way they are going, head first; upright again as they arrive (left to itself the heading lags, and they fly on their backs)
      const turn = a => ((a + 9.4248) % 6.2832) - 3.1416, up = -Math.PI / 2, want = up + turn(Math.atan2(dy, dx) - up) * far;
      g.heading += turn(want - g.heading) * Math.min(1, dt * 9);
    }
    let nearMax = 0;
    for (const f of G) {
      const d = Math.hypot(px - f.x, py - f.y), want = open ? 0 : clamp(1 - (d - f.scale * 0.5) / (f.scale * 2.2));
      f.nr += (want - f.nr) * Math.min(1, dt * 7);
      nearMax = Math.max(nearMax, f.nr);
    }
    // the nearest one is held: it stops wandering and comes over to the pointer (and stays held until you are well away)
    let best = open || arranged ? null : G.reduce((a, b) => (b.nr > (a ? a.nr : 0.45) ? b : a), null);
    if (held && !open && held.nr > 0.22 && (!best || best.nr < held.nr + 0.15)) best = held;
    if (best !== held) {
      if (held && !open) rest(held);
      held = best;
      if (held) house.setMode(held, 'hover', [held.x, held.y]);
    }
    if (held && px > -1e3) { const a = held.anchor, c = Math.min(1, dt * 2.4); a[0] += (px - a[0]) * c; a[1] += (py - a[1]) * c; }
    for (const f of G) if (f.mode === 'free') f.speedMul = 1 - 0.55 * ease(f.nr);   // slower as you come near
    // nobody pointing: each box in turn lights up
    idleT = (!open && nearMax < 0.08 && now - moved > 3000 && born > 5) ? idleT + dt : 0;
    const turnOf = idleT % 4.6 > 2.2 ? G[Math.floor(idleT / 4.6) % G.length] : null;
    for (const f of G) f.demo += ((f === turnOf ? 1 : 0) - f.demo) * Math.min(1, dt * 2.5);
    opT = clamp(opT + (open ? dt : -dt) / 0.9); const op = ease(opT);
    foldT = clamp(foldT + ((open && folded) ? dt : -dt) / 0.7); const fo = ease(foldT);
    const grey = Math.max(ease(nearMax), op, pe);
    const muted = MUTED(), greyed = GREY();
    house.tone.ambient = muted.ambient + (greyed.ambient - muted.ambient) * grey;
    house.tone.dim = muted.dim + (greyed.dim - muted.dim) * grey;
    const small = narrow.matches ? 0.42 : 0.5;
    for (const f of G) f.big += ((open ? small : lerp(big(), small, pe)) - f.big) * Math.min(1, dt * (arranged ? 8 : 3));
    intro.style.opacity = foot.style.opacity = (1 - op) * (1 - pe);
    intro.style.translate = `0 ${(-pe * 36).toFixed(1)}px`;

    if (!open) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const a = G[i], b = G[j], d = Math.hypot(a.x - b.x, a.y - b.y), need = (a.scale + b.scale) * 1.2;
      if (d > need) continue;
      const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1), push = (need - d) * 0.12;
      if (a.mode === 'free') { a.x -= ux * push; a.y -= uy * push; a.target = [a.x - ux * 400, a.y - uy * 400]; }
      if (b.mode === 'free') { b.x += ux * push; b.y += uy * push; b.target = [b.x + ux * 400, b.y + uy * 400]; }
    }

    const k = Math.min(1, dt * 10);
    for (const f of G) {
      if (!f.bs) f.bs = f.scale * 1.6;
      f.bx += (f.x - f.bx) * k; f.by += (f.y - f.by) * k; f.bs += (f.scale * 1.6 - f.bs) * Math.min(1, dt * 6);
      const s = f.bs, n = ease(Math.max(f.nr, f.demo)), chosen = !!open && open.key === f.guide.key;
      f.box.style.transform = `translate(${(f.bx - s / 2).toFixed(1)}px, ${(f.by - s / 2).toFixed(1)}px)`;
      f.box.style.width = f.box.style.height = s.toFixed(1) + 'px';
      f.box.style.opacity = (open ? (chosen ? 1 : 0.4) : arranged ? lerp(0.5, f.guide.key === 'work' ? 1 : 0.4, pe) : 0.5 + 0.5 * n) * (1 - fo);
      f.box.querySelector('svg').style.opacity = 0.35 + 0.4 * n;
    }

    // the veil: a strip for the guides, which folds away; behind an immersive section the wall goes dark and stops
    const strip = STRIP() * (1 - fo);
    Object.assign(panel.style, narrow.matches ? { left: '0px', top: '0px', bottom: strip + 'px' } : { left: strip + 'px', top: '0px', bottom: '0px' });
    const dark = open ? (IMMERSIVE.has(open.key) ? 0.97 : 0.8) : 0.8;
    panel.style.background = `rgba(var(--veil), ${(dark + (0.985 - dark) * fo).toFixed(3)})`;
    panel.style.visibility = op > 0.001 ? 'visible' : 'hidden';
    panel.style.opacity = op;
    panel.style.transform = `translateY(${((1 - op) * 24).toFixed(1)}px)`;
    panel.style.pointerEvents = op > 0.6 ? 'auto' : 'none';
    house.pause(!!open && op >= 1 && fo >= 1);   // folded away: the wall stops (and leaves the GPU to the section)
  });
  queueMicrotask(sync);
}
