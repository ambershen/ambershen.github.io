// The About photo, with the flower's effects (../petal-study: study.js, pencil-reveal.js, collage.js,
// chaos-looks.js). It opens on chaos, the one that shows itself; the four words of the About sentence ("Somewhere
// between art, narrative, code, and a little chaos.") switch it, and each switch shows its effect once with a ghost hand:
//   art        brush it, and it comes apart in fragments that fall and dissolve into small characters; it comes back
//   narrative  it is a pencil drawing of itself; brush, and the photograph comes through in pencil strokes
//   code       it is cut into pieces of paper that lift toward the pointer; take one and move it
//   chaos      it gathers out of square pixels; moving over it stirs them aside, a click scatters them all
// ?fx=art (or another) opens on another. The same algorithms as the flower's, in the photo's own space (W x H units,
// the photo drawn as CSS object-fit: cover would). Nothing runs while nothing moves.
import { isLight, onThemeChange } from '../../src/theme.js';
import { cutoutOutline } from '../petal-study/cutout-outline.js';

const W = 400, H = 500;
export const FX = ['art', 'narrative', 'code', 'chaos'];
const smooth = v => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const rand = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const layer = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export function chooseFx() {
  const asked = new URLSearchParams(location.search).get('fx');
  return FX.includes(asked) ? asked : 'chaos';
}

// holder: the box the photo fills (it keeps the <img> for its size and its alt text; the canvas lies over it)
export function portraitFx(img, holder, fx = chooseFx()) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const source = layer(), sx = source.getContext('2d', { willReadFrequently: true });
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  sx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);   // as object-fit: cover, centred
  const rgba = sx.getImageData(0, 0, W, H).data;

  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.className = 'portrait-fx'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt);
  let k = 1, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); k = canvas.clientWidth / W; canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); kick(); };

  const make = { art, narrative, code, chaos };
  let now = 0, last = 0, raf = 0, pointer = null, effect = null;
  // a switch: the last picture fades out over the new one, and a ghost hand shows the new effect once
  const fade = layer(), fc = fade.getContext('2d');
  let fading = 0, ghost = null;
  const GHOST = { art: { at: 0.5, dur: 1.1 }, narrative: { at: 0.45, dur: 1.5 }, code: { at: 0.45, dur: 1.8 } };   // chaos shows itself: it gathers
  function use(next, show) {
    if (effect && show) { fc.clearRect(0, 0, W, H); fc.drawImage(canvas, 0, 0, W, H); fading = reduced ? 0 : 1; }
    fx = next; effect = make[fx](); now = 0; pointer = null;
    canvas.dataset.fx = fx;
    canvas.style.touchAction = fx === 'code' || fx === 'narrative' ? 'none' : 'pan-y';   // dragging and drawing need the finger; the others let the page scroll
    ghost = reduced || !GHOST[fx] ? null : { ...GHOST[fx], prev: null };
    kick();
  }
  // the ghost's way across the photo: in from the left, over the face and shoulder, out to the right
  const way = u => ({ x: W * (0.1 + 0.8 * u), y: H * (0.36 + 0.1 * Math.sin(u * Math.PI * 1.6) + 0.06 * u) });
  function haunt() {
    const u = (now - ghost.at) / ghost.dur;
    if (u < 0) return;
    if (u > 1) { ghost = null; pointer = null; effect.up?.(); return; }
    const q = way(smooth(u)); pointer = q; effect.move?.(q, ghost.prev, { pointerType: 'mouse', buttons: 0 }); ghost.prev = q;
  }
  function frame(t) {
    const dt = Math.min(0.04, (t - (last || t)) / 1000); last = t; now += dt;
    if (ghost) haunt();
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); ctx.clearRect(0, 0, W, H);
    let more = effect.draw(dt);
    if (fading > 0) { fading = Math.max(0, fading - dt / 0.45); ctx.globalAlpha = smooth(fading); ctx.drawImage(fade, 0, 0); ctx.globalAlpha = 1; more = true; }
    if (ghost) more = true;
    raf = more ? requestAnimationFrame(frame) : 0; if (!raf) last = 0;
  }
  use(fx, false);
  holder.append(canvas); holder.classList.add('has-fx');   // only once the effect is ready: until then (or if it fails) the plain photo shows
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  new ResizeObserver(size).observe(canvas); size();
  onThemeChange(() => { effect.theme?.(); kick(); });

  const at = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  const mine = () => { if (ghost) { ghost = null; pointer = null; } };   // a real hand sends the ghost away
  canvas.addEventListener('pointermove', e => { if (!e.isPrimary) return; mine(); const prev = pointer; pointer = at(e); effect.move?.(pointer, prev, e); kick(); });
  canvas.addEventListener('pointerdown', e => { if (!e.isPrimary) return; mine(); pointer = at(e); if (effect.down?.(pointer, e)) canvas.setPointerCapture(e.pointerId); effect.move?.(pointer, null, e); kick(); });
  const off = () => { pointer = null; effect.up?.(); kick(); };
  canvas.addEventListener('pointerup', () => { effect.up?.(); kick(); });
  canvas.addEventListener('pointercancel', off);
  canvas.addEventListener('pointerleave', e => { if (!e.buttons) off(); });   // (while a piece is held, the capture keeps it)
  return { get fx() { return fx; }, set(next) { if (FX.includes(next)) use(next, true); } };

  // ------------------------------------------------------------------ art (study.js: mode 'art')
  // Contiguous patches of the photo, each sampled every 4 units into cells with a colour and a character for its
  // lightness. Brushed, a patch falls and turns, then dissolves into its characters, which drift and fall; after a
  // pause (or once most of it is gone) every patch comes home.
  function art() {
    const seeds = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) seeds.push({ x: (c + 0.5 + (rand(r * 7 + c) - 0.5) * 0.7) * W / 7, y: (r + 0.5 + (rand(r * 7 + c + 99) - 0.5) * 0.7) * H / 9 });   // small patches: a brush takes a little, not the face
    const buckets = seeds.map(() => []), glyphs = '.,:;-=+*#%@';
    for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
      const i = ((y + 2) * W + x + 2) * 4;
      let best = Infinity, index = 0;
      seeds.forEach((q, n) => { const d = (x - q.x) ** 2 + (y - q.y) ** 2 * 1.3; if (d < best) { best = d; index = n; } });
      const lum = (rgba[i] * 0.2126 + rgba[i + 1] * 0.7152 + rgba[i + 2] * 0.0722) / 255;
      buckets[index].push({ x, y, color: `rgb(${rgba[i]},${rgba[i + 1]},${rgba[i + 2]})`, seed: rand(x * 3 + y * 7), codeCell: x % 8 === 0 && y % 12 === 0,
        glyph: glyphs[Math.min(glyphs.length - 1, Math.floor(lum * glyphs.length))] });
    }
    const groups = buckets.filter(b => b.length).map((particles, id) => {
      let x0 = W, y0 = H, x1 = 0, y1 = 0; for (const p of particles) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + 5); y1 = Math.max(y1, p.y + 5); }
      x1 = Math.min(W, x1); y1 = Math.min(H, y1);
      const sprite = layer(Math.ceil(x1 - x0) + 12, Math.ceil(y1 - y0) + 12), c = sprite.getContext('2d');
      for (const p of particles) c.drawImage(source, p.x, p.y, 5, 5, p.x - x0, p.y - y0, 5, 5);   // cells overlap by a unit: no seams
      c.globalAlpha = 0.32; c.font = '12px monospace'; c.textBaseline = 'top';                    // the photo still reads, with a light layer of characters
      for (const p of particles) if (p.codeCell) { c.fillStyle = p.color; c.fillText(p.glyph, p.x - x0, p.y - y0); }
      return { id, particles, sprite, x0, y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, born: null, age: 0, returning: null, drift: (rand(id) - 0.5) * 90, spin: (rand(id + 44) - 0.5) * 1.3 };
    });
    // under the patches the photo stays faintly: where one has fallen the face still shows, never a blank of paper
    const under = layer(), uc = under.getContext('2d');
    uc.filter = 'grayscale(1) blur(1px)'; uc.globalAlpha = 0.5; uc.drawImage(source, 0, 0); uc.filter = 'none';
    let lastTouch = 0, restore = false;
    const release = g => { if (g.born !== null) return; g.born = now; g.age = 0; g.returning = null; lastTouch = now; };
    const home = () => { restore = true; for (const g of groups) if (g.born !== null && g.returning === null) g.returning = now; };
    return {
      move(p, prev, e) {
        if (reduced || restore) return;
        const radius = e.pointerType === 'touch' ? 55 : e.buttons ? 68 : 40;
        groups.filter(g => g.born === null && p.x > g.x0 - radius && p.x < g.x0 + g.sprite.width + radius && p.y > g.y0 - radius && p.y < g.y0 + g.sprite.height + radius
          && g.particles.some(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < radius ** 2)).slice(0, e.buttons ? 4 : 2).forEach(release);
      },
      draw() {
        const out = groups.filter(g => g.born !== null).length;
        if (!restore && out >= groups.length * 0.85) groups.forEach(release);   // the last few follow once most of it is gone
        if (!restore && out && now - lastTouch > 2.6) home();
        if (out) ctx.drawImage(under, 0, 0);
        ctx.font = '12px monospace'; ctx.textBaseline = 'top';
        for (const g of groups) {
          if (g.born === null) { ctx.drawImage(g.sprite, g.x0, g.y0); continue; }
          if (g.returning === null) g.age = now - g.born;
          const age = g.age, back = g.returning === null ? 0 : Math.min((now - g.returning) / 1.8, 1), ease = smooth(back), movement = 1 - ease;
          if (back >= 1) { g.born = null; g.returning = null; ctx.drawImage(g.sprite, g.x0, g.y0); continue; }
          const dx = g.drift * age, dy = 18 * age + 45 * age * age, dissolve = Math.min(Math.max((age - 0.48) / 0.9, 0), 1);
          if (dissolve < 1) {
            ctx.save(); ctx.globalAlpha = 1 - dissolve;
            ctx.translate(g.cx + dx * movement, g.cy + dy * movement); ctx.rotate(g.spin * age * movement);
            ctx.drawImage(g.sprite, g.x0 - g.cx, g.y0 - g.cy); ctx.restore();
          }
          if (dissolve > 0) {
            const spread = Math.max(age - 0.45, 0), visibility = Math.max(0.12, 1 - Math.max(age - 1.7, 0) * 0.19);
            ctx.globalAlpha = dissolve * (visibility + (1 - visibility) * ease);
            for (const p of g.particles) {
              if (!p.codeCell) continue;
              ctx.fillStyle = p.color;
              ctx.fillText(p.glyph, p.x + (dx + (p.seed - 0.5) * spread * 130 + Math.sin(age * 1.2 + p.seed * 20) * spread * 13) * movement, p.y + (dy + spread * spread * (25 + p.seed * 30)) * movement);
            }
            ctx.globalAlpha = 1;
          }
        }
        if (restore && groups.every(g => g.born === null)) restore = false;
        return groups.some(g => g.born !== null);
      },
    };
  }

  // ------------------------------------------------------------------ narrative (pencil-reveal.js)
  // Its own outline, found in the photo (where the light changes sharply), drawn faintly in pencil. A brush lays
  // parallel pencil marks into a mask, and the photograph shows through them; the marks stay.
  function narrative() {
    const hw = W / 2, hh = H / 2, small = layer(hw, hh), sc = small.getContext('2d', { willReadFrequently: true });
    sc.filter = 'blur(0.6px)'; sc.drawImage(source, 0, 0, hw, hh); sc.filter = 'none';   // a little softer first: the outline of a face, not of every hair
    const px = sc.getImageData(0, 0, hw, hh), edges = sc.createImageData(hw, hh);
    const gray = (x, y) => { const i = (y * hw + x) * 4; return px.data[i] * 0.2126 + px.data[i + 1] * 0.7152 + px.data[i + 2] * 0.0722; };
    for (let y = 1; y < hh - 1; y++) for (let x = 1; x < hw - 1; x++) {
      const e = Math.max(0, Math.hypot(gray(x + 1, y) - gray(x - 1, y), gray(x, y + 1) - gray(x, y - 1)) - 14);
      edges.data[(y * hw + x) * 4 + 3] = Math.min(80, e * 0.7);
    }
    const outline = layer(), mask = layer(), painted = layer(), mc = mask.getContext('2d'), pc = painted.getContext('2d');
    const theme = () => {   // the pencil in a darker lead on paper
      const [r, g, b] = isLight() ? [120, 88, 72] : [204, 184, 174];
      for (let i = 0; i < edges.data.length; i += 4) { edges.data[i] = r; edges.data[i + 1] = g; edges.data[i + 2] = b; }
      sc.putImageData(edges, 0, 0); const oc = outline.getContext('2d'); oc.clearRect(0, 0, W, H); oc.drawImage(small, 0, 0, W, H);
    };
    theme();
    let stamps = 0;
    const stamp = (x, y, radius) => {
      const glow = mc.createRadialGradient(x, y, 5, x, y, radius);
      glow.addColorStop(0, 'rgba(255,255,255,.30)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
      mc.fillStyle = glow; mc.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      mc.lineWidth = 1.4; mc.strokeStyle = 'rgba(255,255,255,.55)'; mc.lineCap = 'round';
      for (let i = 0; i < 18; i++) {   // parallel pencil marks, which soften into a whole picture as strokes overlap
        const a = i * 2.39996 + stamps * 0.7, r = Math.sqrt((i + 0.5) / 18) * radius * 0.85, sx2 = x + Math.cos(a) * r, sy2 = y + Math.sin(a) * r;
        mc.beginPath(); mc.moveTo(sx2 - 5, sy2 + 7); mc.lineTo(sx2 + 5, sy2 - 7); mc.stroke();
      }
      stamps++;
    };
    return {
      theme,
      move(p, prev, e) {
        const from = prev || p, radius = e.pointerType === 'touch' ? 55 : 35, steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 5));
        for (let i = 1; i <= steps; i++) stamp(from.x + (p.x - from.x) * i / steps, from.y + (p.y - from.y) * i / steps, radius);
        pc.clearRect(0, 0, W, H); pc.globalCompositeOperation = 'source-over'; pc.drawImage(source, 0, 0);
        pc.globalCompositeOperation = 'destination-in'; pc.drawImage(mask, 0, 0); pc.globalCompositeOperation = 'source-over';
      },
      down: () => true,
      draw() { ctx.drawImage(outline, 0, 0); ctx.drawImage(painted, 0, 0); return false; },
    };
  }

  // ------------------------------------------------------------------ code (collage.js)
  // The photo cut into pieces of paper (nearest of a few loose points), each with its cut edge drawn. Near the
  // pointer they lift and lean away from it; one can be taken and put down elsewhere. The photo shows faintly under.
  function code() {
    const seeds = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) seeds.push({ x: (c + 0.5 + (rand(r * 4 + c + 7) - 0.5) * 0.8) / 4, y: (r + 0.5 + (rand(r * 4 + c + 51) - 0.5) * 0.8) / 5 });
    const buckets = seeds.map(() => []);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let best = Infinity, index = 0;
      for (let n = 0; n < seeds.length; n++) { const dx = x / W - seeds[n].x, dy = (y / H - seeds[n].y) * 1.25, d = dx * dx + dy * dy; if (d < best) { best = d; index = n; } }
      buckets[index].push((y * W + x) * 4);
    }
    const pieces = buckets.filter(b => b.length).map(bucket => {
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (const o of bucket) { const x = o / 4 % W, y = Math.floor(o / 4 / W); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const sprite = layer(x1 - x0 + 1, y1 - y0 + 1), c = sprite.getContext('2d'), cut = c.createImageData(sprite.width, sprite.height);
      for (const o of bucket) { const x = o / 4 % W - x0, y = Math.floor(o / 4 / W) - y0; cut.data.set(rgba.subarray(o, o + 4), (y * sprite.width + x) * 4); }
      c.putImageData(cut, 0, 0);
      return { sprite, outline: cutoutOutline(sprite), alpha: cut.data, x0, y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, x: 0, y: 0, rotation: 0, lift: 0 };
    });
    let order = [...pieces], hover = null, drag = null, grab = null;
    const local = (p, q) => {
      const a = p.rotation - p.lift * 0.012, sc2 = 1 + p.lift * 0.005, x = q.x - p.cx - p.x, y = q.y - p.cy - p.y + p.lift * 4;
      return { x: (x * Math.cos(a) + y * Math.sin(a)) / sc2 + p.cx - p.x0, y: (-x * Math.sin(a) + y * Math.cos(a)) / sc2 + p.cy - p.y0 };
    };
    const hit = q => [...order].reverse().find(p => { const l = local(p, q), x = Math.floor(l.x), y = Math.floor(l.y); return x >= 0 && y >= 0 && x < p.sprite.width && y < p.sprite.height && p.alpha[(y * p.sprite.width + x) * 4 + 3] > 30; }) || null;
    return {
      move(q) {
        if (drag) { drag.x = Math.max(15, Math.min(W - 15, q.x - grab.x)) - drag.cx; drag.y = Math.max(15, Math.min(H - 15, q.y - grab.y)) - drag.cy; return; }
        hover = hit(q);
      },
      down(q) {
        drag = hit(q); hover = drag;
        if (drag) { grab = { x: q.x - drag.cx - drag.x, y: q.y - drag.cy - drag.y }; order = order.filter(p => p !== drag); order.push(drag); }
        return !!drag;
      },
      up() { drag = null; grab = null; if (!pointer) hover = null; },
      draw(dt) {
        ctx.save(); ctx.globalAlpha = 0.12; ctx.drawImage(source, 0, 0); ctx.restore();
        let moving = !!pointer || !!drag;
        const ink = isLight() ? '70,45,30' : '255,250,245';
        for (const p of order) {
          const dx = pointer ? p.cx - pointer.x : 0, dy = pointer ? p.cy - pointer.y : 0, d = Math.hypot(dx, dy), R = W * 0.3;
          const influence = pointer ? Math.pow(Math.max(0, 1 - d / R), 2) : 0;
          const target = p === drag ? 1 : Math.max(influence, p === hover ? 0.65 : 0), ease = 1 - Math.exp(-dt * (target > p.lift ? 7 : 3));
          p.lift = reduced ? 0 : p.lift + (target - p.lift) * ease;
          if (p !== drag) {
            const reach = reduced ? 0 : influence * W * 0.018;
            p.x += (dx / Math.max(d, 1) * reach - p.x) * ease; p.y += (dy / Math.max(d, 1) * reach - influence * W * 0.012 - p.y) * ease;
          }
          p.rotation += ((reduced ? 0 : influence * (dx < 0 ? -0.035 : 0.035)) - p.rotation) * ease;
          if (Math.abs(target - p.lift) > 0.002) moving = true;
          ctx.save(); ctx.translate(p.cx + p.x, p.cy + p.y - p.lift * 4); ctx.rotate(p.rotation - p.lift * 0.012); ctx.scale(1 + p.lift * 0.005, 1 + p.lift * 0.005);
          ctx.translate(p.x0 - p.cx, p.y0 - p.cy); ctx.drawImage(p.sprite, 0, 0);
          ctx.strokeStyle = `rgba(${ink},${0.08 + p.lift * 0.12})`; ctx.lineWidth = 0.35; ctx.lineJoin = 'round'; ctx.stroke(p.outline); ctx.restore();
        }
        return moving;
      },
    };
  }

  // ------------------------------------------------------------------ chaos (chaos-looks.js)
  // The photo as square pixels, which gather out of a small cluster in the middle, row after row, into the whole
  // picture; then the sharp photograph takes over. Moving over it breaks it back into pixels around the pointer and
  // nudges them aside; a click scatters them all, and they spring home.
  function chaos() {
    const CELL = 8, cols = Math.floor(W / CELL), rows = Math.floor(H / CELL), cw = W / cols, ch = H / rows;
    const small = layer(cols, rows), smc = small.getContext('2d', { willReadFrequently: true }); smc.drawImage(source, 0, 0, cols, rows);
    const colour = smc.getImageData(0, 0, cols, rows).data;
    // where they start: a small cluster, in reading order, so each square travels a short, orderly way
    const from = [], R = [W * 0.16, H * 0.15];
    for (let y = -R[1]; y <= R[1]; y += 2.2) for (let x = -R[0]; x <= R[0]; x += 2.2) if ((x / R[0]) ** 2 + (y / R[1]) ** 2 <= 1) from.push({ x: W / 2 + x, y: H * 0.42 + y });
    from.sort((a, b) => a.y - b.y || a.x - b.x);
    const total = cols * rows, cells = [];
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const i = row * cols + col, f = from[Math.floor(i / total * from.length)], j = ((f.y | 0) * W + (f.x | 0)) * 4;
      cells.push({ hx: col * cw, hy: row * ch, sx: f.x, sy: f.y, x: f.x, y: f.y, vx: 0, vy: 0, r: colour[i * 4], g: colour[i * 4 + 1], b: colour[i * 4 + 2], fr: rgba[j], fg: rgba[j + 1], fb: rgba[j + 2], delay: row / rows * 0.5 });
    }
    const top = layer(), tc = top.getContext('2d');
    const FLY = 1.6, SETTLE = 0.5 + FLY, CLEAR = 0.7;
    let lastP = null, stir = 0, stirAt = null, unsettled = true, burst = -9;
    return {
      move(p) {
        const dx = lastP ? p.x - lastP.x : 0, dy = lastP ? p.y - lastP.y : 0, speed = Math.min(Math.hypot(dx, dy), 30);
        lastP = p; if (now - burst > 0.5) stirAt = p; stir = Math.min(1, stir + speed / 30);   // (just after a click the whole picture stays open)
        for (const c of cells) {
          const ex = c.hx + 4 - p.x, ey = c.hy + 4 - p.y, d = Math.hypot(ex, ey);
          if (d > 64 || d < 0.01) continue;
          const push = (1 - d / 64) * speed * 0.5; c.vx += ex / d * push * 10; c.vy += ey / d * push * 10;
        }
      },
      down() {
        stir = 1; stirAt = null; burst = now;
        for (const c of cells) { const a = rand(c.hx * 3 + c.hy + performance.now()) * Math.PI * 2, sp = 120 + rand(c.hy + c.hx) * 240; c.vx += Math.cos(a) * sp; c.vy += Math.sin(a) * sp; }
        return false;
      },
      up() { lastP = null; },
      draw(dt) {
        const t = reduced ? 99 : now;
        unsettled = false;
        for (const c of cells) {
          const f = smooth((t - c.delay) / FLY);
          if (f < 1) { c.x = c.sx + (c.hx - c.sx) * f; c.y = c.sy + (c.hy - c.sy) * f; unsettled = true; }
          else {   // settled squares spring home after a nudge, without wobbling
            c.vx += ((c.hx - c.x) * 30 - c.vx * 11) * dt; c.vy += ((c.hy - c.y) * 30 - c.vy * 11) * dt; c.x += c.vx * dt; c.y += c.vy * dt;
            if (Math.abs(c.vx) + Math.abs(c.vy) > 0.5 || Math.abs(c.x - c.hx) + Math.abs(c.y - c.hy) > 0.2) unsettled = true;
          }
          const sz = (CELL - 1) * (0.55 + 0.45 * smooth(t / 0.5));
          ctx.fillStyle = `rgb(${c.fr + (c.r - c.fr) * f | 0},${c.fg + (c.g - c.fg) * f | 0},${c.fb + (c.b - c.fb) * f | 0})`;
          ctx.fillRect(c.x, c.y, sz, sz);
        }
        // then the sharp photograph, whole, except where the pointer is stirring the pixels
        const clear = reduced ? 1 : smooth((t - SETTLE) / CLEAR);
        stir = Math.max(0, stir - dt * 1.2);
        if (clear > 0) {
          tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, W, H); tc.drawImage(source, 0, 0);
          if (stir > 0.01) {
            tc.globalCompositeOperation = 'destination-out';
            if (stirAt) { const r = 40 + 40 * stir, g = tc.createRadialGradient(stirAt.x, stirAt.y, r * 0.35, stirAt.x, stirAt.y, r); g.addColorStop(0, `rgba(0,0,0,${stir})`); g.addColorStop(1, 'rgba(0,0,0,0)'); tc.fillStyle = g; }
            else tc.fillStyle = `rgba(0,0,0,${stir})`;
            tc.fillRect(0, 0, W, H);
          }
          ctx.save(); ctx.globalAlpha = clear; ctx.drawImage(top, 0, 0); ctx.restore();
        }
        return t < SETTLE + CLEAR + 0.1 || stir > 0.01 || unsettled;
      },
    };
  }
}
