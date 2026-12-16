// Home · Draw to hatch. A sheet of paper that answers a touch: any stroke (or a tap) in a wing's colour hatches
// a butterfly of the edition that wears it (sketch.js: findButterfly), and it flies off and paints.
// Nothing has to be chosen or explained: on arrival three strokes draw themselves and hatch, and the colour changes
// by itself after each butterfly. The swatches are there for anyone who wants a particular one.
import { bar, workSection, indexSection, wall, heading, leads, companion, $, el, PHONE } from './page.js';
import { INKS } from './data.js';
import { HATCH } from './hatch-list.js';

bar('home');
// ---- the heading types itself: one word, a pause, back, the next. The second line stays where it is.
{
  const h = $('.typed'), w = $('.typed .w'), stay = matchMedia('(prefers-reduced-motion: reduce)').matches;
  h.setAttribute('aria-label', heading.words.join(' ') + ' ' + heading.after);   // read out once, whole
  $('.typed .after').textContent = heading.after;
  $('.describe').textContent = heading.description || '';
  let i = 0, n = 0, dir = 1;
  const tick = () => {
    const word = heading.words[i];
    if (stay) { w.textContent = word; i = (i + 1) % heading.words.length; setTimeout(tick, 2600); return; }   // no typing: the words just change
    n += dir; w.textContent = word.slice(0, n);
    if (dir > 0 && n === word.length) { dir = -1; setTimeout(tick, 1700); }
    else if (dir < 0 && n === 0) { dir = 1; i = (i + 1) % heading.words.length; setTimeout(tick, 320); }
    else setTimeout(tick, dir > 0 ? 85 : 38);
  };
  tick();
}
const jump = $('.jump');
jump.innerHTML = '<li><span class="mono">Selected work</span></li>';
leads.forEach((p, i) => { const li = el('li'), a = el('a'); a.href = p.href; a.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i><b></b>`; a.querySelector('b').textContent = p.title; li.append(a); jump.append(li); });
workSection($('main')); indexSection($('main'));

// ---- once butterflies have hatched here, the newest becomes the pointer below the sheet: from Selected work down.
// Over the sheet it is the brush again, to draw the next one.
const fly = companion({ on: false });
if (fly) {
  const work = $('#work');
  const check = () => {
    const below = work.getBoundingClientRect().top < innerHeight * 0.55, hatched = (() => { try { return JSON.parse(localStorage.getItem('hatched') || '[]').length > 0; } catch { return false; } })();
    if (below && hatched) fly.wear();
    fly.on(below && hatched);
  };
  addEventListener('scroll', check, { passive: true }); addEventListener('hatched', check); check();
}

const house = wall({ count: 0 });   // no butterflies but the ones that hatch here: the words stay clear
if (house) { const side = () => { house.region = PHONE.matches ? [0.08, 0.92, 0.66, 0.94] : [0.52, 0.95, 0.14, 0.86]; }; side(); addEventListener('resize', side); }

const pad = $('#pad'), ctx = pad.getContext('2d'), tags = $('#tags'), cue = $('.cue'), used = INKS.map(() => 0);
const ROUND = [0, 6, 3, 2, 4, 7];   // the colours it goes through by itself: morpho blue, copper, emerald, violet, yellow, red
for (let i = ROUND.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ROUND[i], ROUND[j]] = [ROUND[j], ROUND[i]]; }   // in a new order each visit, so it does not always begin with blue
let ink = 0, turn = 0, chosen = false, last = null, timer = 0, pts = [], fading = false, touched = false, lastHand = -1e9;
const mine = [];   // the visitor's butterflies, oldest first

INKS.forEach(([name, h, s, l], i) => {
  const b = el('button', 'sw'); b.type = 'button'; b.title = name; b.setAttribute('aria-label', name);
  b.style.background = `hsl(${h} ${s}% ${l}%)`;
  b.onclick = () => { chosen = true; choose(i); };
  $('#swatches').append(b);
});
function choose(i) { ink = i; [...$('#swatches').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); pad.style.cursor = brush(INKS[i]); }
// Over the sheet the pointer is a brush, its bristles dipped in the colour that will be drawn, so the page says
// "draw here" before anyone reads a word. Its tip is the point. A pale edge keeps it clear on paper and on black.
function brush([, h, s, l]) {
  const ink = `hsl(${h} ${s}% ${l}%)`, line = 'stroke="#2a211c" stroke-width=".7" stroke-linejoin="round"';
  const parts = `<rect x="14.3" y="6" width="3.4" height="11.4" rx="1.7" fill="#3b2f27"/>
    <rect x="13.4" y="16.6" width="5.2" height="3.6" rx=".6" fill="#b9ada2"/>
    <path d="M13.7 20.2C13.4 23.8 14.5 27.3 16 30c1.5-2.7 2.6-6.2 2.3-9.8z" fill="${ink}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="translate(-10 -2) rotate(35 16 30)">
    <g fill="none" stroke="#fdfcfa" stroke-width="1.7" stroke-linejoin="round">${parts.replace(/fill="[^"]*"/g, '')}</g>
    <g ${line}>${parts}</g></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 28, crosshair`;
}
function sizePad() {
  const r = pad.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  pad.width = Math.round(r.width * d); pad.height = Math.round(r.height * d);
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 9;
  used.fill(0); pts = [];
}
// a and b are points of the viewport
function stroke(a, b) {
  const r = pad.getBoundingClientRect(), [, h, s, l] = INKS[ink];
  ctx.strokeStyle = `hsl(${h} ${s}% ${l}%)`;
  ctx.beginPath(); ctx.moveTo(a[0] - r.left, a[1] - r.top); ctx.lineTo(b[0] - r.left, b[1] - r.top); ctx.stroke();
  used[ink] += Math.hypot(b[0] - a[0], b[1] - a[1]) + 2;
  pts.push([b[0], b[1] + scrollY]);   // in page coordinates: the page may scroll before it hatches
}
pad.addEventListener('pointerdown', e => {
  if (!touched) touched = true;
  if (demoing || demo) stopDemo();   // first, so a touch while the sheet clears still stops a stroke drawing itself
  lastHand = performance.now();
  if (fading) return;
  pad.setPointerCapture(e.pointerId); clearTimeout(timer);
  last = [e.clientX, e.clientY]; stroke(last, [last[0] + 0.1, last[1]]);
});
pad.addEventListener('pointermove', e => { if (!last) return; const p = [e.clientX, e.clientY]; stroke(last, p); last = p; });
for (const ev of ['pointerup', 'pointercancel']) pad.addEventListener(ev, () => {
  lastHand = performance.now();
  if (!last) return; last = null;
  clearTimeout(timer); timer = setTimeout(() => hatchNow(true), 480);   // a short pause, in case there is another stroke to come
});

function nextInk() { turn = (turn + 1) % ROUND.length; choose(ROUND[turn]); }

// A butterfly whose wings really are the colour drawn, and never one this visitor has already hatched. For each
// swatch, hatch-list.js holds butterflies of the whole edition (about four million) checked beforehand: their wings were
// painted and measured, and the colour drawn covers the most of them (scripts/hatch-list.md). So a hatch costs nothing:
// no search, no drawing to check. When a visitor has seen every one of a colour, that colour starts over.
const SEEN = 'hatched-seen';
function pickButterfly(inks) {
  const lead = inks.reduce((a, k) => (k[3] > a[3] ? k : a));
  const k = INKS.findIndex(([, h, s, l]) => h === lead[0] && s === lead[1] && l === lead[2]), list = HATCH[k];
  if (!list?.length || typeof randomGene !== 'function') return null;
  let seen; try { seen = new Set(JSON.parse(localStorage.getItem(SEEN) || '[]')); } catch { seen = new Set(); }
  let fresh = list.filter(n => !seen.has(n));
  if (!fresh.length) { for (const n of list) seen.delete(n); fresh = list; }
  const n = fresh[Math.floor(Math.random() * fresh.length)];
  seen.add(n); try { localStorage.setItem(SEEN, JSON.stringify([...seen].slice(-3000))); } catch {}
  const d = typeof decode === 'function' ? decode(n) : {};
  return { n, parents: d.a ? [d.a, d.b] : [d.P?.[0] || ''], gene: randomGene(n) };
}

function hatchNow(byVisitor) {
  if (!pts.length) return;
  const inks = INKS.map(([, h, s, l], i) => [h, s, l, used[i]]).filter(k => k[3] > 0);
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length - scrollY;
  let found = null;
  try { found = pickButterfly(inks); } catch (e) { console.warn(e); }
  if (!found) try { found = findButterfly(inks); } catch (e) { console.warn(e); }
  fading = true; pad.style.opacity = 0;
  setTimeout(() => { sizePad(); pad.style.opacity = 1; fading = false; }, 720);
  if (!chosen && byVisitor) nextInk();   // (the demo changes colour as its next stroke begins, so the box shows the colour of the butterfly in the air)
  if (byVisitor) cue.classList.add('used');
  if (!found) return;
  try {   // the newest hatched is the pointer: here below the sheet, and on the other pages (page.js: companion)
    const kept = JSON.parse(localStorage.getItem('hatched') || '[]'); kept.push(found.n); localStorage.setItem('hatched', JSON.stringify(kept.slice(-3)));
  } catch {}
  dispatchEvent(new Event('hatched'));
  const f = house && house.hatch(found.n, cx, cy);
  if (!f) return;
  mine.push(f); if (mine.length > 8) mine.shift().life = 0;   // the oldest flies off
  const tag = el('div', 'tag'), total = typeof TOTAL === 'number' ? ' / ' + TOTAL.toLocaleString('en-US') : '';
  tag.innerHTML = `No. ${found.gene.code ?? found.n}${total}<i></i>`;
  tag.querySelector('i').textContent = found.parents.join(' × ');
  for (const o of mine) if (o !== f && o.tag) o.tagT = Math.max(o.tagT, 6);   // only the newest is labelled: the older labels fade, so they never pile up
  tags.append(tag); f.tag = tag; f.tagT = 0;
}

// On arrival the page shows what it does: three strokes draw themselves beside the words, one after another,
// each in the next colour, and each hatches, so two or three butterflies are already flying when the visitor
// starts. A touch on the sheet stops the rest; the ones already out keep flying.
const DEMO = [[0.72, 0.5, 1], [0.62, 0.3, -1], [0.82, 0.7, 1]];   // where each stroke is drawn (x, y of the sheet), and which way its wave turns
let demo = 0, demoing = false, next = 0, arriving = true;   // arriving: the three strokes on arrival are still to come
function stopDemo() {
  clearTimeout(next); if (demo) cancelAnimationFrame(demo); demo = 0; arriving = false;
  if (demoing) { demoing = false; clearTimeout(timer); if (pts.length && !fading) sizePad(); }   // a stroke still drawing itself (or waiting to hatch) is wiped
}
function runDemo(k = 0) {
  if (touched || !house || k >= DEMO.length) { demoing = false; arriving = false; return; }
  if (k > 0 && !chosen) nextInk();
  drawSelf(...DEMO[k], () => { next = setTimeout(() => runDemo(k + 1), 1100); });   // the sheet clears (720ms), then the next stroke
}
// One stroke that draws itself at (fx, fy) of the sheet and hatches; then `then`.
function drawSelf(fx, fy, turnWave, then = () => {}) {
  demoing = true;
  const r = pad.getBoundingClientRect(), phone = PHONE.matches;
  const cx = r.left + r.width * (phone ? 0.5 : fx), cy = r.top + r.height * (phone ? 0.25 + fy * 0.4 : fy), w = Math.min(r.width * (phone ? 0.5 : 0.16), 260);
  const at = t => [cx + (t - 0.5) * w, cy + turnWave * Math.sin(t * Math.PI * 2) * w * 0.16 - (t - 0.5) * w * 0.12];
  const after = () => { hatchNow(false); demoing = false; then(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { stroke(at(0.5), at(0.5)); after(); return; }
  const t0 = performance.now(); let prev = at(0);
  const step = now => {
    const t = Math.min(1, (now - t0) / 850), e = 1 - Math.pow(1 - t, 2), p = at(e);
    stroke(prev, p); prev = p;
    if (t < 1) demo = requestAnimationFrame(step); else { demo = 0; timer = setTimeout(after, 260); }
  };
  demo = requestAnimationFrame(step);
}

if (house) house.onFrame((T, dt) => {
  for (const f of mine) {
    if (!f.tag) continue;
    f.tagT += dt;
    f.tag.style.transform = `translate(calc(${f.x.toFixed(1)}px - 50%), ${(f.drawY + scrollY + f.scale * 0.95).toFixed(1)}px)`;   // (the tags live in the sheet: page coordinates)
    if (f.tagT > 6) f.tag.style.opacity = 0;
    if (f.tagT > 7) { f.tag.remove(); f.tag = null; }
  }
});
// The sheet is never left empty: while fewer than three butterflies hatched here are still flying (each leaves after
// 18 to 45 seconds), it draws one more by itself, at most one every four seconds (two, when fewer than two are left). Not while a hand is drawing or has
// drawn in the last five seconds, not while the arrival strokes play, and not while the sheet is out of sight.
let lastSelf = 0;
const KEEP = 3;
setInterval(() => {
  if (!house || document.hidden || scrollY > innerHeight * 0.8) return;
  if (arriving || demoing || demo || last || fading || pts.length) return;
  const now = performance.now();
  const alive = mine.filter(f => !f.leaving).length;
  if (alive >= KEEP || now - lastHand < 5000 || now - lastSelf < (alive < 2 ? 2000 : 4000)) return;   // (faster when fewer than two are left)
  lastSelf = now;
  if (!chosen) nextInk();
  drawSelf(0.6 + Math.random() * 0.28, 0.25 + Math.random() * 0.5, Math.random() < 0.5 ? 1 : -1);
}, 1000);
choose(ROUND[0]); sizePad();
setTimeout(runDemo, 650);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; sizePad(); } });
