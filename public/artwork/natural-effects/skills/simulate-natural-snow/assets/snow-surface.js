// Interactive powder snow you can press and draw in, rendered with WebGL. No dependencies. MIT, from the
// Natural Effects study.
//
// The snow is a layer over an interface the page already has. The canvas is transparent wherever a
// stroke digs through the layer, so the page underneath shows there, sharp.
//
//   canvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none }
//   const snow = createSnowSurface(canvas, { sound });              // sound is optional
//   attachPointer(snow, canvas, undefined, { target: window });     // clicks still reach the page
//   snow.set({ snowfall: 0.5 });                                    // or snow.set(SNOW_LOOKS.snowyDay)
//
// Strokes dig a trace and holding presses deeper. Snowfall slowly covers both. Positions and radii are
// CSS pixels relative to the canvas. An artistic model, not a measured one.

// Points on the same material, not separate modes: blend between them freely.
export const SNOW_LOOKS = {
  freshPowder: { softness: 0.5, snowfall: 0 }, // the study: still, untouched powder
  snowyDay: { softness: 0.5, snowfall: 0.5 },  // the study with its snowfall on
  blizzard: { softness: 0.9, snowfall: 1 },    // deep and loose, covering tracks quickly
  packed: { softness: 0.1, snowfall: 0 },      // firm, shallow prints
};

const SNOW_DEFAULTS = {
  softness: 0.5,     // 0..1: 0 is packed and barely gives, 1 is deep loose powder
  snowfall: 0,       // 0..1: how many crystals fall, and how fast they cover marks
  layer: 0.35,       // 0..1: how deep the snow is before the page shows through; 1 never shows it
  color: [251, 252, 254], // lit snow [r, g, b]; keep it near white, as blue reads as ice
  sun: [-0.55, -0.72, 0.65], // direction to the light: right, down, towards the viewer
  brush: 13,         // fingertip radius
  sound: null,       // createSnowSound(...) or any object with the same methods
  maxDpr: 1.5,
  maxGrid: 560,      // cells along the longer side of the height map; crystals stay sharp regardless
  seed: 1,           // surface and snowfall, so runs can be compared
  clock: () => performance.now(), // ms; inject for tests
  autoStart: true,   // false: call step() yourself
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const REST = 3;             // seconds of settling after the last touch
const STILL_RADIUS = 3;     // px of wobble that still counts as holding
const STILL_TIME = 150;     // ms inside that radius before the hold deepens
const START_LOAD = 0.08;

// Value at 0, 0.5 and 1. The middle column is the accepted study.
const through = (t, [a, b, c]) => t < 0.5 ? mix(a, b, t * 2) : mix(b, c, t * 2 - 1);

function randomFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function valueNoise(x, y) {
  const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(hash(ix, iy), hash(ix + 1, iy), u), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v);
}

// --- Height map ------------------------------------------------------------
// Pressing packs snow down, so unlike sand its volume is not conserved: only part of what is
// pushed out piles up at the rim. Slumping between cells does conserve height.
function createField(width, height, settings) {
  const size = width * height, longest = Math.max(width, height), shift = (settings.seed - 1) * 17.3;
  const base = new Float32Array(size), rough = new Float32Array(size);
  const pile = new Float32Array(size);   // height above (+) or below (-) the untouched surface
  const packed = new Float32Array(size); // 0 loose crystals, 1 pressed smooth
  let resting = 0, pass = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    base[y * width + x] = 2 + valueNoise(x / longest * 3.1 + 4.7 + shift, y / longest * 3.1 + 2.3) * 0.09;
    rough[y * width + x] = valueNoise(x * 0.7, y * 0.7);
  }

  function touch(x, y, radius, load, amount) {
    const r = Math.max(2, radius) * (1 + load * 0.22), outer = r * 1.9, cells = [], weights = [];
    const depth = (0.14 + clamp(load) * 0.96) * through(settings.softness, [0.25, 1, 1.5]);
    const loose = through(settings.softness, [0.12, 0.28, 0.4]);
    let spill = 0, total = 0;
    for (let py = Math.max(0, Math.floor(y - outer)); py <= Math.min(height - 1, Math.ceil(y + outer)); py++) {
      for (let px = Math.max(0, Math.floor(x - outer)); px <= Math.min(width - 1, Math.ceil(x + outer)); px++) {
        const i = py * width + px, d = Math.hypot(px - x, py - y) / (r * (0.95 + rough[i] * 0.1));
        if (d < 1) {
          const take = Math.max(0, pile[i] + depth * (1 - d * d) ** 1.1) * clamp(amount);
          pile[i] -= take; spill += take * loose;
          packed[i] = Math.min(1, packed[i] + take * 1.3);
        } else if (d < 1.9) {
          const weight = Math.exp(-(((d - 1.18) / 0.28) ** 2)) * (0.5 + rough[i]);
          cells.push(i); weights.push(weight); total += weight;
        }
      }
    }
    if (total > 0) for (let k = 0; k < cells.length; k++) pile[cells[k]] += spill * weights[k] / total;
    resting = REST;
  }

  // Let edges steeper than snow can hold slump. Returns false once at rest.
  function settle(dt) {
    if (resting <= 0) return false;
    resting -= dt;
    const rate = (1 - Math.exp(-Math.min(0.05, dt) * 14)) * 0.22, hold = 0.1;
    const slide = (a, b) => {
      const difference = base[a] + pile[a] - base[b] - pile[b], excess = Math.abs(difference) - hold;
      if (excess <= 0) return;
      const amount = Math.sign(difference) * excess * rate;
      pile[a] -= amount; pile[b] += amount;
    };
    const reverse = pass++ % 2; // alternate the scan so snow does not drift one way
    for (let j = 0; j < size; j++) {
      const i = reverse ? size - j - 1 : j;
      if (i % width + 1 < width) slide(i, i + 1);
      if (i + width < size) slide(i, i + width);
    }
    return true;
  }
  // Fresh snow returns the surface to level. It does not build up above it.
  function cover(dt, rate) {
    const keep = Math.exp(-dt * rate);
    for (let i = 0; i < size; i++) { pile[i] *= keep; packed[i] *= keep; }
  }
  function land(x, y, radius) {
    for (let py = Math.max(0, Math.floor(y - radius)); py <= Math.min(height - 1, Math.ceil(y + radius)); py++) {
      for (let px = Math.max(0, Math.floor(x - radius)); px <= Math.min(width - 1, Math.ceil(x + radius)); px++) {
        const i = py * width + px, weight = Math.max(0, 1 - Math.hypot(px - x, py - y) / radius);
        if (pile[i] < 0) pile[i] *= 1 - 0.06 * weight;
        packed[i] *= 1 - 0.08 * weight;
      }
    }
  }
  return {
    width, height, base, pile, packed, touch, settle, cover, land,
    reset() { pile.fill(0); packed.fill(0); resting = 0; },
  };
}

// --- Shading ---------------------------------------------------------------
const VERTEX = 'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D terrain;  // rg: height, b: how packed, a: how far dug below the surface
uniform sampler2D crystals; // repeating tile of scattered crystals
uniform vec2 grid;
uniform vec2 size;
uniform float share;        // part of the height map that is on screen
uniform float tile;
uniform float softness;
uniform float layer;        // depth at which the page shows through
uniform vec3 sun;
uniform vec3 lit;
// No sine here: sin()-based hashes turn into visible patterns on some phones.
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float heightAt(vec2 p){vec4 t=texture2D(terrain,clamp(p,0.,1.));return (t.r+t.g/255.)*4.;}
void main(){
  vec2 screen=vec2(uv.x,1.-uv.y),p=vec2(screen.x,screen.y*share),pixel=screen*size,cell=1./grid;
  vec3 light=normalize(sun);
  float z=heightAt(p),pressed=texture2D(terrain,p).b;
  // Only the real surface bends the light. Fine noise in the normal looks embossed and icy.
  vec2 slope=vec2(heightAt(p+vec2(cell.x,0.))-heightAt(p-vec2(cell.x,0.)),heightAt(p+vec2(0.,cell.y))-heightAt(p-vec2(0.,cell.y)));
  vec3 normal=normalize(vec3(-slope*5.5,1.));
  float horizon=0.;
  for(int i=1;i<=5;i++){float reach=float(i)*1.8;horizon=max(horizon,(heightAt(p+normalize(sun.xy)*cell*reach)-z)/reach);}
  float shade=exp(-max(0.,horizon-.015)*2.2);
  float ambient=.86+.2*max(0.,dot(normal,light));
  vec3 color=lit*ambient*mix(.88,1.,shade);

  // Soft powder flecks with small gaps between them, fewer where the snow is packed.
  vec2 at=pixel*.48,home=floor(at),inside=fract(at);
  float powder=0.,pores=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 next=vec2(float(i),float(j)),id=home+next;
    vec2 d=inside-next-vec2(hash(id+17.3),hash(id+83.7));
    float radius=mix(.18,.48,hash(id+41.9));
    powder=max(powder,1.-smoothstep(radius*.15,radius,length(d*vec2(1.,mix(.7,1.5,hash(id+9.))))));
    pores=max(pores,(1.-smoothstep(.03,.16,length(d+vec2(.23,.19))))*.4);
  }
  color+=(1.-pressed*.45)*(powder*.036-vec3(.045,.035,.023)*pores+(hash(floor(pixel*1.35))-.5)*.027);

  // Crystals belong to the surface: pressing hides them and fresh snow brings them back.
  vec4 crystal=texture2D(crystals,pixel/tile);
  float intact=(1.-smoothstep(.02,.85,pressed))*mix(.55,1.,min(1.,softness*2.));
  float cover=mix(.18,.65,intact);
  color=color*(1.-crystal.a*cover)+crystal.rgb*lit*ambient*cover;

  // Packed snow stays white, with slight cool shading rather than blue ice.
  color=mix(color,color*vec3(.975,.983,.99),pressed*.45);
  color*=1.-.075*pow(length(screen-.5),2.);
  // Dug through the layer: the page underneath shows. Premultiplied, so the rim fades cleanly.
  float dug=texture2D(terrain,p).a*2.,opaque=1.-smoothstep(layer*.45,layer,dug);
  gl_FragColor=vec4(color*opaque,opaque);
}`;

// Falling crystals: one quad each, cut from a strip of three drawings. The -1 keeps branches crisp.
const FLAKE_VERTEX = `
attribute vec2 position;attribute vec3 look;varying vec3 vLook;
void main(){vLook=look;gl_Position=vec4(position,0.,1.);}`;
const FLAKE_FRAGMENT = `
precision mediump float;
varying vec3 vLook;uniform sampler2D flakes;
void main(){gl_FragColor=texture2D(flakes,vLook.xy,-1.)*vLook.z;}`;

// Six arms with two pairs of side branches each, pale with a thin cool edge so that they
// can be seen against white. The three drawings differ in where they branch.
function drawFlakes() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 512; c.height = 128;
  g.lineCap = g.lineJoin = 'round';
  [13, 16, 11].forEach((near, n) => {
    const arms = new Path2D();
    for (let k = 0; k < 6; k++) {
      const arm = new Path2D(`M0 0V-27M0-${near}l-7-6M0-${near}l7-6M0-22l-4-4M0-22l4-4`);
      arms.addPath(arm, new DOMMatrix().rotate(k * 60));
    }
    g.setTransform(2, 0, 0, 2, 64 + n * 128, 64);
    g.strokeStyle = '#8fa8b9'; g.lineWidth = 2.5; g.stroke(arms);
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.35; g.stroke(arms);
  });
  return c;
}

const TILE = 640; // CSS px before the resting crystals repeat; 1024 texture px
// Two depths of small crystals at random places and angles, wrapped so the tile has no seam.
function drawCrystals(random) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = 1024;
  g.lineCap = g.lineJoin = 'round';
  for (const [area, small, range, edge, edgeWidth, core, width] of [
    [14, 0.8, 1.7, 'rgba(208,217,223,.10)', 1.1, 'rgba(255,255,255,.82)', 0.8],
    [68, 1.8, 2.6, 'rgba(191,204,212,.14)', 1.4, 'rgba(255,255,255,.92)', 1],
  ]) for (let n = TILE * TILE / area; n > 0; n--) {
    const x = random() * TILE, y = random() * TILE, r = small + random() * range, turn = random() * 6.28;
    const xs = x < 6 ? [x, x + TILE] : x > TILE - 6 ? [x, x - TILE] : [x];
    const ys = y < 6 ? [y, y + TILE] : y > TILE - 6 ? [y, y - TILE] : [y];
    for (const cx of xs) for (const cy of ys) {
      g.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        const a = turn + arm * Math.PI / 3, s = Math.sin(a) * r, k = Math.cos(a) * r;
        const to = (u, v) => [(cx + u * k - v * s) * 1.6, (cy + u * s + v * k) * 1.6];
        g.moveTo(cx * 1.6, cy * 1.6); g.lineTo(...to(0, -1));
        g.moveTo(...to(-0.25, -0.77)); g.lineTo(...to(0, -0.52)); g.lineTo(...to(0.25, -0.77));
      }
      g.strokeStyle = edge; g.lineWidth = edgeWidth * 1.6; g.stroke();
      g.strokeStyle = core; g.lineWidth = width * 1.6; g.stroke();
    }
  }
  return c;
}

function createRenderer(canvas, random) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('This snow surface needs WebGL.');
  const crystalImage = drawCrystals(random), flakeImage = drawFlakes();
  let surface, flying, triangle, quads, terrain, bytes = new Uint8Array(0);
  function link(vertex, fragment, names) {
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program));
    return { program, at: Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)])) };
  }
  function image(unit, wrap, source) {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, source === flakeImage ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (source === flakeImage) gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }
  function setup() { // runs again if the browser drops and restores the graphics context
    surface = link(VERTEX, FRAGMENT, ['terrain', 'crystals', 'grid', 'size', 'share', 'tile', 'softness', 'layer', 'sun', 'lit']);
    flying = link(FLAKE_VERTEX, FLAKE_FRAGMENT, ['flakes']);
    triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    quads = gl.createBuffer();
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); // or crystals get dark fringes
    image(1, gl.REPEAT, crystalImage);
    image(2, gl.CLAMP_TO_EDGE, flakeImage);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    terrain = image(0, gl.CLAMP_TO_EDGE, null);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  setup();
  function drawFlying(flakes, w, h, now) {
    const data = new Float32Array(flakes.length * 30);
    let n = 0;
    for (const f of flakes) {
      // Fade in overhead, shrink while falling, then melt into the surface.
      const r = f.radius * (0.65 + f.z * 0.75), alpha = Math.min(1, (1 - f.z) * 9) * Math.min(1, f.z * 12) * 0.95;
      const cos = Math.cos(f.angle) * r, sin = Math.sin(f.angle) * r, flutter = 0.9 + 0.1 * Math.sin(now / 1400 + f.phase);
      for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) {
        const x = f.x + u * cos - v * flutter * sin, y = f.y + u * sin + v * flutter * cos;
        data.set([x / w * 2 - 1, 1 - y / h * 2, (f.shape + (u + 1) / 2) / 4, (v + 1) / 2, alpha], n);
        n += 5;
      }
    }
    gl.useProgram(flying.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quads);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const position = gl.getAttribLocation(flying.program, 'position'), look = gl.getAttribLocation(flying.program, 'look');
    gl.enableVertexAttribArray(position); gl.enableVertexAttribArray(look);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(look, 3, gl.FLOAT, false, 20, 8);
    gl.uniform1i(flying.at.flakes, 2);
    gl.enable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLES, 0, flakes.length * 6);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(position); gl.disableVertexAttribArray(look);
  }
  return {
    setup,
    draw(field, w, h, share, settings, flakes, now) {
      if (gl.isContextLost()) return;
      const { base, pile, packed } = field, { program, at } = surface;
      if (bytes.length !== base.length * 4) bytes = new Uint8Array(base.length * 4);
      for (let i = 0; i < base.length; i++) {
        const value = Math.round(clamp(base[i] + pile[i], 0, 3.99) / 4 * 65025), k = i * 4;
        bytes[k] = value / 255; bytes[k + 1] = value % 255; bytes[k + 2] = packed[i] * 255;
        bytes[k + 3] = clamp(-pile[i] / 2) * 255; // depth dug, for the see-through layer
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, terrain);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, field.width, field.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
      const position = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(at.terrain, 0); gl.uniform1i(at.crystals, 1);
      gl.uniform2f(at.grid, field.width, field.height);
      gl.uniform2f(at.size, w, h);
      gl.uniform1f(at.share, share); gl.uniform1f(at.tile, TILE);
      gl.uniform1f(at.softness, settings.softness);
      // layer 0..1 becomes a depth; 1 is bottomless, as in the original opaque study.
      gl.uniform1f(at.layer, settings.layer >= 1 ? 1e6 : 0.08 / (1 - settings.layer));
      gl.uniform3fv(at.sun, settings.sun);
      gl.uniform3fv(at.lit, settings.color.map(v => v / 255));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(position);
      if (flakes.length) drawFlying(flakes, w, h, now);
    },
  };
}

// --- Surface ---------------------------------------------------------------
export function createSnowSurface(canvas, options = {}) {
  const settings = { ...SNOW_DEFAULTS, ...options };
  settings.softness = clamp(settings.softness); settings.snowfall = clamp(settings.snowfall); settings.layer = clamp(settings.layer);
  const random = randomFrom(settings.seed);
  const renderer = createRenderer(canvas, random), contacts = new Map(), flakes = [];
  let w = 0, h = 0, dpr = 0, fieldH = 0, scale = 1, field = null;
  let dirty = true, last = settings.clock(), raf = 0, destroyed = false;

  function stamp(p, x, y, amount) {
    field.touch(x * scale, y * scale, p.radius * scale, Math.max(p.load, p.pressure), amount);
    dirty = true;
  }
  function begin(id, x, y, { radius = settings.brush, pressure = 0 } = {}) {
    end(id);
    const t = settings.clock();
    const p = { x, y, radius, pressure, load: START_LOAD, speed: 0, t, ax: x, ay: y, at: t };
    contacts.set(id, p);
    stamp(p, x, y, 0.45);
  }
  function move(id, x, y, { radius, pressure = 0 } = {}) {
    const p = contacts.get(id);
    if (!p) return; // never invent a contact: the caller must begin() again
    p.pressure = pressure; p.radius = radius ?? p.radius;
    const dx = x - p.x, dy = y - p.y, length = Math.hypot(dx, dy), now = settings.clock();
    if (length <= 0.7) return; // keep the old point, so very slow strokes still add up
    p.speed = Math.min(1800, length / Math.max(8, now - p.t) * 1000);
    const steps = Math.ceil(length / Math.max(2, p.radius * 0.22));
    for (let i = 1; i <= steps; i++) stamp(p, p.x + dx * i / steps, p.y + dy * i / steps, 0.42);
    p.x = x; p.y = y; p.t = now;
    // Holding means staying near one spot, not sending no events: hands and trackers wobble.
    if (Math.hypot(x - p.ax, y - p.ay) > STILL_RADIUS) { p.ax = x; p.ay = y; p.at = now; }
  }
  function end(id) {
    if (contacts.delete(id) && !contacts.size) settings.sound?.quiet();
  }
  const endAll = () => { for (const id of [...contacts.keys()]) end(id); };

  // Height (z) is separate from the position on screen: the view looks down on the snow.
  function newFlake(anywhere) {
    return {
      x: random() * w, y: random() * h, z: anywhere ? random() : 1, speed: 0.1 + random() * 0.1,
      radius: 7 + random() * 6, phase: random() * 6.28, angle: random() * 6.28,
      spin: (random() - 0.5) * 0.65, shape: Math.floor(random() * 3),
    };
  }
  function snowing(now, dt) {
    const wanted = Math.round(settings.snowfall ** 2 * 360 * clamp(Math.sqrt(w * h / 1.3e6), 0.5, 1.4));
    const starting = !flakes.length;
    while (flakes.length < wanted) flakes.push(newFlake(starting));
    flakes.length = wanted; // fewer flakes when the snowfall is turned down
    if (!wanted) return;
    field.cover(dt, 0.15 * settings.snowfall);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.z -= dt * f.speed; f.angle += dt * f.spin;
      f.y += dt * (9 + f.speed * 45 + Math.sin(now / 1700 + f.phase) * 3);
      f.x += dt * (3 + Math.sin(now / 1400 + f.phase) * 9);
      const landed = f.z <= 0;
      if (landed) field.land(f.x * scale, f.y * scale, 2.5);
      if (landed || f.y > h + 10 || f.x > w + 10 || f.x < -10) flakes[i] = newFlake(false);
    }
    dirty = true;
  }
  function step() {
    const now = settings.clock(), dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    let fastest = null, pressing = null;
    for (const p of contacts.values()) {
      const moving = now - p.t < 85;
      if (now - p.at > STILL_TIME) { // a longer hold presses deeper; it is not measured force
        if (p.load < 1 && (!pressing || p.radius > pressing.radius)) pressing = p;
        p.load = Math.min(1, p.load + dt * 0.5);
        stamp(p, p.x, p.y, 1 - Math.exp(-dt * 14));
      } else if (moving) {
        p.load = Math.max(START_LOAD, p.load - dt * 1.8);
        if (!fastest || p.speed > fastest.speed) fastest = p;
      }
    }
    settings.sound?.play({
      speed: fastest?.speed ?? 0, radius: (fastest ?? pressing)?.radius ?? 0, pressing: !!pressing,
      x: (fastest ?? pressing ?? { x: w / 2 }).x / w,
    });
    snowing(now, dt);
    if (field.settle(dt)) dirty = true;
    if (!dirty) return; // still snow costs almost nothing
    renderer.draw(field, w, h, h / fieldH, settings, flakes, now);
    dirty = false;
  }
  function loop() {
    if (destroyed) return;
    step();
    raf = requestAnimationFrame(loop);
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(box.width)), nh = Math.max(1, Math.round(box.height));
    const nd = Math.min(settings.maxDpr, globalThis.devicePixelRatio || 1, 1800 / Math.max(nw, nh));
    if (nw === w && nh === h && nd === dpr) return;
    // The map is a little taller than the window, so a phone's address bar collapsing keeps the
    // drawing. Rotating or a large resize starts with fresh snow.
    const keep = nw === w && nh <= fieldH && nh >= fieldH * 0.6;
    if (!keep) for (const f of flakes) { f.x *= nw / w; f.y *= nh / h; } // spread them over the new size
    w = nw; h = nh; dpr = nd;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    if (!keep) {
      endAll();
      fieldH = h * 1.15;
      scale = Math.min(1, settings.maxGrid / Math.max(w, h));
      field = createField(Math.max(24, Math.round(w * scale)), Math.max(24, Math.round(fieldH * scale)), settings);
    }
    dirty = true;
    step();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const onHidden = () => { if (document.hidden) endAll(); };
  const onLost = e => { e.preventDefault(); endAll(); };
  const onRestored = () => { renderer.setup(); dirty = true; };
  addEventListener('blur', endAll);
  document.addEventListener('visibilitychange', onHidden);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  resize();
  if (settings.autoStart) loop();

  return {
    begin, move, end, endAll, step,
    get sound() { return settings.sound; },
    /** Change any setting live, e.g. { softness, snowfall, layer } from sliders. Prints are kept. */
    set(values) {
      Object.assign(settings, values);
      settings.softness = clamp(settings.softness); settings.snowfall = clamp(settings.snowfall); settings.layer = clamp(settings.layer);
      dirty = true;
    },
    /** Fresh, untouched snow. */
    reset() { endAll(); field.reset(); dirty = true; },
    get stats() {
      let deepest = 0, highest = 0, load = 0;
      for (const v of field.pile) { deepest = Math.max(deepest, -v); highest = Math.max(highest, v); }
      for (const p of contacts.values()) load = Math.max(load, p.load);
      return { active: contacts.size, width: w, height: h, deepest, highest, load, flakes: flakes.length };
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      removeEventListener('blur', endAll);
      document.removeEventListener('visibilitychange', onHidden);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      settings.sound?.quiet();
    },
  };
}

/**
 * Mouse, touch and pen input. choose(event) returns begin() options, e.g. { radius: 43 } for a palm,
 * or null to leave that press alone (over a control panel, say). It is asked again as the pointer
 * moves, so the brush can change mid-drag.
 *
 * options.target: listen on this element or window instead of the canvas. Use it when the snow lies
 * over an interface and the canvas has pointer-events: none. Listeners are then passive and never
 * capture or prevent anything, so a click on a button underneath still reaches the button.
 */
export function attachPointer(snow, canvas, choose = () => ({}), { target = canvas } = {}) {
  const own = target === canvas, previousTouchAction = canvas.style.touchAction;
  if (own) canvas.style.touchAction = 'none'; // otherwise a drag scrolls the page
  const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const how = e => { const chosen = choose(e); return chosen && { pressure: e.pointerType === 'pen' ? e.pressure : 0, ...chosen }; };
  const down = e => {
    if (e.button > 0) return;
    const options = how(e);
    if (!options) return;
    if (own) { e.preventDefault(); canvas.setPointerCapture(e.pointerId); }
    snow.sound?.unlock(); // must run inside the gesture, before anything is awaited
    snow.begin(e.pointerId, ...at(e), options);
  };
  const move = e => { const options = how(e); if (options) snow.move(e.pointerId, ...at(e), options); };
  const up = e => {
    if (e.type === 'pointerup') snow.sound?.unlock(); // some phones only allow it on release
    snow.end(e.pointerId);
  };
  const handlers = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
  if (own) handlers.lostpointercapture = up;
  const listen = own ? false : { passive: true };
  for (const [type, fn] of Object.entries(handlers)) target.addEventListener(type, fn, listen);
  return () => {
    for (const [type, fn] of Object.entries(handlers)) target.removeEventListener(type, fn, listen);
    if (own) canvas.style.touchAction = previousTouchAction;
  };
}

/**
 * Two recordings: a soft swish that follows movement, and a crunch heard only while a held print
 * deepens. Supply your own licensed files as { url, from, to }, where from and to (seconds) pick a
 * steady stretch; each is levelled and looped without a seam. onState reports 'loading', 'ready',
 * 'muted' or 'error', so a button can show mute or retry.
 */
export function createSnowSound({ swish, crunch, volume = 1, onState = () => {} }) {
  let audio = null, loading = null, enabled = true;
  const layers = [{ ...swish, lowpass: 2600 }, { ...crunch, lowpass: 3200, restart: true }]
    .map(layer => ({ ...layer, loop: null, voice: null, level: 0, silentSince: -1 }));
  const loaded = () => layers.every(layer => layer.loop);

  async function load(layer) {
    if (layer.loop) return;
    const response = await fetch(layer.url);
    if (!response.ok) throw new Error(`Snow sound not found: ${layer.url}`);
    layer.loop = seamless(audio, await audio.decodeAudioData(await response.arrayBuffer()), layer.from ?? 0, layer.to ?? Infinity);
  }
  /** Call from a tap. Safe to repeat; it retries after a failed download. */
  async function unlock() {
    if (!enabled) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    audio ??= new AudioContext();
    if (loaded() && audio.state === 'running') { onState('ready'); return; }
    const resumed = audio.resume(), silent = audio.createBufferSource();
    silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silent.connect(audio.destination); silent.start();
    if (!loaded()) { loading ??= Promise.all(layers.map(load)).finally(() => { loading = null; }); onState('loading'); }
    try { await Promise.all([resumed, loading]); onState(enabled ? 'ready' : 'muted'); }
    catch (error) { onState('error', error); }
  }
  function setLevel(layer, level, x) {
    const now = audio.currentTime;
    if (!level && layer.level) layer.silentSince = now;
    // Each new press opens on a fresh crunch. Slow tracing flickers between moving and
    // pressing, so only a real pause counts as a new press.
    const again = layer.restart && !layer.level && now - layer.silentSince > 0.3;
    if (level && (!layer.voice || again)) {
      if (layer.voice) { layer.voice.gain.gain.setTargetAtTime(0, now, 0.015); layer.voice.source.stop(now + 0.1); }
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
      const gain = audio.createGain(), pan = audio.createStereoPanner();
      source.buffer = layer.loop; source.loop = true; gain.gain.value = 0;
      filter.type = 'lowpass'; filter.frequency.value = layer.lowpass;
      source.connect(filter).connect(gain).connect(pan).connect(audio.destination);
      source.onended = () => pan.disconnect();
      source.start();
      layer.voice = { source, gain, pan };
    }
    layer.level = level;
    layer.voice?.gain.gain.setTargetAtTime(level, now, level ? 0.035 : 0.045);
    if (level) layer.voice.pan.pan.setTargetAtTime((x * 2 - 1) * 0.35, now, 0.08);
  }
  /** Called every frame. Speed is px per second. */
  function play({ speed, radius, pressing, x }) {
    if (!enabled || !loaded() || audio.state !== 'running') return;
    const broad = radius > 20;
    setLevel(layers[0], speed > 3 ? Math.min(0.26, 0.02 + speed / 2600) * (broad ? 1.2 : 1) * volume : 0, x);
    setLevel(layers[1], pressing ? (broad ? 0.25 : 0.2) * volume : 0, x);
  }
  const quiet = () => { if (audio) for (const layer of layers) setLevel(layer, 0, 0.5); };
  return {
    unlock, play, quiet,
    /** Call from a tap. Returns whether sound is now on. */
    toggle() { enabled = !enabled; if (enabled) unlock(); else { quiet(); onState('muted'); } return enabled; },
    get levels() { return layers.map(layer => layer.voice?.gain.gain.value ?? 0); },
    destroy() { for (const layer of layers) layer.voice?.source.stop(); audio?.close(); },
  };
}

// Cut a stretch into a loop whose end crossfades into its start, at a consistent loudness.
function seamless(audio, recording, from, to) {
  const rate = recording.sampleRate, channels = recording.numberOfChannels;
  const start = Math.min(Math.round(from * rate), recording.length - 1), end = Math.min(recording.length, Math.round(to * rate));
  const fade = Math.min(Math.round(0.12 * rate), Math.floor((end - start) / 4)), length = end - start - fade;
  const loop = audio.createBuffer(channels, length, rate);
  let energy = 0;
  for (let c = 0; c < channels; c++) {
    const input = recording.getChannelData(c), output = loop.getChannelData(c);
    for (let i = 0; i < length; i++) {
      output[i] = i < fade ? input[start + length + i] * (1 - i / fade) + input[start + i] * (i / fade) : input[start + i];
      energy += output[i] ** 2;
    }
  }
  // Field recordings can be very quiet. Raise them, and soften the rare loud crunch.
  const gain = 0.12 / Math.max(1e-4, Math.sqrt(energy / (length * channels)));
  for (let c = 0; c < channels; c++) {
    const data = loop.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = Math.tanh(data[i] * gain);
  }
  return loop;
}
