// The butterfly pointer, as the system's own cursor: a small picture of the butterfly (the last one the visitor
// hatched, or a monarch), drawn once and given to CSS (cursor: image-set(...)). The system draws it, so it is exactly
// where the mouse is, with no delay, the way the ordinary arrow is. Nothing on the page runs to move it.
//
// The picture is drawn here the way the wall's wing shader draws a butterfly (house.js: WING_F): its wings read
// through geneColor into a small texture (house.js: bakeWings), held open and still, facing up. A thin pale rim
// and a soft shadow keep it visible on black pictures as on paper, as the system's arrow is.
//
// Carried quickly it leaves a fine line that soon fades: a small 2D canvas over the page, drawn only while there
// is a line to draw (nothing runs while the mouse is still).
import { bakeWings, kindOf, STYLES, TEX } from './house.js';

const VERSION = 9;                      // change to redraw every visitor's cursor
const BOX = 64;                         // CSS px: the largest a cursor may be everywhere (128 device px at 2x)
const FOLD = Math.cos(0.15);            // the wings open, as the pointer held them (house.js: 'follow')
const CLOSE = 1.6;                      // CSS px: slits narrower than twice this are closed before the rim is drawn
const RIM = 0.6;                        // CSS px: how far the pale rim reaches past the wings
const DROP = 0.55;                      // the head is the point: the body hangs this far below it (in wing units)
const smooth1 = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };

// ---- the butterfly n, drawn: { normal, hover: { x1, x2 (PNG data URLs), hot: [x, y] }, scale, drop, wash }
export function cachedLook(n) {
  try { const kept = JSON.parse(localStorage.getItem(`fly-cursor-${VERSION}:${n}`)); if (kept?.normal) return kept; } catch {}
  return null;
}
export function butterflyLook(n) {
  const key = `fly-cursor-${VERSION}:${n}`;
  try { const kept = JSON.parse(localStorage.getItem(key)); if (kept?.normal) return kept; } catch {}
  const g = randomGene(n), tx = bakeWings(g), size = STYLES[kindOf(g)]?.size || 1;
  const fit = (BOX - 6) / (2.4 * FOLD);                     // the widest that still fits the box (each wing reaches 1.2 units out)
  const scale = Math.min(23 * size, fit * 0.9);              // as big as the pointer was (house.js: size 0.32)
  // over a link it is a little smaller and lighter, at the same point, so going onto a link it does not jump
  const normal = picture(tx, scale);
  const look = { normal, hover: perched(tx, scale * 0.86, normal.hot), scale, drop: DROP * scale, wash: washOf(tx) };
  try { localStorage.setItem(key, JSON.stringify(look)); } catch {}
  return look;
}

// one picture at 1x and 2x
function picture(tx, scale) {
  const ax = BOX / 2, ay = BOX / 2 - 0.1 * scale;           // the body; the wings reach from -1.05 (fore tips) to 1.25 (tails)
  const hot = [Math.round(ax), Math.round(ay - DROP * scale)];
  return { x1: render(tx, scale, ax, ay, 1), x2: render(tx, scale, ax, ay, 2), hot };
}

// over something to click: smaller, the wings a little see-through, its head on the same point as the ordinary one
function perched(tx, scale, hot) {
  const ax = BOX / 2, ay = hot[1] + DROP * scale;
  return { x1: render(tx, scale, ax, ay, 1, 0.8), x2: render(tx, scale, ax, ay, 2, 0.8), hot: [...hot] };
}

function render(tx, scale, ax, ay, pd, fade = 1) {
  const SS = 2, N = BOX * pd * SS, img = new ImageData(N, N), d = img.data, k = pd * SS;
  const [shapeF, shapeH] = tx.shape, D = tx.data;
  const lobeAt = (T, th) => T[Math.min(720, Math.max(0, Math.floor((th * 57.29578 + 90) * 4)))];
  const sample = (wing, u, v, out) => {                     // bilinear, from the wing's texture
    const x = u * TEX - 0.5, y = v * TEX - 0.5, i0 = Math.max(0, Math.floor(x)), j0 = Math.max(0, Math.floor(y));
    const i1 = Math.min(TEX - 1, i0 + 1), j1 = Math.min(TEX - 1, j0 + 1), fx = Math.min(1, Math.max(0, x - i0)), fy = Math.min(1, Math.max(0, y - j0));
    out[0] = out[1] = out[2] = out[3] = 0;
    for (const [i, j, w] of [[i0, j0, (1 - fx) * (1 - fy)], [i1, j0, fx * (1 - fy)], [i0, j1, (1 - fx) * fy], [i1, j1, fx * fy]]) {
      const q = ((wing * TEX + j) * TEX + i) * 4, a = D[q + 3] / 255 * w;
      out[0] += D[q] * a; out[1] += D[q + 1] * a; out[2] += D[q + 2] * a; out[3] += a;
    }
  };
  const c = [0, 0, 0, 0];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const wx = Math.abs((px + 0.5) / k - ax) / (FOLD * scale), wy = ((py + 0.5) / k - ay) / scale;
    if (wx > 1.2 || wy < -1.05 || wy > 1.25) continue;
    const o = (py * N + px) * 4;
    // a slender body: head, a wider thorax, a tapering abdomen
    const bw = 0.012 + 0.014 * Math.exp(-(((wy + 0.1) / 0.1) ** 2)) + 0.006 * (1 - smooth1((wy - 0.05) / 0.35));
    if (wx < bw && wy > -0.27 && wy < 0.4) { d[o] = 23; d[o + 1] = 20; d[o + 2] = 18; d[o + 3] = 230; continue; }
    const r = Math.hypot(wx, wy), th = Math.atan2(wy, wx);
    const rf = lobeAt(shapeF, th), rh = lobeAt(shapeH, th), sf = rf > 0 ? r / rf : 9, sh = rh > 0 ? r / rh : 9;
    const fore = sf < 1 || sf < sh, s = fore ? sf : sh;
    if (s > 1 || r < 0.03) continue;
    const R = fore ? FORE_RANGE : HIND_RANGE;
    const u = Math.min(0.995, Math.max(0.005, (th * 57.29578 - R[0]) / (R[1] - R[0]))), v = Math.min(0.995, Math.max(0.005, s));
    sample(fore ? 0 : 1, u, v, c);
    if (c[3] <= 0) continue;
    const edge = 1 - smooth1((s - 0.91) / 0.08);            // the edge feathers out instead of being cut
    const a = Math.min(1, c[3] / 0.6) * edge * 0.9, lit = (0.72 + 0.34 * FOLD) * 0.99;
    d[o] = Math.min(255, c[0] / c[3] * lit); d[o + 1] = Math.min(255, c[1] / c[3] * lit); d[o + 2] = Math.min(255, c[2] / c[3] * lit); d[o + 3] = a * 255;
  }
  // drawn at twice the size, then made smaller: smooth edges
  const hi = canvasOf(N); hi.getContext('2d').putImageData(img, 0, 0);
  const M = BOX * pd, lo = canvasOf(M), lx = lo.getContext('2d');
  lx.imageSmoothingQuality = 'high'; lx.drawImage(hi, 0, 0, M, M);
  // Its outline, closed: grown by CLOSE and shrunk back, so the narrow slits between body and wings fill and the
  // outer edge stays where it was. The rim and the shadow lie only outside it, so nothing pale shows between the wings.
  const ring = (n, r, fn) => { for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; fn(Math.cos(t) * r, Math.sin(t) * r); } };
  const grown = canvasOf(M), gx = grown.getContext('2d'), g = CLOSE * pd;
  gx.drawImage(lo, 0, 0); ring(16, g, (dx, dy) => gx.drawImage(lo, dx, dy));
  const shut = canvasOf(M), cx = shut.getContext('2d');
  cx.drawImage(grown, 0, 0); cx.globalCompositeOperation = 'destination-in'; ring(16, g, (dx, dy) => cx.drawImage(grown, dx, dy));
  const sh = cx.getImageData(0, 0, M, M), sd = sh.data;   // a crisp edge, so what is cut away below is cut cleanly (no pale haze in a notch half filled)
  for (let i = 0; i < sd.length; i += 4) { sd[i] = 253; sd[i + 1] = 252; sd[i + 2] = 250; sd[i + 3] = smooth1((sd[i + 3] / 255 - 0.35) / 0.3) * 255; }   // in pale paper
  cx.putImageData(sh, 0, 0);
  const out = canvasOf(M), ox = out.getContext('2d');
  ox.shadowColor = 'rgba(24, 18, 14, .3)'; ox.shadowBlur = 1.8 * pd; ox.drawImage(shut, 0, 0); ox.shadowColor = 'transparent';   // a soft shadow, for paper
  ox.globalAlpha = 0.85; ring(16, RIM * pd, (dx, dy) => ox.drawImage(shut, dx, dy)); ox.globalAlpha = 1;                          // a hairline pale rim, for black
  ox.globalCompositeOperation = 'destination-out'; ox.drawImage(shut, 0, 0); ox.globalCompositeOperation = 'source-over';        // only outside the outline
  ox.drawImage(lo, 0, 0);
  if (fade < 1) { const f = canvasOf(M), fx = f.getContext('2d'); fx.globalAlpha = fade; fx.drawImage(out, 0, 0); return f.toDataURL('image/png'); }
  return out.toDataURL('image/png');
}
const canvasOf = n => Object.assign(document.createElement('canvas'), { width: n, height: n });

// the colour of the line it leaves: its brightest, most colourful scales (as its brush on the wall, house.js: born)
function washOf({ data: D }) {
  const picks = [];
  for (let q = 0; q < D.length; q += 4 * 7) {
    const c = [D[q], D[q + 1], D[q + 2]], mx = Math.max(...c) / 255, mn = Math.min(...c) / 255;
    if (D[q + 3] > 40 && mx > 0.2) picks.push([mx * 0.7 + (mx - mn) * 1.3, c]);
  }
  picks.sort((a, b) => b[0] - a[0]);
  const top = picks.slice(0, Math.max(1, picks.length >> 3));
  if (!picks.length) return [120, 112, 104];
  return [0, 1, 2].map(i => Math.round(top.reduce((s, p) => s + p[1][i], 0) / top.length));
}

// ---- the CSS: the butterfly everywhere, the bigger one over anything to click, the ordinary pointers in dialogs (base.css)
export function cursorCss(look) {
  const decl = ({ x1, x2, hot: [hx, hy] }) =>
    `cursor: url(${x1}) ${hx} ${hy}, auto !important; cursor: -webkit-image-set(url(${x1}) 1x, url(${x2}) 2x) ${hx} ${hy}, auto !important; cursor: image-set(url(${x1}) 1x, url(${x2}) 2x) ${hx} ${hy}, auto !important;`;
  return `html.fly, html.fly * { ${decl(look.normal)} }
html.fly :is(a, button, summary, label, select, [role=button], [role=tab]), html.fly :is(a, button, summary) * { ${decl(look.hover)} }
html.fly :is(textarea, input:not([type=button], [type=submit], [type=checkbox], [type=radio], [type=range])) { cursor: text !important; }
html.fly.fly-edge, html.fly.fly-edge *, html.fly.fly-edge :is(a, button, summary, label, [role=button], [role=tab]) { cursor: none !important; }   /* by the window's edges: the page draws it (page.js: companion) */`;
}

// ---- the line it leaves
const LIFE = 0.55;   // seconds a point of the line lasts
export function trail(look) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.className = 'fly-trail'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  let pd = 1, raf = 0, pts = [], dirty = false;
  const size = () => { pd = Math.min(2, devicePixelRatio || 1); c.width = Math.round(innerWidth * pd); c.height = Math.round(innerHeight * pd); };
  size(); addEventListener('resize', size);
  const frame = () => {
    raf = 0;
    const [r, g, b] = look.wash;
    const now = performance.now();
    while (pts.length && now - pts[0].t > LIFE * 1000) pts.shift();
    if (dirty) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); dirty = false; }
    if (pts.length < 2) { pts.length = Math.min(pts.length, 1); return; }   // nothing left to draw: stop until the mouse moves again
    x.setTransform(pd, 0, 0, pd, 0, 0); x.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], age = (now - q.t) / (LIFE * 1000);
      const speed = Math.hypot(q.x - p.x, q.y - p.y) / Math.max(1, q.t - p.t) * 1000;   // px a second
      const a = smooth1((speed - 160) / 700) * (1 - age) ** 1.6 * 0.6;                   // only when carried quickly; it fades as it goes
      if (a < 0.01) continue;
      x.strokeStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`; x.lineWidth = 0.6 + 1.3 * (1 - age);
      x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
    }
    dirty = true;
    raf = requestAnimationFrame(frame);
  };
  return {
    add(px, py, t = performance.now()) { pts.push({ x: px, y: py + look.drop, t }); if (!raf) raf = requestAnimationFrame(frame); },
    clear() { pts = []; },
  };
}
