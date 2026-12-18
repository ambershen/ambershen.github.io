// Sketchbook: an endless sheet, in no order and under no headings. The pieces lie scattered over one another, at
// very different sizes, on a tile that repeats in every direction, so there is no edge to reach. The scatter is new
// on every visit. The sheet drifts by itself; drag to move it, scroll (or pinch) to go nearer or farther, click a
// piece to open it. Or use a hand before the camera: pinch to take hold of the sheet, push and pull to zoom.
import { bar, companion, $, el, clamp } from './page.js';
import { items } from '../../src/data/portfolio.js';
import { videoPoster } from '../../src/data/video-posters.js';

bar('sketchbook');
const main = $('main');
main.innerHTML = `<div class="world"></div>
  <div class="title"><h1>Sketchbook</h1><p class="mono hint"></p><button type="button" class="hand-btn mono"></button></div>`;
const world = $('.world'), hint = $('.hint'), handBtn = $('.hand-btn');
const pieces = items.map(it => ({ ...it, poster: it.poster || (it.video ? videoPoster(it.video) : '') }));
const rnd = Math.random;

// ---- one tile: four blocks, and in each block every piece once, in a loose grid of its own shuffling: each piece at its
// own size somewhere inside its own cell, so none lies over another (a tidy wall, not a pile). Four different
// scatters side by side make a tile larger than the screen even from far off, so the repeat is never seen whole.
const phone = matchMedia('(max-width: 760px)').matches;
const COLS = phone ? 3 : 5, ROWS = Math.ceil(pieces.length / COLS), CW = phone ? 240 : 390, CH = phone ? 270 : 400;
const BW = COLS * CW, BH = ROWS * CH, TW = BW * 2, TH = BH * 2;
const ZMIN = Math.max(phone ? 0.5 : 0.4, innerWidth / TW * 1.04, innerHeight / TH * 1.04), ZMAX = 2.4;
// each picture's shape first (its poster or image, at most a moment's wait), so a piece's box is known before it is placed
const aspects = await Promise.all(pieces.map(it => new Promise(done => {
  const src = it.video ? it.poster : it.image; if (!src) return done(4 / 3);
  const im = new Image(), t = setTimeout(() => done(4 / 3), 1500);
  im.onload = () => { clearTimeout(t); done(im.naturalWidth / im.naturalHeight || 4 / 3); }; im.onerror = () => { clearTimeout(t); done(4 / 3); };
  im.src = src;
})));
const GAP = phone ? 22 : 36, ROOM_W = CW - GAP, ROOM_H = CH - GAP - 28;   // a cell's room, and the line under it for the caption
const spots = [];
for (let by = 0; by < 2; by++) for (let bx = 0; bx < 2; bx++) {
  const order = pieces.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  // the first block opens with Calligramme in its middle cell between M Pot and Koi Pond, and Looping Chapel under it
  if (!bx && !by) [['Calligramme', 0], ['M Pot', -1], ['Koi Pond', 1], ['Looping Chapel', COLS]].forEach(([name, step]) => {
    const p = pieces.findIndex(it => it.title.startsWith(name)), at = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2) + step;
    if (p < 0 || at >= order.length) return; const k = order.indexOf(p); [order[k], order[at]] = [order[at], order[k]];
  });
  order.forEach((p, k) => {
    const c = k % COLS, r = Math.floor(k / COLS);
    const a = aspects[p];
    let w = ROOM_W * (0.42 + 0.58 * Math.pow(rnd(), 1.4)), h = w / a;   // mostly smaller, now and then one fills its cell
    if (!bx && !by && /^(Calligramme|Looping Chapel|M Pot|Koi Pond)/.test(pieces[p].title)) { w = ROOM_W * 0.95; h = w / a; }   // the ones the sheet opens on, at their fullest
    if (h > ROOM_H) { h = ROOM_H; w = h * a; }
    spots.push({ p, first: !bx && !by, layer: 1, w, h,
      x: bx * BW + (c + 0.5 + (r % 2) * 0.3) * CW + (rnd() - 0.5) * (ROOM_W - w), y: by * BH + (r + 0.5) * CH - 14 + (rnd() - 0.5) * (ROOM_H - h) });
  });
}
// enough copies of the tile to cover the screen at the farthest zoom, whichever way it has moved
const NX = Math.ceil(innerWidth / (TW * ZMIN)) + 1, NY = Math.ceil(innerHeight / (TH * ZMIN)) + 1;
for (let ty = 0; ty < NY; ty++) for (let tx = 0; tx < NX; tx++) for (const s of spots) {
  const it = pieces[s.p], fig = el('figure', 'plate'), b = el('button'); b.type = 'button'; b.dataset.open = s.p; b.setAttribute('aria-label', 'Open ' + it.title);
  if (tx || ty || !s.first) { b.tabIndex = -1; fig.setAttribute('aria-hidden', 'true'); }   // the keyboard goes through each piece once
  fig.style.left = (tx * TW + s.x) + 'px'; fig.style.top = (ty * TH + s.y) + 'px'; fig.style.width = s.w + 'px'; fig.style.setProperty('--h', s.h + 'px');
  if (it.video) {
    const v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; if (it.poster) v.poster = it.poster; v.dataset.src = it.video;
    b.append(v);
    b.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); });
    b.addEventListener('pointerleave', () => v.pause());
  } else { const im = el('img'); im.src = it.image; im.alt = ''; im.draggable = false; im.loading = 'lazy'; b.append(im); }
  const cap = el('figcaption'); cap.innerHTML = '<b></b><span class="mono"></span>';
  cap.querySelector('b').textContent = it.title; cap.querySelector('span').textContent = it.date;
  fig.append(b, cap); world.append(fig);
}

// ---- where the sheet is: a point of it at (X, Y) is on the screen at (ox + z·X, oy + z·Y)
let z = phone ? 0.8 : 0.9, ox = -rnd() * TW, oy = -rnd() * TH;
// it opens on Calligramme, in the middle of the screen
const opening = spots.find(s => s.first && pieces[s.p].title.startsWith('Calligramme'));
if (opening) { ox = innerWidth / 2 - z * opening.x; oy = (innerHeight + 56) / 2 - z * opening.y; }
let vx = 0, vy = 0;                                 // what a drag has given it, dying away
let px = -1, py = -1, moved = 0, held = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mod = (v, m) => ((v % m) + m) % m;
// nearer or farther, about a point of the screen (what is under that point stays under it)
const zoomAt = (cx, cy, by) => { const nz = clamp(z * by, ZMIN, ZMAX); ox = cx - (cx - ox) * nz / z; oy = cy - (cy - oy) * nz / z; z = nz; held = performance.now(); };
const pieceAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('[data-open]') || null;

// ---- mouse, pen and fingers: one moves the sheet, two fingers pinch it nearer or farther
const downs = new Map(); let spread = 0, last = null;
const middle = () => { const [a, b] = [...downs.values()]; return [(a.x + b.x) / 2, (a.y + b.y) / 2, Math.hypot(a.x - b.x, a.y - b.y)]; };
main.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('.hand-btn')) return;
  downs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  main.setPointerCapture(e.pointerId); main.classList.add('dragging'); vx = vy = 0;
  if (downs.size === 1) { last = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; } else { spread = middle()[2]; moved = 99; }
});
main.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') { px = e.clientX; py = e.clientY; }
  if (!downs.has(e.pointerId)) return;
  const was = downs.get(e.pointerId), dx = e.clientX - was.x, dy = e.clientY - was.y;
  downs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (downs.size >= 2) { const [mx, my, sp] = middle(); ox += dx / 2; oy += dy / 2; if (spread) zoomAt(mx, my, sp / spread); spread = sp; return; }
  const now = performance.now(), dt = Math.max(8, now - last.t) / 1000;
  ox += dx; oy += dy; moved += Math.abs(dx) + Math.abs(dy);
  vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4;   // let go, and it keeps going a while
  last = { x: e.clientX, y: e.clientY, t: now };
});
const up = e => {
  if (!downs.delete(e.pointerId)) return;
  if (downs.size) { spread = 0; return; }
  main.classList.remove('dragging');
  if (e.type === 'pointerup' && moved < 7) { vx = vy = 0; const b = pieceAt(e.clientX, e.clientY); if (b) open(+b.dataset.open); }   // it was a click, not a drag
};
main.addEventListener('pointerup', up); main.addEventListener('pointercancel', up);
main.addEventListener('pointerleave', () => { px = py = -1; });
main.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.shiftKey) { ox -= e.deltaY + e.deltaX; held = performance.now(); return; }               // (shift: sideways)
  zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0016)));              // the wheel, or a pinch on a trackpad (which arrives as ctrl + wheel)
}, { passive: false });
world.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('[data-open]'); if (b) { e.preventDefault(); open(+b.dataset.open); } } });
world.addEventListener('focusin', e => {   // tabbing to a piece brings it to the middle
  const f = e.target.closest('.plate'); if (!f || downs.size) return;
  const r = f.getBoundingClientRect(); ox += innerWidth / 2 - (r.left + r.width / 2); oy += innerHeight / 2 - (r.top + r.height / 2);
});
addEventListener('keydown', e => { if (dlg.open || e.target.closest('input, textarea')) return; if (e.key === '+' || e.key === '=') zoomAt(innerWidth / 2, innerHeight / 2, 1.25); if (e.key === '-') zoomAt(innerWidth / 2, innerHeight / 2, 0.8); });

// ---- a hand before the camera (hand.js). An open hand points: the butterfly sits on it, and toward an edge the
// sheet goes that way. Pinch to take hold: the sheet moves with the hand, and comes nearer as the hand comes
// nearer. A quick pinch on a piece, let go at once, opens it.
const mate = companion();
const ring = el('i', 'hand-ring'); ring.setAttribute('aria-hidden', 'true'); document.body.append(ring);
let hand = null, grip = null, stopHand = null;
function onHand(h) {
  ring.classList.toggle('seen', !!h.seen);
  if (!h.seen) { if (grip) grip = null; hand = null; px = py = -1; ring.classList.remove('grab'); return; }
  hand = h; px = h.x; py = h.y;
  ring.style.translate = `${h.x}px ${h.y}px`; ring.classList.toggle('grab', h.pinch);
  if (mate) mate.point(h.x, h.y);
  if (dlg.open) { if (h.pinch && !grip) grip = { quick: true }; else if (!h.pinch && grip) { grip = null; dlg.close(); } return; }   // a pinch closes what is open
  const now = performance.now();
  if (h.pinch && !grip) { grip = { x: h.x, y: h.y, size: h.size, t: now, at: now, moved: 0 }; vx = vy = 0; }
  else if (h.pinch && grip) {
    const dx = h.x - grip.x, dy = h.y - grip.y, dt = Math.max(16, now - grip.at) / 1000;
    ox += dx; oy += dy; grip.moved += Math.abs(dx) + Math.abs(dy);
    vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4;
    if (now - grip.t > 250 && grip.size) zoomAt(h.x, h.y, clamp(Math.pow(h.size / grip.size, 1.3), 0.94, 1.06));   // nearer the camera: nearer the sheet
    grip.x = h.x; grip.y = h.y; grip.size = h.size; grip.at = now; held = now;
  } else if (!h.pinch && grip) {
    const quick = now - grip.t < 650 && grip.moved < 60; grip = null;
    if (quick) { vx = vy = 0; const b = pieceAt(h.x, h.y); if (b) open(+b.dataset.open); }
  }
}
if (import.meta.env?.DEV) window.__sketchHand = onHand;   // (for trying the gestures without a camera)
const HINT = { mouse: phone ? 'Drag to move · Pinch to zoom · Tap to open' : 'Drag to move · Scroll to zoom · Click to open', hand: 'Pinch to take hold · Push and pull to zoom · A quick pinch opens' };
const setMode = on => { hint.textContent = on ? HINT.hand : HINT.mouse; handBtn.textContent = on ? 'Use the mouse instead' : 'Use your hand'; };
setMode(false);
if (!navigator.mediaDevices?.getUserMedia) handBtn.hidden = true;
handBtn.addEventListener('click', async () => {
  if (stopHand) { stopHand(); stopHand = null; $('.cam')?.remove(); setMode(false); return; }
  const cam = el('figure', 'cam', '<video></video><figcaption class="mono">Video stays on this device</figcaption>'); document.body.append(cam);
  handBtn.disabled = true; handBtn.textContent = 'Starting the camera…';
  try { const { startHand } = await import('./hand.js'); stopHand = await startHand($('video', cam), onHand); setMode(true); }
  catch (e) { console.warn(e); cam.remove(); setMode(false); hint.textContent = 'The camera could not be started · ' + HINT.mouse; }
  handBtn.disabled = false;
});

// ---- each frame
let lastT = performance.now(), turn = rnd() * 6.28;
const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (dlg.open || document.hidden) return;
  if (!downs.size && !grip) {
    ox += vx * dt; oy += vy * dt; const damp = Math.pow(0.04, dt); vx *= damp; vy *= damp;
    const busy = Math.hypot(vx, vy) > 20 || now - held < 900;
    if (!busy && !still) {
      // the pointer (the butterfly, or an open hand) toward an edge: the sheet goes that way; nearer the edge, faster. In the middle it is left to drift
      let ex = 0, ey = 0;
      if (px >= 0) { const nx = (px / innerWidth - 0.5) * 2, ny = (py / innerHeight - 0.5) * 2, edge = v => Math.sign(v) * clamp((Math.abs(v) - 0.5) / 0.5) ** 2; ex = edge(nx); ey = edge(ny); }
      const over = px >= 0 && !!pieceAt(px, py);   // looking at a piece: it holds almost still
      turn += dt * 0.05;
      const k = over ? 0.12 : 1;
      ox -= (ex * 330 + Math.cos(turn) * 16) * k * dt; oy -= (ey * 260 + Math.sin(turn) * 11) * k * dt;
    }
  }
  const w = TW * z, h = TH * z;
  world.style.transform = `translate3d(${(mod(ox, w) - w).toFixed(1)}px, ${(mod(oy, h) - h).toFixed(1)}px, 0) scale(${z.toFixed(4)})`;
};

// ---- one piece, large
const dlg = el('dialog', 'sheet');
dlg.innerHTML = `<div class="in"><div class="stage"></div><div class="side"><p class="mono"></p><h2></h2><p class="note"></p>
  <div class="ctl"><button type="button" data-close>Close</button><button type="button" data-another>Another →</button></div></div></div>`;
document.body.append(dlg);
let cur = -1;
function open(i) {
  cur = i; const it = pieces[i], stage = $('.stage', dlg);
  stage.replaceChildren();
  if (it.video) { const v = el('video'); v.src = it.video; if (it.poster) v.poster = it.poster; v.loop = true; v.playsInline = true; v.autoplay = true; v.muted = !it.sound; v.controls = !!it.sound; stage.append(v); }
  else { const im = el('img'); im.src = it.image; im.alt = it.title; stage.append(im); }
  $('.mono', dlg).textContent = it.date || '';
  $('h2', dlg).textContent = it.title;
  $('.note', dlg).textContent = it.exploration || it.description || '';
  if (!dlg.open) dlg.showModal();
}
const another = () => { let i = cur; while (i === cur && pieces.length > 1) i = Math.floor(rnd() * pieces.length); open(i); };
dlg.addEventListener('click', e => { if (e.target.closest('[data-another]')) another(); else if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') another(); });
dlg.addEventListener('close', () => $('.stage', dlg).replaceChildren());

requestAnimationFrame(frame);
