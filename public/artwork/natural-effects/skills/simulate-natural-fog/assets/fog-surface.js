// Interactive fogged glass on a 2D canvas. No dependencies. MIT, from the Natural Effects study.
//
//   // Over an existing page: the canvas covers it and lets every click through.
//   canvas.style.cssText = 'position:fixed; inset:0; width:100%; height:100%; pointer-events:none';
//   const fog = createFogSurface(canvas);
//   const detach = attachPointer(fog, canvas, undefined, { target: window });
//   fog.set({ mist: 0.8, glow: 0.3 });             // or fog.set(FOG_LOOKS.heavyMist)
//
//   fog.setView(imageOrVideoOrCanvas, { mirror });  // optional: a picture behind the glass
//
// Without a view the canvas is transparent. Two layers the module inserts just before it blur
// the page with CSS backdrop-filter, clipped by a mask-image made from the clearing mask, and
// the veil is drawn on the canvas. All coordinates and radii are CSS pixels relative to the canvas.
// Mist and glow are artistic controls, not a condensation model.

// Points on the same material, not separate modes: blend between them freely.
export const FOG_LOOKS = {
  daylight: { mist: 0.5, glow: 0, tint: null },
  cityGlow: { mist: 0.25, glow: 0.6, tint: [52, 56, 68] },    // bright lights, thin film
  heavyMist: { mist: 0.85, glow: 0.35, tint: [84, 93, 108] },  // soft, thick condensation
};

const FOG_DEFAULTS = {
  mist: 0.5,         // 0..1 condensation: 0 is clean glass, 1 hides almost all detail
  glow: 0,           // 0..1 how strongly light behind the glass bleeds through
  tint: null,        // veil colour [r, g, b]; null = daylight grey. Use a dark one at night
  brush: 7,          // writing radius
  hold: 5,           // seconds a finished gesture stays clear
  fade: 30,          // approximate seconds to fog over again after the hold
  maxDpr: 1.5,
  maxMarks: 6000,    // history bound; older detail is merged beyond this
  seed: 1,           // fog texture seed, so runs can be compared
  clock: () => performance.now(), // ms; inject for tests
  autoStart: true,   // false: call step() yourself
};

const clamp01 = v => Math.min(1, Math.max(0, v));
// Value at mist 0, 0.5 and 1. The middle column is the accepted study look.
const through = (mist, [a, b, c]) => mist < 0.5 ? a + (b - a) * mist * 2 : b + (c - b) * (mist * 2 - 1);
const CELL = 0.75;         // fallback blur: cell size that spreads like a blur of radius 1
const VEIL_SCALE = 4;      // blur at quarter size: same look, far cheaper
const MASK_INTERVAL = 50;  // ms between mask rebuilds while marks recover
const WIPE_ALPHA = 0.3;    // one palm pass leaves a streaky film, a second clears it
const FILM = 0.95;         // clearing leaves a trace of film
const MASK_SCALE = 2;      // overlay: the CSS mask is half size; its edges are soft anyway

function makeLayer(w = 1, h = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, g: c.getContext('2d') };
}

function randomFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cached round brushes, from soft (recovering) to firm (just cleared).
function makeWriteBrushes() {
  return Array.from({ length: 17 }, (_, i) => {
    const { c, g } = makeLayer(64, 64);
    const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, '#fff');
    fill.addColorStop(0.25 + 0.47 * (i / 16), 'rgba(255,255,255,.85)');
    fill.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fill;
    g.fillRect(0, 0, 64, 64);
    return c;
  });
}

// Palm brush: short along the motion (x), long across the hand (y), with fainter lines
// where the gaps between fingers leave condensation behind.
function makeWipeBrush(random) {
  const { c, g } = makeLayer(48, 128);
  const image = g.createImageData(48, 128);
  const fibres = Array.from({ length: 128 }, () => 0.7 + 0.3 * random());
  for (let j = 0; j < 128; j++) for (let i = 0; i < 48; i++) {
    const u = (j + 0.5) / 64 - 1, v = (i + 0.5) / 24 - 1, reach = Math.hypot(u, v);
    const edge = reach >= 1 ? 0 : reach < 0.72 ? 1 : (1 - reach) / 0.28;
    const fingers = 0.4 + 0.6 * Math.pow(Math.abs(Math.sin(u * Math.PI * 2)), 0.35);
    const k = (j * 48 + i) * 4;
    image.data[k] = image.data[k + 1] = image.data[k + 2] = 255;
    image.data[k + 3] = 255 * edge * edge * (3 - 2 * edge) * fingers * fibres[j];
  }
  g.putImageData(image, 0, 0);
  return c;
}

const sourceSize = s => ({
  sw: s.videoWidth || s.naturalWidth || s.width || 0,
  sh: s.videoHeight || s.naturalHeight || s.height || 0,
});

export function createFogSurface(canvas, options = {}) {
  const settings = { ...FOG_DEFAULTS, ...options };
  const ctx = canvas.getContext('2d');
  const random = randomFrom(settings.seed);
  const writeBrushes = makeWriteBrushes(), wipeBrush = makeWipeBrush(random);
  const scene = makeLayer(), veil = makeLayer();
  const bright = makeLayer(), light = makeLayer(), halo = makeLayer(), skin = makeLayer();
  const texture = makeLayer(), mask = makeLayer(), composite = makeLayer();
  const steps = []; // scratch sizes for the fallback blur
  const canFilter = 'filter' in ctx; // Safari may lack canvas filters
  const cover = makeLayer(); // overlay: where fog remains, sent to CSS as mask-image
  const supports = (p, v) => globalThis.CSS?.supports?.(p, v) ?? false;
  const cssMask = supports('mask-image', 'none') || supports('-webkit-mask-image', 'none');

  let w = 1, h = 1, dpr = 1, raf = 0, destroyed = false;
  let view = null, mirror = false;
  let viewDirty = true, maskDirty = true, paintDirty = true, lastMask = -Infinity;
  let coverDirty = true, coverBusy = false, coverVersion = 0, lastCover = -Infinity;
  let wasOverlay = null; // an image that finishes loading later switches modes
  // A gesture holds every mark from contact to release, so a word recovers as one piece.
  let gestures = [], markCount = 0;
  const active = new Map();

  // --- Overlay glass -------------------------------------------------------
  // With no view, the page itself is behind the glass. Two panes placed just under the canvas
  // blur what lies beneath them with backdrop-filter, and a mask-image built from the clearing
  // mask cuts the blur away where the glass was wiped; the canvas clears its own veil.
  // Changing the mask of a pane that has a backdrop-filter makes Chrome drop the blur for a
  // frame, so the new mask always goes on the hidden pane, and the panes swap once it is drawn.
  const overlay = () => !(view && sourceSize(view).sw);
  const css = (el, name, value) => {
    for (const p of [name, '-webkit-' + name]) value ? el.style.setProperty(p, value) : el.style.removeProperty(p);
  };
  let panes = null, front = 0, filter = '';
  const paneUrls = ['', ''];
  function placePanes() {
    if (!panes && canvas.parentNode) {
      panes = [0, 1].map(i => {
        const el = document.createElement('div');
        el.setAttribute('aria-hidden', 'true');
        el.style.cssText = `margin:0;padding:0;border:0;pointer-events:none;opacity:${i === front ? 1 : 0}`;
        css(el, 'mask-size', '100% 100%'); css(el, 'mask-repeat', 'no-repeat');
        css(el, 'backdrop-filter', filter);
        canvas.parentNode.insertBefore(el, canvas); // same stacking level, painted under the canvas
        return el;
      });
    }
    if (!panes) return;
    // Same box as the canvas. A canvas that moves without resizing needs resize-like care.
    const s = getComputedStyle(canvas), box = canvas.getBoundingClientRect(), fixed = s.position === 'fixed';
    for (const el of panes) Object.assign(el.style, {
      display: '', position: fixed ? 'fixed' : 'absolute', zIndex: s.zIndex,
      left: (fixed ? box.left : canvas.offsetLeft) + 'px', top: (fixed ? box.top : canvas.offsetTop) + 'px',
      width: box.width + 'px', height: box.height + 'px',
    });
  }
  function setFilter(value) {
    if (value === filter) return;
    filter = value;
    if (panes) for (const el of panes) css(el, 'backdrop-filter', value);
  }
  function clearGlass() {
    coverVersion++; // ignore masks still being encoded or swapped in
    if (panes) for (const el of panes) el.style.display = 'none';
  }
  const frames = n => new Promise(done => { const tick = () => n-- ? requestAnimationFrame(tick) : done(); tick(); });
  async function showCover(url, version) {
    const back = panes[1 - front];
    css(back, 'mask-image', url && `url("${url}")`);
    if (paneUrls[1 - front]) URL.revokeObjectURL(paneUrls[1 - front]); // hidden, safe to drop
    paneUrls[1 - front] = url;
    await frames(2); // let the hidden pane draw with its new mask first
    if (destroyed || version !== coverVersion || back.style.display === 'none') return;
    back.style.opacity = 1; panes[front].style.opacity = 0;
    front = 1 - front;
  }
  function updateCover(now) {
    coverDirty = false; lastCover = now;
    const version = ++coverVersion;
    if (!panes) return;
    coverBusy = true;
    const done = () => { coverBusy = false; };
    if (!gestures.length) { showCover('', version).then(done); return; } // nothing cleared
    const { c, g } = cover;
    g.globalCompositeOperation = 'copy'; g.globalAlpha = 1;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = FILM;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(mask.c, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // Encode off the main thread, then decode before use.
    c.toBlob(blob => {
      if (!blob) return done();
      const url = URL.createObjectURL(blob), image = new Image();
      image.src = url;
      image.decode().catch(() => {}).then(() => {
        if (destroyed || version !== coverVersion) { URL.revokeObjectURL(url); return done(); }
        showCover(url, version).then(done);
      });
    });
  }

  // --- View and veil -------------------------------------------------------
  const isVideo = () => typeof HTMLVideoElement !== 'undefined' && view instanceof HTMLVideoElement;
  function coverRect() {
    const { sw, sh } = sourceSize(view);
    const s = Math.max(w / sw, h / sh);
    return { x: (w - sw * s) / 2, y: (h - sh * s) / 2, width: sw * s, height: sh * s };
  }
  function blurInto(g, source, gw, gh, radius) {
    if (canFilter) {
      // A blur fades out at the edges, so a slightly stretched copy goes underneath. The copy
      // on top stays true to size: blurred lights must line up with the sharp ones.
      const pad = Math.ceil(radius * 2);
      g.filter = `blur(${radius}px)`;
      g.drawImage(source, -pad, -pad, gw + pad * 2, gh + pad * 2);
      g.drawImage(source, 0, 0, gw, gh);
      g.filter = 'none';
    } else {
      // Halve repeatedly, then enlarge through the same sizes. One big shrink would sample
      // only a few pixels and lose small lights. Unlike reading pixels back, this also works
      // with images from other sites.
      const tw = Math.max(2, gw / (radius * CELL)), th = Math.max(2, gh / (radius * CELL));
      const sizes = [];
      for (let a = source.width, b = source.height; a > tw * 2 || b > th * 2;) {
        a = Math.max(tw, a / 2); b = Math.max(th, b / 2);
        sizes.push([Math.ceil(a), Math.ceil(b)]);
      }
      sizes.push([Math.round(tw), Math.round(th)]);
      let from = source;
      const pass = (index, [a, b]) => {
        const to = steps[index] ??= makeLayer();
        to.c.width = a; to.c.height = b;
        to.g.drawImage(from, 0, 0, a, b);
        from = to.c;
        return to.g;
      };
      sizes.forEach((size, n) => pass(n, size));
      // Average shifted copies on the small grid. Enlarging the raw cells instead turns
      // neighbouring lights into blocks and diagonal streaks. The shifts cancel out.
      const last = sizes.length - 1;
      [[1, 0], [0, 1], [1, 0], [0, 1], [-2, 0], [0, -2]].forEach(([x, y], n) => {
        const before = from, g = pass(last + 1 + n % 2, sizes[last]);
        g.globalAlpha = 0.5; g.drawImage(before, x, y);
      });
      for (let n = sizes.length - 2; n >= 0 && sizes[n][0] < gw; n--) pass(n, sizes[n]);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(from, 0, 0, gw, gh);
    }
  }
  function drawGlass() {
    const mist = clamp01(settings.mist), glow = clamp01(settings.glow);
    // Glow cannot pick out lights in a live page, so it only lets more colour and light
    // through the blur.
    const lift = glow > 0 ? ` saturate(${1 + glow * 1.2}) brightness(${1 + glow * 0.2})` : '';
    // Blur grows slowly at first: around mist 0.2 a page is softened but still readable.
    const blur = 22 * Math.pow(mist, 1.6);
    placePanes();
    setFilter(mist > 0 ? `blur(${blur.toFixed(2)}px)${lift}` : '');
    const v = veil.g, tint = settings.tint ?? [226, 231, 229]; // pale film by default
    v.globalAlpha = 1;
    v.clearRect(0, 0, veil.c.width, veil.c.height);
    v.fillStyle = `rgba(${tint.join(',')},${through(mist, [0, 0.4, 0.84])})`;
    v.fillRect(0, 0, veil.c.width, veil.c.height);
    viewDirty = false; paintDirty = coverDirty = true;
  }
  function drawView() {
    if (overlay()) return drawGlass();
    clearGlass();
    const g = scene.g;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const back = g.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, '#60676b'); back.addColorStop(0.6, '#81898c'); back.addColorStop(1, '#a3aaac');
    g.fillStyle = back;
    g.fillRect(0, 0, w, h);
    if (view && sourceSize(view).sw) {
      const r = coverRect();
      if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
      g.drawImage(view, r.x, r.y, r.width, r.height);
    }

    const live = isVideo(), mist = clamp01(settings.mist), glow = clamp01(settings.glow);
    const v = veil.g, vw = veil.c.width, vh = veil.c.height;
    const blur = through(mist, live ? [5, 18, 28] : [7, 32, 46]) / VEIL_SCALE;
    v.globalAlpha = 1;
    v.clearRect(0, 0, vw, vh);
    blurInto(v, scene.c, vw, vh, blur);
    if (glow > 0) {
      // Pick out the lights before blurring. Multiplying the view by itself favours lamps and
      // signs over dark walls; doing it after the blur would lose small lights entirely.
      const b = bright.g, l = light.g;
      b.imageSmoothingQuality = 'high'; // a coarse shrink would drop small lights
      b.globalCompositeOperation = 'copy'; b.drawImage(scene.c, 0, 0, vw, vh);
      b.globalCompositeOperation = 'multiply'; b.drawImage(scene.c, 0, 0, vw, vh);
      l.clearRect(0, 0, vw, vh);
      blurInto(l, bright.c, vw, vh, blur * 0.7);
      halo.g.globalCompositeOperation = 'copy'; halo.g.imageSmoothingQuality = 'high';
      halo.g.drawImage(light.c, 0, 0, halo.c.width, halo.c.height);
    }
    // Live video keeps a lighter veil, so the viewer can still find themselves in it.
    const tint = settings.tint ?? (live ? [195, 200, 193] : [174, 179, 175]);
    v.fillStyle = `rgba(${tint.join(',')},${through(mist, live ? [0.1, 0.48, 0.8] : [0.14, 0.86, 0.96])})`;
    v.fillRect(0, 0, vw, vh);
    if (glow > 0) {
      v.globalCompositeOperation = 'lighter';
      v.imageSmoothingEnabled = true; v.imageSmoothingQuality = 'high';
      for (let gain = glow * 2.4; gain > 0; gain--) { // alpha stops at 1, so add in passes
        v.globalAlpha = Math.min(1, gain); v.drawImage(light.c, 0, 0);
      }
      v.globalAlpha = glow * 0.8; v.drawImage(halo.c, 0, 0, vw, vh); // wide scatter
      v.globalAlpha = 1; v.globalCompositeOperation = 'source-over';
    }
    viewDirty = false; paintDirty = true;
  }

  // Cloudy moisture and fine grain. It is drawn inside the veil, so it vanishes with the
  // fog and leaves no light spots at low mist.
  function drawTexture() {
    const g = texture.g;
    g.clearRect(0, 0, w, h);
    // Clouds are summed in floating point on a coarse grid, then enlarged. Do not draw them
    // as 65 canvas gradients: browsers dither each one with the same pattern, and the
    // layers add up to a visible woven grid.
    const cw = Math.ceil(w / 8), ch = Math.ceil(h / 8), sum = new Float32Array(cw * ch * 4);
    for (let i = 0; i < 65; i++) {
      const x = random() * w, y = random() * h, r = 30 + random() * Math.min(w, h) * 0.32;
      const [red, green, blue, peak] = i % 3 ? [224, 230, 226, 0.035] : [75, 81, 77, 0.025];
      for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
        const near = 1 - Math.hypot((cx + 0.5) * w / cw - x, (cy + 0.5) * h / ch - y) / r;
        if (near <= 0) continue;
        const alpha = peak * near, k = (cy * cw + cx) * 4; // premultiplied source-over
        sum[k] = red * alpha + sum[k] * (1 - alpha);
        sum[k + 1] = green * alpha + sum[k + 1] * (1 - alpha);
        sum[k + 2] = blue * alpha + sum[k + 2] * (1 - alpha);
        sum[k + 3] = alpha + sum[k + 3] * (1 - alpha);
      }
    }
    const clouds = makeLayer(cw, ch), pixels = clouds.g.createImageData(cw, ch);
    for (let k = 0; k < sum.length; k += 4) {
      const alpha = sum[k + 3] || 1;
      for (let j = 0; j < 3; j++) pixels.data[k + j] = sum[k + j] / alpha;
      pixels.data[k + 3] = sum[k + 3] * 255;
    }
    clouds.g.putImageData(pixels, 0, 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(clouds.c, 0, 0, w, h);
    const noise = makeLayer(w, h), grain = noise.g.createImageData(w, h), d = grain.data;
    for (let i = 0; i < d.length; i += 4) {
      const light = random() > 0.48;
      d[i] = light ? 232 : 72; d[i + 1] = light ? 236 : 79; d[i + 2] = light ? 229 : 75;
      d[i + 3] = Math.floor(random() * 5);
    }
    noise.g.putImageData(grain, 0, 0);
    g.drawImage(noise.c, 0, 0);
    // A skin of beads too small to see one by one. Only thick condensation shows it.
    const fine = new Float32Array(w * h);
    for (let i = 0; i < fine.length; i++) fine[i] = random() - 0.5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, right = x + 1 < w ? i + 1 : i, down = y + 1 < h ? i + w : i;
      const value = fine[i] + (fine[right] + fine[down]) * 0.6, k = i * 4;
      d[k] = value > 0 ? 226 : 24; d[k + 1] = value > 0 ? 232 : 30; d[k + 2] = value > 0 ? 234 : 36;
      d[k + 3] = Math.abs(value) * 30;
    }
    skin.g.putImageData(grain, 0, 0);
    const edge = g.createLinearGradient(0, 0, 0, h);
    edge.addColorStop(0, 'rgba(65,75,70,.22)'); edge.addColorStop(0.12, 'rgba(65,75,70,0)');
    edge.addColorStop(0.8, 'rgba(65,75,70,0)'); edge.addColorStop(1, 'rgba(65,75,70,.28)');
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
  }

  // --- Clearing mask -------------------------------------------------------
  const spacing = m => m.wipe ? Math.max(7, m.r * 0.22) : m.r < 10 ? Math.max(1.5, m.r * 0.6) : 7;
  // clarity(x, y) is 1 for a fresh mark and falls to 0 as it fogs over.
  function stampMark(m, clarity) {
    const g = mask.g, n = Math.max(1, Math.ceil(Math.hypot(m.x - m.px, m.y - m.py) / spacing(m)));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = m.px + (m.x - m.px) * t, y = m.py + (m.y - m.py) * t;
      const c = clarity ? clarity(x, y) : 1;
      if (c <= 0) continue;
      if (m.wipe) {
        g.globalAlpha = WIPE_ALPHA * c;
        g.setTransform(m.cos, m.sin, -m.sin, m.cos, x, y);
        g.drawImage(wipeBrush, -m.r * 0.45, -m.r, m.r * 0.9, m.r * 2);
        g.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        g.globalAlpha = 0.92 * c;
        g.drawImage(writeBrushes[Math.round(c * 16)], x - m.r, y - m.r, m.r * 2, m.r * 2);
      }
    }
    g.globalAlpha = 1;
  }
  const ageOf = (gesture, now) => gesture.released === null ? 0 : (now - gesture.released) / 1000;
  function rebuildMask(now) {
    gestures = gestures.filter(q => ageOf(q, now) <= settings.hold + settings.fade * 1.03);
    markCount = gestures.reduce((n, q) => n + q.marks.length, 0);
    mask.g.clearRect(0, 0, w, h);
    for (const gesture of gestures) {
      const elapsed = ageOf(gesture, now) - settings.hold;
      // Moisture returns unevenly across the glass, easing in and out with no final pop.
      const clarity = elapsed <= 0 ? null : (x, y) => {
        const damp = 0.8 + 0.2 * Math.sin(x * 0.037 + y * 0.019) * Math.cos(y * 0.043);
        const p = Math.min(1, elapsed / Math.max(0.001, settings.fade * (0.78 + damp * 0.24)));
        return 1 - p * p * (3 - 2 * p);
      };
      for (const m of gesture.marks) stampMark(m, clarity);
    }
    maskDirty = false; lastMask = now; paintDirty = coverDirty = true;
  }
  // Halve the detail of stored gestures by joining neighbouring segments end to end.
  function compact() {
    markCount = 0;
    for (const gesture of gestures) {
      const merged = [];
      for (let i = 0; i < gesture.marks.length; i += 2) {
        const a = gesture.marks[i], b = gesture.marks[i + 1];
        merged.push(b ? { ...b, px: a.px, py: a.py } : a);
      }
      gesture.marks = merged;
      markCount += merged.length;
    }
    maskDirty = true;
  }
  function addMark(gesture, m) {
    gesture.marks.push(m);
    stampMark(m, null); // visible at once; no rebuild needed while drawing
    paintDirty = coverDirty = true;
    if (++markCount > settings.maxMarks) compact();
  }

  // --- Contacts ------------------------------------------------------------
  // action 'write' clears a narrow path; 'wipe' clears a broad palm-shaped band.
  function begin(id, x, y, { action = 'write', radius } = {}) {
    end(id);
    const wipe = action === 'wipe', r = radius ?? (wipe ? 90 : settings.brush);
    const gesture = { marks: [], released: null };
    gestures.push(gesture);
    active.set(id, { x, y, r, wipe, t: settings.clock(), dx: 0, dy: 0, gesture });
    // A wipe has no direction yet, so it starts clearing with the first movement.
    if (!wipe) addMark(gesture, { x, y, px: x, py: y, r, wipe });
  }
  function move(id, x, y, { radius } = {}) {
    const p = active.get(id);
    if (!p) return; // never invent a contact: the caller must begin() again
    const now = settings.clock(), distance = Math.hypot(x - p.x, y - p.y);
    if (distance < (p.wipe ? 2 : 1)) return;
    const mark = { x, y, px: p.x, py: p.y, wipe: p.wipe };
    if (p.wipe) {
      // Smooth the direction so tracking noise does not twist the brush.
      const first = !p.dx && !p.dy, keep = first ? 0 : 0.7;
      p.dx = p.dx * keep + (x - p.x) / distance * (1 - keep);
      p.dy = p.dy * keep + (y - p.y) / distance * (1 - keep);
      p.r += ((radius ?? p.r) - p.r) * 0.3;
      const angle = Math.atan2(p.dy, p.dx);
      mark.cos = Math.cos(angle); mark.sin = Math.sin(angle);
    } else {
      // A quicker finger clears a slightly wider path.
      const speed = distance / Math.max(8, now - p.t); // px per ms
      const target = (radius ?? settings.brush) * (0.85 + Math.min(2, speed * 1.5));
      p.r += (target - p.r) * 0.35;
    }
    mark.r = p.r;
    p.x = x; p.y = y; p.t = now;
    addMark(p.gesture, mark);
  }
  function end(id) {
    const p = active.get(id);
    if (!p) return;
    p.gesture.released = settings.clock(); // the whole gesture starts ageing together
    active.delete(id);
  }
  const endAll = () => { for (const id of [...active.keys()]) end(id); };

  // --- Frame ---------------------------------------------------------------
  function paint() {
    const g = composite.g;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.drawImage(veil.c, 0, 0, w, h);
    const mist = clamp01(settings.mist);
    g.globalAlpha = Math.min(1, mist * 2); g.drawImage(texture.c, 0, 0);
    if (mist > 0.5) { g.globalAlpha = mist * 2 - 1; g.drawImage(skin.c, 0, 0); }
    const glass = overlay();
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = FILM;
    g.drawImage(mask.c, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    if (glass) ctx.clearRect(0, 0, w, h); // transparent: the page shows through
    else ctx.drawImage(scene.c, 0, 0, w, h);
    ctx.globalAlpha = Math.min(1, mist / 0.12); // the last thin film fades to truly clean glass
    ctx.drawImage(composite.c, 0, 0, w, h);
    ctx.globalAlpha = 1;
    paintDirty = false;
  }
  function step() {
    const now = settings.clock();
    if (overlay() !== wasOverlay) { wasOverlay = overlay(); viewDirty = true; }
    if (viewDirty || isVideo()) drawView();
    const recovering = gestures.some(q => ageOf(q, now) > settings.hold);
    if (maskDirty || (recovering && now - lastMask >= MASK_INTERVAL)) rebuildMask(now);
    if (paintDirty) paint(); // a still window costs almost nothing
    if (coverDirty && !coverBusy && now - lastCover >= MASK_INTERVAL && overlay() && cssMask && filter) updateCover(now);
  }
  function loop() {
    if (destroyed) return;
    step();
    raf = requestAnimationFrame(loop);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(box.width)), nh = Math.max(1, Math.round(box.height));
    const nd = Math.min(settings.maxDpr, globalThis.devicePixelRatio || 1);
    if (nw === w && nh === h && nd === dpr) return;
    w = nw; h = nh; dpr = nd;
    for (const { c } of [{ c: canvas }, scene]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    for (const { c } of [texture, skin, mask, composite]) { c.width = w; c.height = h; }
    veil.c.width = Math.ceil(w / VEIL_SCALE); veil.c.height = Math.ceil(h / VEIL_SCALE);
    for (const { c } of [bright, light]) { c.width = veil.c.width; c.height = veil.c.height; }
    halo.c.width = Math.max(2, Math.ceil(w / 40)); halo.c.height = Math.max(2, Math.ceil(h / 40));
    cover.c.width = Math.ceil(w / MASK_SCALE); cover.c.height = Math.ceil(h / MASK_SCALE);
    endAll();
    drawTexture();
    viewDirty = maskDirty = true; // marks survive, e.g. when a phone's address bar collapses
    step();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const onHidden = () => { if (document.hidden) endAll(); };
  addEventListener('blur', endAll);
  document.addEventListener('visibilitychange', onHidden);
  resize();
  if (settings.autoStart) loop();

  return {
    begin, move, end, endAll, step,
    /**
     * Optional picture behind the glass: image, video or canvas. Pass it once loaded. Videos
     * refresh every frame. null (the default) puts the fog over the live page instead.
     */
    setView(source, { mirror: flip = false } = {}) { view = source; mirror = flip; viewDirty = true; },
    /** Call after drawing new content into a canvas used as the view. */
    refreshView() { viewDirty = true; },
    /**
     * Map a point in the view's own unmirrored 0..1 coordinates (such as a hand landmark) to
     * surface pixels, using the same crop and mirror as the picture. Do not mirror it yourself.
     */
    toSurface(nx, ny) {
      if (!view || !sourceSize(view).sw) return { x: (mirror ? 1 - nx : nx) * w, y: ny * h };
      const r = coverRect(), x = r.x + nx * r.width;
      return { x: mirror ? w - x : x, y: r.y + ny * r.height };
    },
    /** Change any setting live, e.g. { mist, glow } from sliders. Drawings are kept. */
    set(values) { Object.assign(settings, values); viewDirty = maskDirty = true; },
    /** Fog the whole window again at once. */
    reset() { endAll(); gestures = []; markCount = 0; maskDirty = true; },
    get stats() { return { marks: markCount, gestures: gestures.length, active: active.size, width: w, height: h, overlay: overlay() }; },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      clearGlass();
      panes?.forEach(el => el.remove());
      paneUrls.forEach(url => url && URL.revokeObjectURL(url));
      observer.disconnect();
      removeEventListener('blur', endAll);
      document.removeEventListener('visibilitychange', onHidden);
    },
  };
}

/**
 * Mouse, touch and pen input. choose(event) returns begin() options, e.g. { action: 'wipe' }.
 * It is asked again as the pointer moves, so a modifier key can switch action mid-drag.
 *
 * options.target (an element or window) listens there instead of on the canvas, for a canvas
 * laid over a page with pointer-events: none. Listeners are passive and the page keeps every
 * event: clicks, focus, text selection and scrolling work as before.
 */
export function attachPointer(fog, canvas, choose = () => ({}), { target = canvas } = {}) {
  const own = target === canvas;
  const previousTouchAction = canvas.style.touchAction;
  if (own) canvas.style.touchAction = 'none'; // otherwise a drag scrolls the page
  const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const actions = new Map(), actionOf = options => options.action ?? 'write';
  const down = e => {
    if (e.button > 0) return;
    if (own) { e.preventDefault(); canvas.setPointerCapture(e.pointerId); }
    const options = choose(e);
    actions.set(e.pointerId, actionOf(options));
    fog.begin(e.pointerId, ...at(e), options);
  };
  const move = e => {
    if (!actions.has(e.pointerId)) return;
    const options = choose(e);
    if (actionOf(options) !== actions.get(e.pointerId)) {
      actions.set(e.pointerId, actionOf(options));
      fog.begin(e.pointerId, ...at(e), options); // ends the old stroke first
      return;
    }
    // Coalesced samples keep fast curves round.
    const samples = e.getCoalescedEvents?.() ?? [];
    for (const s of samples.length ? samples : [e]) fog.move(e.pointerId, ...at(s));
  };
  const up = e => { actions.delete(e.pointerId); fog.end(e.pointerId); };
  const handlers = own
    ? { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, lostpointercapture: up }
    : { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
  const listen = own ? undefined : { passive: true };
  for (const [type, fn] of Object.entries(handlers)) target.addEventListener(type, fn, listen);
  // Without capture, a release outside the target would be missed.
  if (!own && target !== globalThis) addEventListener('pointerup', up, { passive: true });
  return () => {
    for (const [type, fn] of Object.entries(handlers)) target.removeEventListener(type, fn, listen);
    if (!own && target !== globalThis) removeEventListener('pointerup', up);
    canvas.style.touchAction = previousTouchAction;
  };
}
