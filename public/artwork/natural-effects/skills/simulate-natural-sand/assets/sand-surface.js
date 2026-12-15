// A thin layer of sand on top of an existing interface, rendered with WebGL. No dependencies.
// MIT, from the Natural Effects study.
//
//   // canvas: position fixed, inset 0, pointer-events none, above the page
//   const sound = createSandSound({ url: 'sounds/pour.mp3', from: 8, to: 15 }); // optional, CC0 file in sounds/
//   const sand = createSandSurface(canvas, { sound });  // canvas sized by CSS
//   const detach = attachPointer(sand, canvas, undefined, { target: window }); // page stays clickable
//   sand.set({ moisture: 0.8, relief: 0.1 });           // or sand.set(SAND_LOOKS.wetBeach)
//
// Strokes push sand aside into rims, which slump if too steep. Where a stroke digs through the
// layer the canvas is transparent and the page underneath shows. Holding sinks deeper. Positions
// and radii are CSS pixels relative to the canvas. An artistic model, not a granular solver.

// Points on the same material, not separate modes: blend between them freely.
export const SAND_LOOKS = {
  // the study: dry, loose dunes under a low sun
  desert: { moisture: 0, relief: 0.5, color: [245, 205, 144], sun: [-0.45, -0.75, 0.4] },
  // flat and dark, with crisp edges; level sand needs a higher sun or it looks dull
  wetBeach: { moisture: 0.8, relief: 0.08, color: [240, 214, 172], sun: [-0.45, -0.6, 0.75] },
  // pale, level and quiet
  zenGarden: { moisture: 0.15, relief: 0, color: [238, 233, 220], sun: [-0.45, -0.6, 0.75] },
};

const SAND_DEFAULTS = {
  moisture: 0,       // 0..1: 0 is dry and slumps; 1 is dark and damp, and holds steep walls
  relief: 0.5,       // 0..1 height of the dunes: 0 is level, 1 is dramatic
  color: [245, 205, 144], // sunlit sand [r, g, b]; shadows are derived from it
  sun: [-0.45, -0.75, 0.4], // direction to the light: right, down, towards the viewer
  layer: 0.25,       // 0..1 how deep the sand lies before the page shows through; 1 never does
  brush: 13,         // fingertip radius
  sound: null,       // createSandSound(...) or any object with the same methods
  maxDpr: 1.5,
  maxGrid: 560,      // cells along the longer side of the height map; grains stay sharp regardless
  seed: 1,           // dune layout, so runs can be compared
  clock: () => performance.now(), // ms; inject for tests
  autoStart: true,   // false: call step() yourself
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const REST = 4;             // seconds of settling after the last touch
const STILL_RADIUS = 3;     // px of wobble that still counts as holding
const STILL_TIME = 150;     // ms inside that radius before the hold deepens
const START_LOAD = 0.08;

function valueNoise(x, y) {
  const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(hash(ix, iy), hash(ix + 1, iy), u), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), u), v);
}

// --- Height map ------------------------------------------------------------
// Displaced sand is tracked against the untouched dune (base), so changing the dunes keeps
// the drawing. Every transfer takes from one cell and gives to another: volume is conserved.
function createField(width, height, viewHeight, settings) {
  const size = width * height;
  const shape = new Float32Array(size), base = new Float32Array(size), rough = new Float32Array(size);
  const pile = new Float32Array(size);      // height above (+) or below (-) the untouched dune
  const disturbed = new Float32Array(size); // only sand that has moved can slump
  let resting = 0, pass = 0;

  const shift = (settings.seed - 1) * 17.3;
  const wander = n => settings.seed === 1 ? 0 : (valueNoise(shift + n * 5.7, n * 3.1) - 0.5) * 0.4;
  const hills = [[0.25, 0.31, 0.38, 0.38, 1.35], [0.78, 0.6, 0.35, 0.43, 1.45], [0.18, 0.95, 0.4, 0.29, 0.6], [0.51, 0.46, 0.26, 0.24, 0.16]]
    .map(([x, y, ...rest], i) => [x + wander(i + 1), y + wander(i + 11), ...rest]);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x, u = x / Math.max(width, viewHeight) + shift, v = y / Math.max(width, viewHeight);
    // Separate rounded hills rather than bands across the screen, quiet enough to draw on.
    let z = valueNoise(u * 3.1 + 4.7, v * 3.1 + 2.3) * 0.1 + valueNoise(u * 5.2 + 11.2, v * 5.2 + 7.8) * 0.025;
    for (const [cx, cy, rx, ry, tall] of hills) {
      const a = (x / width - cx) / rx, b = (y / viewHeight - cy) / ry + 0.22 * a * a;
      z += tall * Math.exp(-(a * a + b * b) * 1.6);
    }
    shape[i] = z;
    rough[i] = valueNoise(x * 0.8, y * 0.8);
  }
  function raise() {
    const tall = settings.relief < 0.5 ? settings.relief * 2 : 1 + (settings.relief - 0.5) * 1.2;
    for (let i = 0; i < size; i++) base[i] = 0.94 + shape[i] * tall;
  }
  raise();

  function touch(x, y, radius, load, amount, dirX = 0, dirY = 0) {
    const r = Math.max(1.5, radius), outer = r * 2.8, depth = 0.13 + clamp(load) * 0.2;
    const moving = dirX || dirY, length = Math.hypot(dirX, dirY) || 1;
    const centre = clamp(Math.round(y), 0, height - 1) * width + clamp(Math.round(x), 0, width - 1);
    const wall = mix(0.3, 0.16, settings.moisture); // damp sand cuts a crisper edge
    const cells = [], weights = [];
    let removed = 0, total = 0;
    for (let py = Math.max(0, Math.floor(y - outer)); py <= Math.min(height - 1, Math.ceil(y + outer)); py++) {
      for (let px = Math.max(0, Math.floor(x - outer)); px <= Math.min(width - 1, Math.ceil(x + outer)); px++) {
        const i = py * width + px, away = Math.hypot(px - x, py - y), d = away / (r * (0.93 + rough[i] * 0.14));
        if (d < 1) {
          // A firm channel with a broad floor and softened shoulders, only ever dug to its depth.
          const edge = clamp((1 - d) / wall), cut = edge * edge * (3 - 2 * edge);
          const take = Math.max(0, pile[i] + depth * cut) * clamp(amount);
          pile[i] -= take; removed += take;
          disturbed[i] = Math.min(1, disturbed[i] + cut * amount);
        } else if (d < 2.8) {
          // Most sand piles at the sides, some is pushed ahead, and more lands downhill.
          const along = ((px - x) * dirX + (py - y) * dirY) / (Math.max(0.001, away) * length);
          const side = moving ? 0.35 + (1 - along * along) * 1.4 + Math.max(0, along) * 0.45 : 1;
          const downhill = clamp(1 + (base[centre] - base[i]) * 5, 0.35, 2.5);
          const weight = Math.exp(-(((d - 1.75) / 0.6) ** 2)) * (0.8 + rough[i] * 0.4) * side * downhill;
          cells.push(i); weights.push(weight); total += weight;
        }
      }
    }
    if (total > 0) for (let k = 0; k < cells.length; k++) {
      pile[cells[k]] += removed * weights[k] / total;
      disturbed[cells[k]] = Math.min(1, disturbed[cells[k]] + weights[k] * 0.1);
    }
    resting = REST;
  }

  // Let slopes steeper than the sand can hold slide downhill. Returns false once at rest.
  function settle(dt) {
    if (resting <= 0) return false;
    resting -= dt;
    const rate = (1 - Math.exp(-Math.min(0.05, dt) * 11)) * 0.22 * mix(1, 0.5, settings.moisture);
    const hold = mix(0.014, 0.11, settings.moisture);
    const slide = (a, b) => {
      // Untouched hills are the resting bed. Only sand that was moved can slump.
      if (Math.max(disturbed[a], disturbed[b]) < 0.015) return;
      const bed = base[a] - base[b], difference = bed + pile[a] - pile[b];
      const excess = Math.abs(difference) - Math.max(hold, Math.abs(bed) * 1.05);
      if (excess <= 0) return;
      const amount = Math.sign(difference) * excess * rate, to = amount > 0 ? b : a;
      pile[a] -= amount; pile[b] += amount;
      disturbed[to] = Math.min(1, disturbed[to] + Math.abs(amount) * 3);
    };
    const reverse = pass++ % 2; // alternate the scan so sand does not drift one way
    for (let j = 0; j < size; j++) {
      const i = reverse ? size - j - 1 : j;
      if (i % width + 1 < width) slide(i, i + 1);
      if (i + width < size) slide(i, i + width);
    }
    return true;
  }
  return {
    width, height, base, pile, touch, settle, raise,
    disturb() { resting = REST; },
    reset() { pile.fill(0); disturbed.fill(0); resting = 0; },
  };
}

// --- Shading ---------------------------------------------------------------
const VERTEX = 'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D terrain; // rg: dune height, b: depth below it, a: pile above it
uniform vec2 grid;
uniform vec2 size;
uniform float share;       // part of the height map that is on screen
uniform float moisture;
uniform float layer;
uniform vec3 sun;
uniform vec3 lit;
// No sine here: sin()-based hashes turn into visible patterns on some phones.
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float duneAt(vec2 p){vec4 t=texture2D(terrain,clamp(p,0.,1.));return (t.r+t.g/255.)*4.;}
float pileAt(vec2 p){vec4 t=texture2D(terrain,clamp(p,0.,1.));return (t.a-t.b)*.5;}
float heightAt(vec2 p){vec4 t=texture2D(terrain,clamp(p,0.,1.));return (t.r+t.g/255.)*4.+(t.a-t.b)*.5;}
void main(){
  vec2 screen=vec2(uv.x,1.-uv.y),p=vec2(screen.x,screen.y*share),pixel=screen*size,cell=1./grid;
  vec3 light=normalize(sun);
  float z=heightAt(p),dune=duneAt(p),pile=pileAt(p);
  vec2 slope=vec2(heightAt(p+vec2(cell.x,0.))-heightAt(p-vec2(cell.x,0.)),heightAt(p+vec2(0.,cell.y))-heightAt(p-vec2(0.,cell.y)));
  vec2 bed=vec2(duneAt(p+vec2(cell.x,0.))-duneAt(p-vec2(cell.x,0.)),duneAt(p+vec2(0.,cell.y))-duneAt(p-vec2(0.,cell.y)));

  // Short shadows from rims and grooves.
  float horizon=0.;
  vec2 toSun=normalize(sun.xy)*cell;
  for(int i=1;i<=5;i++){float reach=float(i)*1.8;horizon=max(horizon,(heightAt(p+toSun*reach)-z)/reach);}
  float shade=exp(-max(0.,horizon-.015)*4.);

  // Broad dune light, with nearby hills shading their lower shoulders.
  vec2 far=cell*9.;
  vec2 broad=vec2(duneAt(p+vec2(far.x,0.))-duneAt(p-vec2(far.x,0.)),duneAt(p+vec2(0.,far.y))-duneAt(p-vec2(0.,far.y)))/18.;
  vec3 duneNormal=normalize(vec3(-(broad*35.+bed*6.)*max(grid.x,grid.y)/560.,1.));
  float sunlight=max(0.,dot(duneNormal,light)),blocked=0.;
  for(int k=1;k<=12;k++){float reach=float(k)*4.;blocked=max(blocked,(duneAt(p+toSun*reach)-dune-reach*.009)/(.12+reach*.018));}
  sunlight*=1.-clamp(blocked,0.,.65);
  vec3 shadow=lit*vec3(.615,.54,.487);
  vec3 color=mix(shadow,lit,smoothstep(.02,.86,sunlight))*mix(.72,1.,shade);
  color*=.985+.025*noise(pixel*.012);

  // Individual mineral grains, fixed to the surface at CSS-pixel scale, with lit facets.
  vec2 at=pixel*.82,home=floor(at),inside=fract(at),delta=vec2(0.),id=vec2(0.);
  float nearest=10.;
  for(int gy=-1;gy<=1;gy++)for(int gx=-1;gx<=1;gx++){
    vec2 next=vec2(float(gx),float(gy)),name=home+next;
    vec2 d=inside-next-vec2(hash(name+3.71),hash(name+51.19));
    if(dot(d,d)<nearest){nearest=dot(d,d);delta=d;id=name;}
  }
  float mineral=hash(id+91.3),radius=mix(.25,.49,hash(id+22.8));
  float body=1.-smoothstep(radius*.5,radius,sqrt(nearest));
  float facet=clamp(dot(delta/radius,normalize(sun.xy)),-1.,1.);
  float contrast=mix(1.,.55,moisture); // water between grains evens them out
  color+=contrast*(facet*body*(.045+.065*sunlight)+(mineral-.5)*.075-(1.-body)*.023)*vec3(1.,.91,.74);
  color-=vec3(.065,.052,.035)*(1.-smoothstep(.015,.055,mineral))*body;
  color+=vec3(.1,.085,.06)*smoothstep(.965,.995,mineral)*body*sunlight;

  // Relief of the drawing itself: sloping walls, a darker floor, and occlusion below the rim.
  vec3 groove=normalize(vec3(-(slope-bed)*20.,1.));
  color*=min(1.,(.3+max(0.,dot(groove,light)))/(.3+light.z));
  color*=1.-smoothstep(.008,.25,-pile)*.1;
  float bowl=0.;
  for(int e=0;e<4;e++){float a=float(e)*1.5707963;bowl+=max(0.,pileAt(p+vec2(cos(a),sin(a))*cell*3.)-pile);}
  color*=exp(-bowl*1.1);

  // Damp sand is darker and richer. A thin film of water lets level areas catch the sky.
  color*=mix(vec3(1.),vec3(.6,.57,.55),moisture);
  float level=exp(-dot(slope,slope)*900.);
  color+=vec3(.75,.85,.95)*moisture*moisture*level*(.05+.08*noise(pixel*.009))*(1.-.8*body*.5);

  color+=(hash(floor(pixel*1.35))-.5)*.038+(noise(pixel*.77)-.5)*.012;
  color*=1.-.075*pow(length(screen-.5),2.);

  // The layer is thin: where a stroke digs through it, the page underneath shows. Single grains
  // straddle the edge, so the opening has a loose, granular border rather than a clean cut.
  float thick=mix(.01,.35,layer*layer),dug=-pile+(mineral-.5)*thick*.35*body;
  float cover=layer>=1.?1.:1.-smoothstep(thick*.35,thick,dug);
  gl_FragColor=vec4(color*cover,cover); // premultiplied
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('This sand surface needs WebGL.');
  let at = {}, bytes = new Uint8Array(0);
  function compile(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function setup() { // runs again if the browser drops and restores the graphics context
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    at = {};
    for (const name of ['grid', 'size', 'share', 'moisture', 'layer', 'sun', 'lit']) at[name] = gl.getUniformLocation(program, name);
  }
  setup();
  return {
    setup,
    draw(field, w, h, share, settings) {
      if (gl.isContextLost()) return;
      const { base, pile } = field;
      if (bytes.length !== base.length * 4) bytes = new Uint8Array(base.length * 4);
      for (let i = 0; i < base.length; i++) {
        // The dune is lit from its untouched height, so rims never throw halos across it.
        const value = Math.round(clamp(base[i], 0, 3.99) / 4 * 65025), k = i * 4;
        bytes[k] = value / 255; bytes[k + 1] = value % 255;
        bytes[k + 2] = clamp(-pile[i] * 2) * 255; bytes[k + 3] = clamp(pile[i] * 2) * 255;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, field.width, field.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.uniform2f(at.grid, field.width, field.height);
      gl.uniform2f(at.size, w, h);
      gl.uniform1f(at.share, share);
      gl.uniform1f(at.moisture, settings.moisture);
      gl.uniform1f(at.layer, clamp(settings.layer));
      gl.uniform3fv(at.sun, settings.sun);
      gl.uniform3fv(at.lit, settings.color.map(v => v / 255));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

// --- Surface ---------------------------------------------------------------
export function createSandSurface(canvas, options = {}) {
  const settings = { ...SAND_DEFAULTS, ...options };
  settings.moisture = clamp(settings.moisture); settings.relief = clamp(settings.relief);
  const renderer = createRenderer(canvas), contacts = new Map();
  let w = 0, h = 0, dpr = 0, fieldH = 0, scale = 1, field = null;
  let dirty = true, last = settings.clock(), raf = 0, destroyed = false;

  function stamp(p, x, y, amount, dx = 0, dy = 0) {
    field.touch(x * scale, y * scale, p.radius * scale, Math.max(p.load, p.pressure), amount, dx, dy);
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
    for (let i = 1; i <= steps; i++) stamp(p, p.x + dx * i / steps, p.y + dy * i / steps, 0.42, dx, dy);
    p.x = x; p.y = y; p.t = now;
    // Holding means staying near one spot, not sending no events: hands and trackers wobble.
    if (Math.hypot(x - p.ax, y - p.ay) > STILL_RADIUS) { p.ax = x; p.ay = y; p.at = now; }
  }
  function end(id) {
    if (contacts.delete(id) && !contacts.size) settings.sound?.quiet();
  }
  const endAll = () => { for (const id of [...contacts.keys()]) end(id); };

  function step() {
    const now = settings.clock(), dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    let fastest = null;
    for (const p of contacts.values()) {
      const moving = now - p.t < 85;
      if (now - p.at > STILL_TIME) { // a longer hold sinks deeper; it is not measured force
        p.load = Math.min(1, p.load + dt * 0.28);
        stamp(p, p.x, p.y, 1 - Math.exp(-dt * 14));
      } else if (moving) {
        p.load = Math.max(START_LOAD, p.load - dt * 1.8);
        if (!fastest || p.speed > fastest.speed) fastest = p;
      }
    }
    settings.sound?.play(fastest ? fastest.speed : 0, fastest ? fastest.radius : 0, fastest ? fastest.x / w : 0.5);
    if (field.settle(dt)) dirty = true;
    if (!dirty) return; // resting sand costs almost nothing
    renderer.draw(field, w, h, h / fieldH, settings);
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
    // drawing. Rotating or a large resize starts with smooth sand.
    const keep = nw === w && nh <= fieldH && nh >= fieldH * 0.6;
    w = nw; h = nh; dpr = nd;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    if (!keep) {
      endAll();
      fieldH = h * 1.15;
      scale = Math.min(1, settings.maxGrid / Math.max(w, h));
      field = createField(Math.max(24, Math.round(w * scale)), Math.max(24, Math.round(fieldH * scale)), h * scale, settings);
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
    /** Change any setting live, e.g. { moisture, relief } from sliders. Drawings are kept. */
    set(values) {
      Object.assign(settings, values);
      settings.moisture = clamp(settings.moisture); settings.relief = clamp(settings.relief);
      field.raise(); field.disturb(); // drier sand may now slump
      dirty = true;
    },
    /** Smooth the sand again. */
    reset() { endAll(); field.reset(); dirty = true; },
    get stats() {
      let deepest = 0, highest = 0, volume = 0;
      for (const v of field.pile) { deepest = Math.max(deepest, -v); highest = Math.max(highest, v); volume += v; }
      return { active: contacts.size, width: w, height: h, deepest, highest, volume };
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
 * Mouse, touch and pen input. choose(event) returns begin() options, e.g. { radius: 43 } for a palm.
 * It is asked again as the pointer moves, so the brush can change mid-drag.
 * options.target: listen there instead (an element or window), for a canvas with pointer-events
 * none over a page. Listeners are passive and nothing is captured, so clicks still reach the page.
 */
export function attachPointer(sand, canvas, choose = () => ({}), { target } = {}) {
  const source = target || canvas, over = source !== canvas;
  const previousTouchAction = canvas.style.touchAction;
  if (!over) canvas.style.touchAction = 'none'; // otherwise a drag scrolls the page
  const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const how = e => ({ pressure: e.pointerType === 'pen' ? e.pressure : 0, ...choose(e) });
  const down = e => {
    if (e.button > 0) return;
    sand.sound?.unlock(); // must run inside the gesture, before anything is awaited
    if (!over) { e.preventDefault(); canvas.setPointerCapture(e.pointerId); }
    sand.begin(e.pointerId, ...at(e), how(e));
  };
  const move = e => {
    if (over && e.pointerType === 'mouse' && !e.buttons) return sand.end(e.pointerId); // released outside the window
    sand.move(e.pointerId, ...at(e), how(e));
  };
  const up = e => {
    if (e.type === 'pointerup') sand.sound?.unlock(); // some phones only allow it on release
    sand.end(e.pointerId);
  };
  const handlers = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, lostpointercapture: up };
  const listen = over ? { passive: true } : undefined;
  for (const [type, fn] of Object.entries(handlers)) source.addEventListener(type, fn, listen);
  return () => {
    for (const [type, fn] of Object.entries(handlers)) source.removeEventListener(type, fn, listen);
    canvas.style.touchAction = previousTouchAction;
  };
}

/**
 * One continuous recording of moving grains that follows speed and brush size, and fades when
 * movement stops. Supply your own licensed file; from and to (seconds) pick a steady stretch,
 * which is levelled and looped without a seam. onState reports 'loading', 'ready', 'muted' or
 * 'error', so a button can show mute or retry.
 */
export function createSandSound({ url, from = 0, to = Infinity, lowpass = 3600, volume = 1, onState = () => {} }) {
  let audio = null, loop = null, loading = null, voice = null, enabled = true;

  async function load() {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Sand sound not found: ${url}`);
    loop = seamless(audio, await audio.decodeAudioData(await response.arrayBuffer()), from, to);
  }
  /** Call from a tap. Safe to repeat; it retries after a failed download. */
  async function unlock() {
    if (!enabled) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    audio ??= new AudioContext();
    if (loop && audio.state === 'running') { onState('ready'); return; }
    const resumed = audio.resume(), silent = audio.createBufferSource();
    silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silent.connect(audio.destination); silent.start();
    if (!loop) { loading ??= load().finally(() => { loading = null; }); onState('loading'); }
    try { await Promise.all([resumed, loading]); onState(enabled ? 'ready' : 'muted'); }
    catch (error) { onState('error', error); }
  }
  /** Called every frame. Speed is px per second; 0 fades to silence. */
  function play(speed, radius, x) {
    if (!enabled || !loop || audio.state !== 'running') return;
    const level = speed > 3 ? Math.min(0.22, 0.022 + speed / 2200) * (radius > 20 ? 1.3 : 1) * volume : 0;
    if (!voice) {
      if (!level) return;
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
      const gain = audio.createGain(), pan = audio.createStereoPanner();
      source.buffer = loop; source.loop = true; gain.gain.value = 0;
      filter.type = 'lowpass'; filter.frequency.value = lowpass;
      source.connect(filter).connect(gain).connect(pan).connect(audio.destination);
      source.start();
      voice = { source, gain, pan };
    }
    voice.gain.gain.setTargetAtTime(level, audio.currentTime, level ? 0.035 : 0.045);
    if (level) voice.pan.pan.setTargetAtTime((x * 2 - 1) * 0.35, audio.currentTime, 0.08);
  }
  const quiet = () => voice?.gain.gain.setTargetAtTime(0, audio.currentTime, 0.025);
  return {
    unlock, play, quiet,
    /** Call from a tap. Returns whether sound is now on. */
    toggle() { enabled = !enabled; if (enabled) unlock(); else { quiet(); onState('muted'); } return enabled; },
    get level() { return voice ? voice.gain.gain.value : 0; },
    destroy() { voice?.source.stop(); voice = null; audio?.close(); },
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
  // Field recordings can be very quiet. Raise them, and soften the rare loud grain.
  const gain = 0.12 / Math.max(1e-4, Math.sqrt(energy / (length * channels)));
  for (let c = 0; c < channels; c++) {
    const data = loop.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = Math.tanh(data[i] * gain);
  }
  return loop;
}
