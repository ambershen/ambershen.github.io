// home-v2 copy of ../butterfly-home/house.js. Changes, all marked 'home-v2': house.hatch(n, x, y); a butterfly that leaves is only replaced up to COUNT; and a guide mode 'follow' (carried by the pointer).
// The butterfly house
// Butterflies of the edition fly across a dark wall, and their flight paints
// it: each sheds fibres of its own colours as it goes, and each kind flies,
// and so paints, in its own way. A quiet room to watch; a viewer (the mouse
// for now) is noticed: gentle kinds come to circle them, timid ones veer off,
// and a butterfly that passes close is named.
//
// It runs on its own (no p5): sketch.js supplies the edition (randomGene,
// nextNumber) and the colours (geneColor). Each butterfly's wings are read
// through geneColor once, into a small texture in wing coordinates, and drawn
// as a pair of wings beating in 3D. Its fibres are particles on the GPU,
// drawn as short strokes into a paint buffer that fades slowly; the wings
// also leave a faint ghost of themselves there as they move.
//
// flight.html?cast=100&count=22&fade=0.0035&size=1&wide=1
//   f fullscreen · h hide the names · space pause · = - size · . , width · c projection calibration

// A module version for the portfolio home: createHouse({ canvas, guides, count, ... }).
// Guides are butterflies that stand for a part of the site: they never leave, and can be told to
// fly free, hover about a point, perch on one, or fly off (see setMode).
// Needs species-data.js and sketch.js loaded first as classic scripts (they define the globals).
let CAST = 100, SEED = 1, COUNT = 12, PAINT_FADE = 0.0035;
const TEX = 96, SLOTS = 64, WING_ATLAS = 8 * TEX;          // wing texture size; slots in the atlas (8 x 8 cells of TEX x 2TEX: 768 x 1536)
const PW = 512, PH = 512, ROWS = 4, BATCH = ROWS * PW;  // particle state; four rows of new fibres each frame (a 128-frame ring)

// ---------------------------------------------------------------- how each kind flies
// speed px/s (at 1080 px tall), wingbeats/s, chance of gliding, wander, loops, bob px, size;
// and its brush: a flat brush of bristles side by side, drawn behind it as it flies.
// bristles, brush width px, every how many frames it touches the wall (1 = a continuous stroke,
// more = dabs), how dry it is (0 wet .. 1 broken), paint per touch, and how long a touch lingers
const STYLES = {
  glide:   { speed: 105, hz: 1.7, glide: 0.5,  wobble: 0.25, loop: 0,   bob: 5,  size: 1.35, bristles: 18, brush: 34, every: 1, dry: 0.25, alpha: 0.075, life: 34 },
  flutter: { speed: 78,  hz: 7.0, glide: 0,    wobble: 1.7,  loop: 0,   bob: 4,  size: 0.8,  bristles: 9,  brush: 16, every: 4, dry: 0.15, alpha: 0.16,  life: 22 },
  loop:    { speed: 120, hz: 3.4, glide: 0.15, wobble: 0.45, loop: 1.5, bob: 5,  size: 1.1,  bristles: 14, brush: 26, every: 1, dry: 0.3,  alpha: 0.075, life: 32 },
  drift:   { speed: 48,  hz: 1.8, glide: 0.25, wobble: 0.5,  loop: 0.3, bob: 14, size: 1.0,  bristles: 22, brush: 46, every: 1, dry: 0.55, alpha: 0.035, life: 46 },
  flap:    { speed: 92,  hz: 4.0, glide: 0.25, wobble: 0.8,  loop: 0.4, bob: 7,  size: 1.0,  bristles: 14, brush: 24, every: 1, dry: 0.3,  alpha: 0.075, life: 32 },
};
const KIND_OF_GENUS = {
  Ornithoptera: 'glide', Troides: 'glide', Trogonoptera: 'glide', Morpho: 'glide', Danaus: 'glide', Tirumala: 'glide', Idea: 'drift',
  Papilio: 'loop', Battus: 'loop', Graphium: 'loop', Iphiclides: 'loop', Pachliopta: 'loop', Eurytides: 'loop',
  Parnassius: 'drift', Greta: 'drift', Heliconius: 'drift',
  Polyommatus: 'flutter', Lysandra: 'flutter', Celastrina: 'flutter', Cyaniris: 'flutter', Lycaena: 'flutter', Callophrys: 'flutter',
  Phengaris: 'flutter', Plebejus: 'flutter', Pieris: 'flutter', Anthocharis: 'flutter', Gonepteryx: 'flutter', Colias: 'flutter', Phoebis: 'flutter',
};
const kindOf = g => KIND_OF_GENUS[(g.latin || '').split(' ')[0]] || 'flap';

// ---------------------------------------------------------------- shaders
const COMMON = `#version 300 es
precision highp float;
precision highp int;
uint hashu(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h3(vec3 p) { uvec3 q = uvec3(ivec3(floor(p)) + 4096); return float(hashu(q.x * 73856093U ^ hashu(q.y * 19349663U ^ hashu(q.z * 83492791U))) >> 8) / 16777216.0; }
float vn3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float smooth1(float v) { v = clamp(v, 0.0, 1.0); return v * v * (3.0 - 2.0 * v); }
`;
const TRI_V = `#version 300 es
void main() { vec2 v = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0); }`;

// fibres: drift on a slow curling current; a viewer stirs them
const STEP_F = COMMON + `
uniform sampler2D uS0, uS1, uS2;
uniform float uT, uU;
uniform vec3 uMouse;
layout(location = 0) out vec4 o0;
layout(location = 1) out vec4 o1;
layout(location = 2) out vec4 o2;
void main() {
  ivec2 P = ivec2(gl_FragCoord.xy);
  vec4 s0 = texelFetch(uS0, P, 0), s1 = texelFetch(uS1, P, 0), s2 = texelFetch(uS2, P, 0);
  o1 = s1;
  if (s2.y <= 0.0 || s2.x >= s2.y) { o0 = s0; o2 = s2; return; }
  vec2 p = s0.xy, v = s0.zw;
  vec3 q = vec3(p / (uU * 420.0), uT * 0.05);
  float e = 0.03;
  vec2 curl = vec2(vn3(q + vec3(0.0, e, 0.0)) - vn3(q - vec3(0.0, e, 0.0)), vn3(q - vec3(e, 0.0, 0.0)) - vn3(q + vec3(e, 0.0, 0.0))) / (2.0 * e);
  v = v * 0.96 + curl * 0.0018 * uU;                  // the wet paint creeps a little
  if (uMouse.z > 0.5) {                                  // a viewer: the paint turns slowly around them
    vec2 d = p - uMouse.xy; float r = length(d), R = 260.0 * uU;
    if (r < R && r > 1.0) v += vec2(-d.y, d.x) / r * 0.05 * uU * (1.0 - r / R);
  }
  o0 = vec4(p + v, v);
  o2 = vec4(s2.x + 1.0, s2.yzw);
}`;

// fibres drawn as short strokes along their path, into the paint
const STROKE_V = COMMON + `
uniform sampler2D uS0, uS1, uS2;
uniform vec2 uRes;
uniform float uPd;
out vec4 vCol;
out vec2 vC;
void main() {
  int id = gl_VertexID / 6, corner = gl_VertexID % 6;
  ivec2 P = ivec2(id % ${PW}, id / ${PW});
  vec4 s0 = texelFetch(uS0, P, 0), s1 = texelFetch(uS1, P, 0), s2 = texelFetch(uS2, P, 0);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec4(0.0);
  if (s2.y <= 0.0 || s2.x >= s2.y) return;
  float t = s2.x / s2.y;
  float a = s1.a * smooth1(s2.x / 8.0) * pow(1.0 - t, 1.5);
  if (a < 0.004) return;
  vec2 v = s0.zw, dir = length(v) > 1e-4 ? normalize(v) : vec2(1.0, 0.0);
  float wid = s2.z, len = s2.w + wid * 0.6;           // a dab drawn out along the path: dabs join into streaks
  const vec2 C[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
  vec2 c = C[corner];
  vec2 px = s0.xy + (dir * c.x * len + vec2(-dir.y, dir.x) * c.y * wid) * 0.5;
  gl_Position = vec4(px / uRes * 2.0 - 1.0, 0.0, 1.0);
  gl_Position.y = -gl_Position.y;
  vCol = vec4(s1.rgb, a); vC = c;
}`;
const STROKE_F = `#version 300 es
precision highp float;
in vec4 vCol; in vec2 vC; out vec4 o;
// a dab feathered at its ends and sides, so dabs laid one after another melt into one streak
void main() { float ax = 1.0 - smoothstep(0.35, 1.0, abs(vC.x)), ay = 1.0 - smoothstep(0.25, 1.0, abs(vC.y)); o = vec4(vCol.rgb, min(1.0, vCol.a * 1.7 * ax * ay)); }`;

// the wings: a pair of wings beating in 3D, read from the butterfly's own texture
const WING_V = COMMON + `
uniform vec4 uA[${SLOTS}];   // x, y (CSS px), heading, scale (px per wing unit)
uniform vec4 uC[${SLOTS}];   // x: colour saturation (0 grey .. 1 full)
uniform vec4 uB[${SLOTS}];   // how open the wings are (cos of the fold), slot, brightness, alpha
uniform vec2 uRes;
uniform float uWide;         // how wide the wings are for their height
out vec2 vW;
flat out int vSlot;
flat out vec3 vLook;          // fold, brightness, alpha
flat out float vSat;
void main() {
  int id = gl_VertexID / 12, k = gl_VertexID % 12, corner = k % 6;
  float side = k < 6 ? 1.0 : -1.0;
  vec4 A = uA[id], B = uB[id];
  const vec2 C[6] = vec2[6](vec2(0, 0), vec2(1, 0), vec2(1, 1), vec2(0, 0), vec2(1, 1), vec2(0, 1));
  vec2 w = mix(vec2(0.0, -1.05), vec2(1.2, 1.25), C[corner]);   // wing units: x out from the body, y toward the tail
  vec2 f = vec2(cos(A.z), sin(A.z)), r = vec2(-f.y, f.x);       // facing, and its right hand
  vec2 px = A.xy + (r * side * w.x * B.x * uWide - f * w.y) * A.w;
  gl_Position = vec4(px / uRes * 2.0 - 1.0, 0.0, 1.0);
  gl_Position.y = -gl_Position.y;
  vW = w; vSlot = int(B.y); vLook = B.xzw; vSat = uC[id].x;
}`;
const WING_F = COMMON + `
uniform sampler2D uAtlas, uLobe;
uniform vec4 uRange;
uniform float uTime;
in vec2 vW;
flat in int vSlot;
flat in vec3 vLook;
flat in float vSat;
out vec4 o;
float lobeAt(int row, float th) { float i = clamp(floor((th * 57.29578 + 90.0) * 4.0), 0.0, 720.0); return texelFetch(uLobe, ivec2(int(i), row), 0).r; }
void main() {
  vec2 w = vW;
  // a slender body: head, a wider thorax, a tapering abdomen
  float bw = 0.012 + 0.014 * exp(-pow((w.y + 0.1) / 0.1, 2.0)) + 0.006 * (1.0 - smooth1((w.y - 0.05) / 0.35));
  if (abs(w.x) < bw && w.y > -0.27 && w.y < 0.4) { o = vec4(vec3(0.09, 0.08, 0.07) * vLook.y, vLook.z * 0.9); o.rgb *= o.a; return; }
  float r = length(w), th = atan(w.y, w.x);
  float rf = lobeAt(vSlot * 2, th), rh = lobeAt(vSlot * 2 + 1, th);
  float sf = rf > 0.0 ? r / rf : 9.0, sh = rh > 0.0 ? r / rh : 9.0;
  bool fore = sf < 1.0 || sf < sh;
  float s = fore ? sf : sh;
  if (s > 1.0 || r < 0.03) discard;
  vec2 R = fore ? uRange.xy : uRange.zw;
  float u = clamp((th * 57.29578 - R.x) / (R.y - R.x), 0.005, 0.995), v = clamp(s, 0.005, 0.995);
  vec2 cell = vec2(float(vSlot % 8), float(vSlot / 8));
  vec4 c = texture(uAtlas, vec2(cell.x * ${TEX}.0 + u * ${TEX}.0, cell.y * ${2 * TEX}.0 + (fore ? 0.0 : ${TEX}.0) + v * ${TEX}.0) / vec2(${WING_ATLAS}.0, ${WING_ATLAS * 2}.0));
  // As in the piece itself, the wing is made of fibres streaming out along the veins: fine streaks
  // that flow outward, a stipple of scales, and an edge that feathers out instead of being cut.
  float sl = float(vSlot);
  float fib = vn3(vec3(th * 150.0, r * 7.0 - uTime * 1.4, sl)), fine = vn3(vec3(th * 420.0, r * 22.0 - uTime * 2.2, sl + 7.0));
  float edge = 1.0 - smooth1((s - 0.86 - 0.1 * fine) / 0.08);
  float a = clamp(c.a / 0.6, 0.0, 1.0) * edge * (0.8 + 0.2 * fine) * vLook.z;
  vec3 col = c.rgb * vLook.y * (0.72 + 0.34 * vLook.x) * (0.74 + 0.36 * fib + 0.14 * fine);   // a wing turned up to the light, or away from it
  col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, vSat);
  o = vec4(col * a, a);
}`;

// the wall: the paint, a little soft focus and glow, on black. Or on paper (uLight): there the paint is
// pigment, not light, so it covers the paper by its strength, and pale paint goes down a little grey.
const SHOW_F = `#version 300 es
precision highp float;
uniform sampler2D uPaint, uWings;
uniform vec2 uRes;
uniform float uPd, uSat, uLight, uGlow;   // home-v2: uGlow, how much each butterfly glows
uniform vec3 uPaper;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / (uRes * uPd);
  vec3 c = texture(uPaint, uv).rgb, soft = textureLod(uPaint, uv, 2.5).rgb, glow = textureLod(uPaint, uv, 5.5).rgb;
  vec3 wglow = textureLod(uWings, uv, 2.5).rgb * 0.3 + textureLod(uWings, uv, 4.5).rgb * 0.55;   // each butterfly glows, as the piece does
  vec3 lit = c * 0.95 + soft * 0.1 + glow * 0.07 + wglow * uGlow;
  lit = mix(vec3(dot(lit, vec3(0.2126, 0.7152, 0.0722))), lit, uSat);
  vec3 t = 1.0 - exp(-lit * 1.25);
  float hi = max(t.r, max(t.g, t.b)), lo = min(t.r, min(t.g, t.b));
  float cover = 1.0 - exp(-hi * 2.2), ink = mix(0.55, 1.0, hi > 0.0 ? (hi - lo) / hi : 0.0);
  vec3 paper = mix(uPaper, t / max(hi, 1e-4) * ink, cover);
  o = vec4(mix(t, paper, uLight), 1.0);
}`;

// The picture on the wall: corner-pinned. uH takes a point of the wall (CSS px) to a point of the
// picture (0..1, y down), so the picture lands in any four corners with straight lines kept straight.
// Its edge can be feathered; while calibrating, a grid is laid over it.
const WARP_F = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform mat3 uH;
uniform vec2 uRes;
uniform float uPd, uFeather, uGrid;
out vec4 o;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uPd - gl_FragCoord.y) / uPd;
  vec3 q = uH * vec3(p, 1.0);
  vec2 uv = q.xy / q.z;
  if (q.z <= 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 c = texture(uScene, vec2(uv.x, 1.0 - uv.y)).rgb;
  float e = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
  if (uFeather > 0.0) c *= smoothstep(0.0, uFeather, e);
  if (uGrid > 0.5) {
    vec2 g = uv * vec2(16.0, 9.0), fw = fwidth(g);
    vec2 l = 1.0 - smoothstep(vec2(0.0), fw * 1.2, abs(fract(g + 0.5) - 0.5));
    vec2 fu = fwidth(uv), cc = abs(uv - 0.5);
    float cross = step(cc.x, fu.x * 1.5) * step(cc.y, 0.05) + step(cc.y, fu.y * 1.5) * step(cc.x, 0.028);
    float border = 1.0 - smoothstep(0.0, 3.0 * max(fu.x, fu.y), e);
    c = mix(c, vec3(0.85, 0.92, 1.0), clamp(max(max(l.x, l.y) * 0.4, max(cross, border)), 0.0, 1.0));
  }
  o = vec4(c, 1.0);
}`;

const FADE_F = `#version 300 es
precision highp float;
uniform float uFade; out vec4 o;
void main() { o = vec4(0.0, 0.0, 0.0, uFade); }`;

// ---------------------------------------------------------------- a butterfly's wings, read once
// Each wing through geneColor (sketch.js) into a TEX x TEX texture in wing coordinates (u: across the wing's
// angular span, v: from the body out to the edge), with its outline. The house uploads it to the GPU; cursor.js
// draws it into a picture. Needs sketch.js (geneColor, lobe, FORE0, HIND0 …) on the page.
export { TEX };
export function bakeWings(g) {
  const data = new Uint8Array(TEX * TEX * 2 * 4);
  const keepT = TNOW; BAKING = true; TNOW = 0;
  // its outline: the specimen's own, with its tail, scalloped edge and wing tip
  const shape = [g.shapeF || FORE0, g.shapeH || HIND0].map((T0, wing) => Float32Array.from(T0, (v, i) => {
    const d = i / 4, tip = (d - 55) / 9, tail = (d - 150) / 7;
    return wing === 0 ? v * (1 + g.edge.tip * Math.exp(-tip * tip))
                      : v * (1 - g.edge.scal * (0.5 + 0.5 * Math.cos(d * 0.44))) * (1 + g.edge.tail * Math.exp(-tail * tail));
  }));
  for (let wing = 0; wing < 2; wing++) {
    const fore = wing === 0, T = shape[wing], R = fore ? FORE_RANGE : HIND_RANGE;
    for (let j = 0; j < TEX; j++) {
      const s = (j + 0.5) / TEX;
      for (let i = 0; i < TEX; i++) {
        const th = (R[0] + (i + 0.5) / TEX * (R[1] - R[0])) / 57.29578, r = s * lobe(T, th);
        geneColor(g, s, th, r * Math.cos(th), r * Math.sin(th), fore, 0.375, Math.random(), 0.375);   // a random number per scale: a natural stipple
        const hi = ((H | 0) % 360 + 360) % 360, si = Math.max(0, Math.min(50, (SA / 2) | 0)), li = Math.max(0, Math.min(94, L | 0));
        const key = (hi * 51 + si) * 101 + li;
        let c = RGB_CACHE[key]; if (c < 0) c = RGB_CACHE[key] = pinnedRgb(hi, si, li);
        const q = ((wing * TEX + j) * TEX + i) * 4;
        data[q] = c >> 16; data[q + 1] = (c >> 8) & 255; data[q + 2] = c & 255; data[q + 3] = Math.round(Math.max(0, Math.min(1, A)) * 255);
      }
    }
  }
  TNOW = keepT; BAKING = false;
  return { data, shape };
}
export { kindOf, STYLES };

// ---------------------------------------------------------------- the house
export function createHouse(opts = {}) {
  ({ cast: CAST = 60, seed: SEED = 1 + Math.floor(Math.random() * 1e6), count: COUNT = 12, fade: PAINT_FADE = 0.0035 } = opts);
  const canvas = opts.canvas, look = { size: opts.size || 1, wide: opts.wide || 1 }, guideDefs = opts.guides || [];
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = (vs, fs, names) => {
    const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = { p }; for (const n of names) u[n] = gl.getUniformLocation(p, n); return u;
  };
  const step = program(TRI_V, STEP_F, ['uS0', 'uS1', 'uS2', 'uT', 'uU', 'uMouse']);
  const stroke = program(STROKE_V, STROKE_F, ['uS0', 'uS1', 'uS2', 'uRes', 'uPd']);
  const wing = program(WING_V, WING_F, ['uA', 'uB', 'uRes', 'uAtlas', 'uLobe', 'uRange', 'uTime', 'uWide', 'uC']);
  const show = program(TRI_V, SHOW_F, ['uPaint', 'uWings', 'uRes', 'uPd', 'uSat', 'uLight', 'uPaper', 'uGlow']);
  const fade = program(TRI_V, FADE_F, ['uFade']);
  const warp = program(TRI_V, WARP_F, ['uScene', 'uH', 'uRes', 'uPd', 'uFeather', 'uGrid']);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);

  const tex = (w, h, ifmt, fmt, type, data, filter) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter || gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.LINEAR_MIPMAP_LINEAR ? gl.LINEAR : filter || gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const fbo = texs => {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    texs.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f;
  };
  const bind = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };

  const state = [0, 1].map(() => [0, 1, 2].map(() => tex(PW, PH, gl.RGBA32F, gl.RGBA, gl.FLOAT, new Float32Array(PW * PH * 4))));
  const stateFb = state.map(fbo);
  let at = 0, ring = 0;
  const atlas = tex(WING_ATLAS, WING_ATLAS * 2, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR);
  const lobeData = new Float32Array(721 * SLOTS * 2);
  const lobeTex = tex(721, SLOTS * 2, gl.R32F, gl.RED, gl.FLOAT, lobeData);

  let W = 1, Hh = 1, pd = 1, U = 1, paint = null, glowBuf = null, scene = null;
  const resize = () => {
    pd = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth || window.innerWidth; Hh = canvas.clientHeight || window.innerHeight; U = Math.max(0.6, Math.min(Hh / 1080, W / 1500)) * (opts.unit || 1);
    canvas.width = Math.round(W * pd); canvas.height = Math.round(Hh * pd);
    if (paint) { gl.deleteTexture(paint.tex); gl.deleteFramebuffer(paint.fb); }
    const t = tex(canvas.width, canvas.height, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, gl.LINEAR_MIPMAP_LINEAR);
    paint = { tex: t, fb: fbo([t]) };
    if (glowBuf) { gl.deleteTexture(glowBuf.tex); gl.deleteFramebuffer(glowBuf.fb); }
    const gw = Math.max(2, Math.round(canvas.width / 2)), gh = Math.max(2, Math.round(canvas.height / 2));
    const g2 = tex(gw, gh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR_MIPMAP_LINEAR);
    glowBuf = { tex: g2, fb: fbo([g2]), w: gw, h: gh };   // the butterflies alone, blurred into their own glow
    if (scene) { gl.deleteTexture(scene.tex); gl.deleteFramebuffer(scene.fb); }
    const st0 = tex(canvas.width, canvas.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR);
    scene = { tex: st0, fb: fbo([st0]) };                 // the finished picture, before it is pinned to the wall
    gl.bindFramebuffer(gl.FRAMEBUFFER, paint.fb); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  resize(); window.addEventListener('resize', resize);

  // -------------------------------------------------------------- a butterfly's wings, read once
  const read = bakeWings;
  const upload = ({ data, shape }, slot) => {
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, (slot % 8) * TEX, Math.floor(slot / 8) * 2 * TEX, TEX, 2 * TEX, gl.RGBA, gl.UNSIGNED_BYTE, data);
    lobeData.set(shape[0], slot * 2 * 721); lobeData.set(shape[1], (slot * 2 + 1) * 721);
    gl.bindTexture(gl.TEXTURE_2D, lobeTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, slot * 2, 721, 2, gl.RED, gl.FLOAT, lobeData.subarray(slot * 2 * 721, (slot * 2 + 2) * 721));
  };

  // The cast: CAST numbers of the edition, chosen once. They take turns: when one leaves the
  // wall, the next in line comes in, and after the last the line begins again, so the same
  // butterflies keep coming back. Each is read through geneColor only the first time.
  const cast = [], seen = new Set(), pickR = seeded(SEED);   // (mulberry32, from sketch.js) half single species, half crosses, as on the wall
  for (let t = 0; cast.length < CAST && t < CAST * 20; t++) {
    const n = pickR() < 0.5 ? 1 + Math.floor(pickR() * PURE.length) : PURE.length + 1 + Math.floor(pickR() * CROSSES);
    if (!seen.has(n) && !guideDefs.some(d => d.n === n)) { seen.add(n); cast.push({ n }); }
  }
  for (let i = cast.length - 1; i > 0; i--) { const j = Math.floor(pickR() * (i + 1)); [cast[i], cast[j]] = [cast[j], cast[i]]; }
  let turn = 0;
  const onWall = new Set();
  const nextInLine = () => {
    for (let t = 0; t < cast.length; t++) { const m = cast[turn]; turn = (turn + 1) % cast.length; if (!onWall.has(m)) return m; }
    return cast[0];
  };

  // -------------------------------------------------------------- the butterflies
  const flies = [], free = Array.from({ length: SLOTS }, (_, i) => SLOTS - 1 - i);
  const noise1 = (t, k) => Math.sin(t * 0.73 + k) * 0.6 + Math.sin(t * 1.91 + k * 2.3) * 0.3 + Math.sin(t * 4.1 + k * 5.1) * 0.1;
  // where the others wander: house.region = [x0, x1, y0, y1] as fractions of the screen
  let region = null;
  const inside = () => { const [a, b, c, d] = region || [0.06, 0.94, 0.08, 0.92]; return [W * (a + (b - a) * Math.random()), Hh * (c + (d - c) * Math.random())]; };
  const born = (already, member) => {
    if (!free.length) return;
    const m = member || nextInLine();
    if (!m.g) { m.g = randomGene(m.n); m.tx = read(m.g); }
    onWall.add(m);
    const slot = free.pop(), n = m.n, g = m.g, kind = kindOf(g), st = STYLES[kind], tx = m.tx;
    upload(tx, slot);
    // its brush: bristles side by side, each dipped in the colour of one place along a band across
    // the wing (so the stroke carries the wing's own bands); the bright, colourful places most likely
    const bristles = [], d = tx.data, sRow = 0.35 + 0.45 * Math.random();
    let wash = [0, 0, 0], wn = 0;
    for (let i = 0; i < st.bristles; i++) {
      const o = (i + 0.5) / st.bristles * 2 - 1;
      let best = null, bestScore = -1;
      for (let t = 0; t < 6; t++) {
        const wing = t % 2, u = Math.min(0.97, Math.max(0.03, (o * 0.5 + 0.5) + (Math.random() - 0.5) * 0.25)), s2 = Math.min(0.95, Math.max(0.2, sRow + (Math.random() - 0.5) * 0.4));
        const q = ((wing * TEX + ((s2 * TEX) | 0)) * TEX + ((u * TEX) | 0)) * 4;
        const c = [d[q] / 255, d[q + 1] / 255, d[q + 2] / 255], al = d[q + 3] / 255, mx = Math.max(...c), mn = Math.min(...c);
        const score = al < 0.15 || mx < 0.2 ? -1 : mx * 0.7 + (mx - mn) * 1.3 + Math.random() * 0.15;   // black does not show on a black wall
        if (score > bestScore) { bestScore = score; best = c; }
      }
      if (!best) best = [0.72, 0.7, 0.66];                // a dark wing still paints, in the pale of its scales' sheen
      bristles.push({ o: o + (Math.random() - 0.5) * 0.08, c: best, w: 0.7 + Math.random() * 0.9, seed: Math.random() * 100, dryAt: Math.random(), load: 0.6 + 0.6 * Math.random() });
      wash = wash.map((v, k) => v + best[k]); wn++;
    }
    wash = wash.map(v => v / Math.max(1, wn));
    const z = 0.35 + 0.65 * Math.random();
    let x, y, heading;
    if (already) { [x, y] = inside(); heading = Math.random() * 6.283; }
    else {                                                   // in from an edge
      const e = Math.floor(Math.random() * 4), m = 160 * U;
      x = e === 0 ? -m : e === 1 ? W + m : W * Math.random();
      y = e === 2 ? -m : e === 3 ? Hh + m : Hh * Math.random();
      const [tx0, ty0] = inside(); heading = Math.atan2(ty0 - y, tx0 - x);
    }
    const fly = { m, n, g, kind, st, slot, tx, bristles, wash, z, x, y, heading, target: inside(), phase: Math.random() * 6.283, open: 1, gliding: 0,
                 seed: Math.random() * 100, t: 0, life: 18 + Math.random() * 27, leaving: false, vx: 0, vy: 0, near: 0 };
    flies.push(fly); return fly;
  };
  const guides = guideDefs.map(d => {
    const f = born(true, { n: d.n });
    Object.assign(f, { guide: d, life: Infinity, z: 1, big: d.size || 1.3, mode: d.mode || 'free', anchor: d.anchor || null, sway: Math.random() * 6.283 });
    if (d.at) [f.x, f.y] = d.at(W, Hh);
    return f;
  });
  for (let i = 0; i < COUNT; i++) born(true);

  // -------------------------------------------------------------- the viewer
  // Pointer positions are in the canvas's own CSS pixels.
  let mouse = [0, 0, 0], lastMove = -1e9;
  const toLocal = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const onMove = e => { const [x, y] = toLocal(e); mouse = [x, y, 1]; lastMove = performance.now(); };
  const onLeave = () => { mouse[2] = 0; };
  window.addEventListener('pointermove', onMove);
  document.documentElement.addEventListener('pointerleave', onLeave);
  // which butterfly is under a point: the nearest one in front (guides first when asked)
  const hit = (x, y, { guidesOnly = false, reach = 1 } = {}) => {
    let best = null;
    for (const f of flies) {
      if (f.drawY === undefined || (guidesOnly && !f.guide)) continue;
      const d = Math.hypot(x - f.x, y - f.drawY);
      if (d < f.scale * 0.95 * reach * Math.max(1, look.wide) && (!best || f.z > best.z)) best = f;
    }
    return best;
  };

  // A guide's mode: 'free' flies the wall; 'hover' circles an anchor; 'perch' lands on it,
  // wings slowly opening and closing; 'leave' flies off through the anchor (off screen) and
  // calls onGone.
  const setMode = (f, mode, anchor, onGone) => {
    f.mode = mode; if (anchor) f.anchor = anchor; f.onGone = onGone || null;
    if (mode !== 'perch') f.perched = false;
    if (mode === 'free') f.target = inside();
  };
  const ang = a => ((a + 9.4248) % 6.2832) - 3.1416;
  // -------------------------------------------------------------- new fibres, two rows a frame
  const sp0 = new Float32Array(BATCH * 4), sp1 = new Float32Array(BATCH * 4), sp2 = new Float32Array(BATCH * 4);
  // The brush touches the wall just behind the butterfly, across its path. It presses harder
  // when the butterfly is slow and lightly when it is fast or gliding; it swells and thins a
  // little by itself; and each bristle now and then lifts off, as a dry brush skips.
  const emit = (f, k, frameNo) => {
    const st = f.st;
    if (frameNo % st.every) return k;
    const fx = Math.cos(f.heading), fy = Math.sin(f.heading), px = -fy, py = fx;
    const speed = Math.hypot(f.vx, f.vy) * 60 / (st.speed * U);
    const press = Math.max(0.25, (1.15 - 0.45 * speed) * (0.75 + 0.25 * f.open) * (0.8 + 0.35 * noise1(f.t * 0.5, f.seed + 7)))
                * Math.min(1, f.t * 1.5) * (f.leaving ? 0.8 : 1);
    const width = st.brush * U * (0.6 + 0.4 * f.z) * press * look.size, cx = f.x - fx * f.scale * 0.35, cy = f.y - fy * f.scale * 0.35;
    const dab = Math.hypot(f.vx, f.vy) * st.every * 1.35;   // as long as the step since the last touch, and a little more
    const life = st.life * (0.8 + 0.4 * Math.random());
    const sat = f.guide ? 1 : toneNow.ambient, grey = c => { const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; return c.map(v => l + (v - l) * sat); };
    const wash = grey(f.wash);
    // the wash beneath the bristles: the stroke's body
    if (k < BATCH && Math.max(...f.wash) > 0.2) {
      sp0.set([cx, cy, f.vx * 0.02, f.vy * 0.02], k * 4);
      sp1.set([wash[0], wash[1], wash[2], st.alpha * 0.07], k * 4);
      sp2.set([0, life, width * 0.85, dab], k * 4); k++;
    }
    for (const b of f.bristles) {
      if (k >= BATCH) break;
      const dryNoise = 0.5 + 0.5 * Math.sin(f.t * (2.2 + b.seed % 1.7) + b.seed) * Math.sin(f.t * 0.7 + b.seed * 3.1);
      if (dryNoise < st.dry * b.dryAt * 1.6) continue;                    // lifted off
      const off = b.o * width * 0.5, j = (Math.random() - 0.5) * 0.6 * U;
      sp0.set([cx + px * off + j * px, cy + py * off + j * py, f.vx * 0.02, f.vy * 0.02], k * 4);   // (the velocity also gives the dab its direction)
      const bc = sat < 1 ? grey(b.c) : b.c;
      sp1.set([bc[0], bc[1], bc[2], st.alpha * (0.7 + 0.3 * f.z) * b.load], k * 4);
      sp2.set([0, life, Math.max(0.7, width / st.bristles * 1.05 * b.w), dab], k * 4);   // bristles a little apart, so their streaks show
      k++;
    }
    return k;
  };

  // -------------------------------------------------------------- each frame
  const UA = new Float32Array(SLOTS * 4), UB = new Float32Array(SLOTS * 4), UC = new Float32Array(SLOTS * 4);
  // the colour of the wall and of the butterflies that are not guides: set tone, and it eases there
  const tone = { wall: 1, ambient: 1, dim: 1, light: opts.light ? 1 : 0 }, toneNow = { ...tone };   // light: 0 a black wall .. 1 a wall of paper (house.paper)
  const paper = opts.paper || [0.976, 0.973, 0.961];   // (not A: geneColor reports alpha in A)
  let last = performance.now(), T = 0, frameNo = 0, paused = false, stopped = false, raf = 0;
  const frameCbs = [];

  // how one guide moves this frame, by its mode; returns false when the ambient rules should apply
  const steerGuide = (f, dt, st) => {
    if (f.mode === 'free' || !f.anchor) return false;
    const [ax, ay] = typeof f.anchor === 'function' ? f.anchor() : f.anchor;
    if (f.mode === 'leave') {
      f.target = [ax, ay];
      const turn = ang(Math.atan2(ay - f.y, ax - f.x) - f.heading);
      f.heading += Math.max(-4 * dt, Math.min(4 * dt, turn * dt * 4));
      f.speedMul = Math.min(3.2, (f.speedMul || 1) + dt * 3);
      if (f.x < -260 * U || f.x > W + 260 * U || f.y < -260 * U || f.y > Hh + 260 * U) {
        const cb = f.onGone; f.onGone = null; f.speedMul = 1;
        f.mode = 'free'; [f.x, f.y] = [Math.random() < 0.5 ? -200 * U : W + 200 * U, Hh * Math.random()]; f.target = inside();
        if (cb) cb(f);
      }
      return false;
    }
    if (f.mode === 'follow') {   // home-v2: it IS the point (the pointer): exactly there, every frame, with no easing. It stays upright and does not turn: a pointer, not a flight
      // Coming off a word it does not jump back to the point: it glides there, quickly at first and then catching up
      // fully within about a fifth of a second, after which it is exact again.
      if (f.was !== 'follow') { f.catch = f.was === 'land' ? 0 : 1; f.was = 'follow'; }
      f.catch = Math.min(1, f.catch + dt * 5);
      const k = f.catch >= 1 ? 1 : 1 - Math.exp(-dt * (16 + 70 * f.catch * f.catch));
      const tx = f.x + (ax - f.x) * k, ty = f.y + (ay - f.y) * k;
      const dx = tx - f.x, dy = ty - f.y, sp = Math.hypot(dx, dy) / Math.max(dt, 1e-3);
      f.x = tx; f.y = ty; f.drawY = ty; f.vx = dx / Math.max(dt, 1e-3); f.vy = dy / Math.max(dt, 1e-3);
      f.carry = (f.carry || 0) + (Math.min(1, sp / (700 * U)) - (f.carry || 0)) * Math.min(1, dt * 6);   // how fast it is being carried, smoothed
      f.heading += ang(-Math.PI / 2 - f.heading) * Math.min(1, dt * 12);
      f.fold = Math.cos(0.15);                                                                             // the wings held open and still: a pointer does not flap
      f.speedMul = 1;
      f.paintNow = sp > 160 * U;
      return true;
    }
    if (f.mode === 'land') {   // home-v2: the pointer comes to rest on a word, as on a twig: a quick hop there, then still, upright, wings open
      f.was = 'land';
      const d = Math.hypot(ax - f.x, ay - f.y), k = 1 - Math.exp(-dt * 13);   // an eased glide onto the word (the same at any frame rate), and along it as the mouse moves
      f.x += (ax - f.x) * k; f.y += (ay - f.y) * k; f.drawY = f.y; f.vx = f.vy = 0;
      if (d > 4 * U) f.settle = 0; else f.settle = Math.min(1, (f.settle || 0) + dt * 2.2);
      f.heading += ang(-Math.PI / 2 - f.heading) * Math.min(1, dt * 12);
      f.fold = Math.cos(0.15);                                                                             // still, wings open, as when it is the pointer
      f.speedMul = 1; f.paintNow = false; f.carry = 0;
      return true;
    }
    if (f.mode === 'hover') {
      const R = (f.guide.orbit || 46) * U;
      f.target = [ax + Math.cos(f.t * 0.8 + f.seed) * R, ay + Math.sin(f.t * 1.25 + f.seed) * R * 0.55];
      const d = Math.hypot(f.target[0] - f.x, f.target[1] - f.y);
      f.speedMul = Math.max(0.3, Math.min(1, d / (160 * U)));
      const turn = ang(Math.atan2(f.target[1] - f.y, f.target[0] - f.x) - f.heading);
      f.heading += Math.max(-3 * dt, Math.min(3 * dt, turn * dt * 3));
      return false;
    }
    // perch: fly in, slow, settle on the anchor facing up; then the wings open and close slowly
    const d = Math.hypot(ax - f.x, ay - f.y);
    if (!f.perched) {
      f.target = [ax, ay];
      const turn = ang(Math.atan2(ay - f.y, ax - f.x) - f.heading);
      f.heading += Math.max(-4 * dt, Math.min(4 * dt, turn * dt * (d < 200 * U ? 6 : 2)));
      f.speedMul = Math.max(0.25, Math.min(f.guide.rush || 1.4, d / (180 * U)));   // (guide.rush: hurry there)
      if (f.guide.rush && d < 160 * U) { const k = Math.min(1, dt * 3); f.x += (ax - f.x) * k; f.y += (ay - f.y) * k; }   // close in, no circling
      if (d < 26 * U) { f.perched = true; f.settle = 0; }
      return false;
    }
    f.settle = Math.min(1, (f.settle || 0) + dt * 1.5);
    f.x += (ax - f.x) * Math.min(1, dt * 6); f.y += (ay - f.y) * Math.min(1, dt * 6);
    f.heading += ang(-Math.PI / 2 + Math.sin(f.t * 0.6 + f.sway) * 0.05 - f.heading) * Math.min(1, dt * 5);
    f.vx = f.vy = 0;
    f.phase += 6.2832 * 0.32 * dt;
    // mostly open, now and then closing up over the back
    const flex = Math.pow(0.5 - 0.5 * Math.cos(f.phase), 3);
    f.fold = Math.cos(0.15 + 1.15 * flex * f.settle + (1 - f.settle) * 0.6);
    f.drawY = f.y;
    return true;
  };

  const frame = now => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (paused) dt = 0;
    T += dt; if (dt > 0) frameNo++;
    if (now - lastMove > 4000) mouse[2] = 0;
    for (const key in tone) toneNow[key] += (tone[key] - toneNow[key]) * Math.min(1, dt * 2.2);

    // fly
    sp0.fill(0); sp1.fill(0); sp2.fill(0);
    let k = 0;
    for (let i = flies.length - 1; i >= 0; i--) {
      const f = flies[i], st = f.st, depth = 0.55 + 0.45 * f.z;
      f.t += dt;
      f.scale = 95 * U * st.size * depth * look.size * (f.big || 1);
      if (f.guide && steerGuide(f, dt, st)) {                  // perched: still, and no paint
        if (f.mode === 'follow' && f.paintNow && dt > 0) k = emit({ ...f, st: { ...st, alpha: st.alpha * 0.4, brush: st.brush * 0.32, life: st.life * 0.5 }, vx: f.vx / 60, vy: f.vy / 60 }, k, frameNo);   // home-v2: carried quickly, it leaves a fine, faint line that soon goes
        continue;
      }
      if (!f.leaving && f.t > f.life) { f.leaving = true; const m = 260 * U; f.target = [Math.random() < 0.5 ? -m : W + m, Hh * Math.random()]; }
      if (f.leaving && (f.x < -300 * U || f.x > W + 300 * U || f.y < -300 * U || f.y > Hh + 300 * U)) {
        free.push(f.slot); onWall.delete(f.m); flies.splice(i, 1); if (flies.length < COUNT + guides.length) born(false); continue;   // home-v2: hatched ones are not replaced
      }
      const guided = f.guide && f.mode !== 'free';
      if (!f.leaving && !guided && Math.hypot(f.target[0] - f.x, f.target[1] - f.y) < 140 * U) f.target = inside();
      // steer for the target, with this kind's wander and loops
      let turn = ang(Math.atan2(f.target[1] - f.y, f.target[0] - f.x) - f.heading);
      let speed = st.speed * U * depth * (f.speedMul || 1);
      const md = mouse[2] ? Math.hypot(mouse[0] - f.x, mouse[1] - f.y) : 1e9, near = Math.max(0, 1 - md / (300 * U));
      f.near += (near - f.near) * 0.05;
      if (f.near > 0.01 && !f.leaving && !guided && !(f.guide && opts.guidesIgnoreViewer)) {   // a viewer: gentle kinds circle them, timid ones veer off
        const toward = Math.atan2(mouse[1] - f.y, mouse[0] - f.x);
        if (!f.guide && (f.kind === 'flutter' || f.kind === 'loop')) { const away = ang(toward + Math.PI - f.heading); turn = turn * (1 - f.near) + away * f.near; speed *= 1 + 0.6 * f.near; }
        else { const around = ang(toward + 1.4 - f.heading); turn = turn * (1 - f.near) + around * f.near; speed *= 1 - 0.45 * f.near; }
      }
      if (!guided) f.heading += Math.max(-1.6 * dt, Math.min(1.6 * dt, turn * dt * 1.4));
      f.heading += (noise1(f.t * 0.9, f.seed) * st.wobble * dt + Math.sin(f.t * 1.3 + f.seed) * st.loop * dt * 1.6) * (guided ? 0.3 : 1);
      // the wings: beats, now and then a glide
      if (f.gliding > 0) f.gliding -= dt; else if (Math.random() < st.glide * dt * 0.35) f.gliding = 0.8 + Math.random() * 1.6;
      const beating = f.gliding > 0 ? 0.12 : 1;
      f.open += (beating - f.open) * Math.min(1, dt * 4);
      f.phase += 6.2832 * st.hz * dt * (f.gliding > 0 ? 0.35 : 1);
      const thrust = 1 + 0.45 * Math.max(0, Math.sin(f.phase)) * f.open;
      f.vx = Math.cos(f.heading) * speed * thrust; f.vy = Math.sin(f.heading) * speed * thrust;
      f.x += f.vx * dt; f.y += f.vy * dt;
      // how far the wings are folded now: open as they glide, beating up to nearly closed
      const fold = 0.12 + 1.2 * f.open * (0.5 - 0.5 * Math.cos(f.phase));
      f.fold = Math.cos(fold);
      f.drawY = f.y + st.bob * U * Math.sin(f.phase) * f.open;
      if (f.guide && f.mode !== 'leave' && f.mode !== 'perch') {
        const m = f.scale * 0.85 + 14, [x0, y0, x1, y1] = house.bounds ? house.bounds(f, m) : [m, m + 56, W - m, Hh - m];
        const near = 1.6 * m;
        if (f.mode === 'free' && (f.x < x0 + near || f.x > x1 - near || f.y < y0 + near || f.y > y1 - near)
            && (f.target[0] < x0 || f.target[0] > x1 || f.target[1] < y0 || f.target[1] > y1 || Math.random() < dt))
          f.target = [x0 + (x1 - x0) * (0.2 + 0.6 * Math.random()), y0 + (y1 - y0) * (0.2 + 0.6 * Math.random())];
        if (f.mode === 'free' && (f.target[0] < x0 || f.target[0] > x1 || f.target[1] < y0 || f.target[1] > y1))
          f.target = [Math.min(x1, Math.max(x0, f.target[0])), Math.min(y1, Math.max(y0, f.target[1]))];
        if (x1 > x0) f.x = Math.min(x1, Math.max(x0, f.x));
        if (y1 > y0) { const cy = Math.min(y1, Math.max(y0, f.y)); f.drawY += cy - f.y; f.y = cy; }
      }
      // shed fibres (fewer while the wings are still)
      if (dt > 0 && !(f.guide && f.quiet)) k = emit({ ...f, vx: f.vx / 60, vy: f.vy / 60 }, k, frameNo);   // the brush follows the smooth path, not the bob of each beat
    }
    for (const cb of frameCbs) cb(T, dt);

    // new fibres into the ring
    gl.bindTexture(gl.TEXTURE_2D, state[at][0]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, ring, PW, ROWS, gl.RGBA, gl.FLOAT, sp0);
    gl.bindTexture(gl.TEXTURE_2D, state[at][1]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, ring, PW, ROWS, gl.RGBA, gl.FLOAT, sp1);
    gl.bindTexture(gl.TEXTURE_2D, state[at][2]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, ring, PW, ROWS, gl.RGBA, gl.FLOAT, sp2);
    ring = (ring + ROWS) % PH;

    gl.bindVertexArray(vao);
    // move the fibres
    if (dt > 0) {
      gl.disable(gl.BLEND);
      gl.useProgram(step.p); gl.bindFramebuffer(gl.FRAMEBUFFER, stateFb[1 - at]); gl.viewport(0, 0, PW, PH);
      bind(0, state[at][0], step.uS0); bind(1, state[at][1], step.uS1); bind(2, state[at][2], step.uS2);
      gl.uniform1f(step.uT, T); gl.uniform1f(step.uU, U);
      gl.uniform3f(step.uMouse, mouse[0], mouse[1], mouse[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      at = 1 - at;
    }

    // the order the wings are drawn in: far ones first
    const order = flies.slice().sort((a, b) => a.z - b.z);
    order.forEach((f, i) => {
      const bright = (0.62 + 0.38 * f.z) * Math.min(1, f.t * 0.8) * (f.dim ?? 1) * (f.guide ? 1 : toneNow.dim);
      UC[i * 4] = f.guide ? 1 : toneNow.ambient;
      UA.set([f.x, f.drawY, f.heading, f.scale], i * 4);
      UB.set([f.fold, f.slot, bright, 1], i * 4);
    });
    const drawWings = alpha => {
      gl.useProgram(wing.p);
      for (let i = 0; i < order.length; i++) UB[i * 4 + 3] = alpha;
      gl.uniform4fv(wing.uA, UA); gl.uniform4fv(wing.uB, UB); gl.uniform4fv(wing.uC, UC);
      gl.uniform2f(wing.uRes, W, Hh); gl.uniform1f(wing.uWide, look.wide);
      gl.uniform4f(wing.uRange, FORE_RANGE[0], FORE_RANGE[1], HIND_RANGE[0], HIND_RANGE[1]); gl.uniform1f(wing.uTime, T);
      bind(0, atlas, wing.uAtlas); bind(1, lobeTex, wing.uLobe);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 12 * order.length);
    };

    // paint: fade, the fibres' strokes
    gl.bindFramebuffer(gl.FRAMEBUFFER, paint.fb); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(fade.p); gl.uniform1f(fade.uFade, dt > 0 ? 1 - Math.pow(1 - PAINT_FADE, dt * 60) : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(stroke.p);
    bind(0, state[at][0], stroke.uS0); bind(1, state[at][1], stroke.uS1); bind(2, state[at][2], stroke.uS2);
    gl.uniform2f(stroke.uRes, W, Hh); gl.uniform1f(stroke.uPd, pd);   // fibres live in CSS px
    gl.drawArrays(gl.TRIANGLES, 0, PW * PH * 6);

    // the wall, then the butterflies themselves on top
    gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, paint.tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, glowBuf.fb); gl.viewport(0, 0, glowBuf.w, glowBuf.h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); drawWings(1); gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, glowBuf.tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show.p); bind(0, paint.tex, show.uPaint); bind(1, glowBuf.tex, show.uWings); gl.uniform2f(show.uRes, W, Hh); gl.uniform1f(show.uPd, pd); gl.uniform1f(show.uSat, toneNow.wall); gl.uniform1f(show.uLight, toneNow.light); gl.uniform1f(show.uGlow, opts.glow ?? 1); gl.uniform3f(show.uPaper, paper[0], paper[1], paper[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    drawWings(1);
    gl.disable(gl.BLEND);
  };
  raf = requestAnimationFrame(frame);

  // home-v2: a butterfly by its number, born at a point (a visitor's sketch hatches one). Returns the fly, or null when the wall is full.
  const hatchAt = (n, x, y, o = {}) => {
    const f = born(true, { n }); if (!f) return null;
    Object.assign(f, { x, y, drawY: y, t: 0, z: 1, heading: o.heading ?? -Math.PI / 2, life: o.life || 90, target: inside(), big: o.big || 1.25 });
    return f;
  };
  const house = {
    bounds: null,
    get region() { return region; }, set region(v) { region = v; },
    flies, guides, hit, setMode, look, tone,
    hatch: hatchAt,
    get W() { return W; }, get H() { return Hh; }, get U() { return U; },
    get mouse() { return mouse; },
    onFrame: cb => frameCbs.push(cb),
    pause: v => { paused = v; },
    destroy: () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); },
  };
  return house;
}
