// Interactive water seen from above, rendered with WebGL. No dependencies. MIT, from the Natural Effects study.
//
// The water lies on top of an existing interface: the canvas covers the page, lets clicks through,
// and draws only what water adds (ripples, wakes, moving light, a tint), so the page is the floor.
//
//   canvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none }
//   const sound = createWaterSound({ entry: 'sounds/entry.mp3', flow: 'sounds/flow.mp3' }); // optional, CC0 files in sounds/
//   const water = createWaterSurface(canvas, { sound });  // canvas sized by CSS
//   const detach = attachPointer(water, canvas, undefined, { target: window }); // mouse, touch, pen
//   water.set({ chop: 0.8, depth: 0.7 });                 // or water.set(WATER_LOOKS.lake)
//   water.setView(image);  // optional: a picture as the floor instead of the page; the canvas is then opaque
//
// A finger pushes water aside. The surface carries that outward as rings and wakes, which cross,
// pass the edge and fade. Positions and radii are CSS pixels relative to the canvas. The waves are
// a small height-field simulation, not a fluid solver: nothing is carried along by a current.

// Points on the same material, not separate modes: blend between them freely.
export const WATER_LOOKS = {
  pool: { chop: 0.4, depth: 0.12, color: [40, 150, 190] },  // clear, with light playing on the floor
  pond: { chop: 0.28, depth: 0.9, color: [16, 56, 54] },    // still, dark and green
  lake: { chop: 0.75, depth: 0.85, color: [26, 66, 88] },    // open water in a breeze
};

const WATER_DEFAULTS = {
  chop: 0.4,         // 0..1 how restless the water is on its own: 0 is glass, 1 is a breeze
  depth: 0.12,       // 0..1 how much water hides the floor: 0 is clear and shallow, 1 is opaque
  color: [40, 150, 190], // colour of deep water [r, g, b]
  floor: null,       // [r, g, b] for an opaque plain floor; null lets the page below show through
  sun: [-0.4, -0.6, 1], // direction to the light: right, down, towards the viewer
  brush: 16,         // fingertip radius
  scale: 1,          // size of all waves; raise it for a wall or projection seen from afar
  sound: null,       // createWaterSound(...) or any object with the same methods
  maxDpr: 1.5,
  maxGrid: 360,      // simulation cells along the longer side
  clock: () => performance.now(), // ms; inject for tests
  autoStart: true,   // false: call step() yourself
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TICK = 1 / 120;       // seconds per simulation step, whatever the frame rate
const WAVE_SPEED = 130;     // px per second
const DAMPING = 1.1;        // per second, so a ring fades over a few seconds
const DIP = 10;             // px a fingertip presses the surface down
const AMBIENT = 14;         // background waves

// --- Wave simulation -------------------------------------------------------
function createField(width, height, cell) {
  const size = width * height;
  const level = new Float32Array(size), speed = new Float32Array(size), loss = new Float32Array(size);
  const bytes = new Uint8Array(size * 4);
  // Waves are absorbed near the border, so the window looks like part of a larger surface.
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const edge = clamp(1 - Math.min(x, y, width - 1 - x, height - 1 - y) / 10);
    loss[y * width + x] = DAMPING + edge * edge * 30;
  }
  // Add (or with a negative amount, remove) a smooth round volume of water.
  function push(x, y, radius, amount) {
    const r = radius * 1.6;
    for (let py = Math.max(1, Math.floor(y - r)); py <= Math.min(height - 2, Math.ceil(y + r)); py++) {
      for (let px = Math.max(1, Math.floor(x - r)); px <= Math.min(width - 2, Math.ceil(x + r)); px++) {
        const d = ((px - x) ** 2 + (py - y) ** 2) / (r * r);
        if (d < 1) level[py * width + px] += amount * (1 - d) ** 2;
      }
    }
  }
  function tick(waveSpeed) {
    const pull = (waveSpeed / cell) ** 2 * TICK, w = width;
    for (let y = 1; y < height - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
      // Nine neighbours rather than five, so that rings stay round instead of turning square.
      const near = level[i - 1] + level[i + 1] + level[i - w] + level[i + w];
      const far = level[i - w - 1] + level[i - w + 1] + level[i + w - 1] + level[i + w + 1];
      speed[i] += pull * ((near * 4 + far) / 6 - level[i] * 10 / 3);
    }
    for (let i = 0; i < size; i++) {
      speed[i] *= 1 - loss[i] * TICK;
      level[i] += speed[i] * TICK;
    }
  }
  // Slopes as two 16-bit numbers per cell. They are sent instead of heights because slopes
  // taken from an enlarged height map look faceted.
  function encode() {
    const pack = (value, k) => {
      const n = Math.round(clamp(value / 4 + 0.5) * 65025);
      bytes[k] = n / 255; bytes[k + 1] = n % 255;
    };
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const inside = x > 0 && y > 0 && x < width - 1 && y < height - 1;
      pack(inside ? (level[i + 1] - level[i - 1]) / (2 * cell) : 0, i * 4);
      pack(inside ? (level[i + width] - level[i - width]) / (2 * cell) : 0, i * 4 + 2);
    }
    return bytes;
  }
  return { width, height, level, push, tick, encode, reset() { level.fill(0); speed.fill(0); } };
}

// --- Shading ---------------------------------------------------------------
const VERTEX = 'attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}';
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D slopes;
uniform sampler2D view;
uniform vec2 grid;
uniform vec2 size;
uniform vec4 crop;          // part of the view that is visible: offset, then size
uniform float hasView;
uniform float scale;
uniform float depth;
uniform float calm;         // steepness of the background waves
uniform vec4 waves[${AMBIENT}]; // direction times frequency, phase, steepness
uniform vec2 drift;
uniform vec4 swirl;         // centre, strength, radius
uniform float turn;
uniform vec3 sun;
uniform vec3 deep;
uniform vec3 floorColor;
uniform float opaque;       // 1 with a view or a plain floor; 0 over a live page

vec2 read(vec2 p){vec4 t=texture2D(slopes,p);return (vec2(t.r+t.g/255.,t.b+t.a/255.)-.5)*4.;}
// Four blended samples give a smooth curve through the coarse grid.
vec2 simulated(vec2 at){
  vec2 p=at/size*grid-.5,i=floor(p),f=p-i;
  vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,d=f*f*f/6.,c=1.-a-b-d;
  vec2 g=a+b,h=c+d,lo=(i-.5+b/g)/grid,hi=(i+1.5+d/h)/grid;
  return g.y*(g.x*read(vec2(lo.x,lo.y))+h.x*read(vec2(hi.x,lo.y)))+h.y*(g.x*read(vec2(lo.x,hi.y))+h.x*read(vec2(hi.x,hi.y)));
}
// Background waves run in many directions and fade in and out across the surface, so no
// stripe or repeating pattern settles in.
vec2 ambient(vec2 at){
  vec2 p=at/scale,s=vec2(0.);
  p+=vec2(sin(p.y*.011+drift.x),sin(p.x*.009+drift.y))*16.;
  for(int i=0;i<${AMBIENT};i++){
    float n=float(i),patchy=.55+.45*sin(dot(p,vec2(sin(n*2.4),cos(n*2.4)))*(.011+n*.0016)+n*1.7+drift.x);
    s+=normalize(waves[i].xy)*waves[i].w*patchy*cos(dot(p,waves[i].xy)+waves[i].z);
  }
  return s*calm;
}
float spiral(vec2 at){
  vec2 q=at-swirl.xy;float r=length(q)/swirl.w;
  return swirl.z*swirl.w*.045*sin(r*7.-atan(q.y,q.x+.0001)*3.-turn)*exp(-r*r*1.5)*smoothstep(.0,.35,r);
}
vec2 slopeAt(vec2 at){
  vec2 s=simulated(at)+ambient(at);
  if(abs(swirl.z)>.002){float h=spiral(at);s+=vec2(spiral(at+vec2(1.,0.))-h,spiral(at+vec2(0.,1.))-h);}
  return s/(1.+.5*dot(s,s)); // very steep water would fold the floor into jagged lines
}
void main(){
  vec2 at=vec2(uv.x,1.-uv.y)*size,s=slopeAt(at);
  // Light bends at the surface: crests gather it on the floor and troughs spread it.
  vec2 hit=at-s*mix(30.,42.,depth)*scale;
  float e=4.*scale;
  float bend=(slopeAt(hit+vec2(e,0.)).x-slopeAt(hit-vec2(e,0.)).x+slopeAt(hit+vec2(0.,e)).y-slopeAt(hit-vec2(0.,e)).y)/(2.*e)*scale;
  float light=1./max(.4,1.+bend*22.);
  float hidden=1.-(1.-depth)*(1.-depth); // the floor fades quickly as water gets deeper
  vec3 normal=normalize(vec3(-s,1.)),toSun=normalize(sun);
  // A soft bright sky with darker banks. Even slight slopes bend it, so calm water looks alive.
  vec2 up=at/(420.*scale)-s*2.4;
  float bright=.5+.5*sin(up.x*1.7+1.6*sin(up.y*1.3+.6)+.8)*sin(up.y*1.9+1.1*sin(up.x*1.1));
  vec3 sky=mix(vec3(.34,.46,.50),vec3(.84,.92,.95),bright*bright);
  float glint=pow(max(0.,dot(reflect(-toSun,normal),vec3(0.,0.,1.))),90.);
  if(opaque<.5){
    // Over a live page the page is the floor. Water can only dim it (keep) and add light (glow):
    // out = glow + page * keep, which is premultiplied alpha with alpha = 1 - keep. Dimming shows
    // on light pages and added light on dark ones, so every feature uses both.
    float tint=mix(.07,.84,hidden*hidden); // clear water barely tints the page
    float play=1.-depth*.7;
    float shade=(dot(normal,toSun)-toSun.z)*mix(1.6,2.6,hidden);
    float dim=mix(1.,min(light,1.),.42*play)             // light spread thin by troughs
      *clamp(1.+min(shade,0.)*.8,.35,1.);                // slopes turned away from the light
    float keep=(1.-tint)*dim;
    // Shadows under water are blue, not grey: part of the light taken away returns as water colour.
    vec3 glow=deep*(tint+(1.-dim)*.5);
    glow+=vec3(1.,.99,.94)*max(light-1.,0.)*.42*play;   // light gathered by crests
    glow+=vec3(.92,.97,1.)*max(shade,0.)*.5;            // slopes turned towards the light
    glow+=sky*(mix(0.,.04+.22*bright*bright,hidden)+(1.-normal.z)*.45);
    glow=min(glow+vec3(1.,.98,.92)*glint*.55,1.);
    // Premultiplied colour may not exceed alpha, so a bright glint briefly hides the page below.
    gl_FragColor=vec4(glow,max(1.-keep,max(glow.r,max(glow.g,glow.b))));
    return;
  }
  vec2 in01=clamp(hit/size,-.02,1.02)*.96+.02; // a small margin, so edges never smear
  vec3 ground=mix(floorColor,texture2D(view,crop.xy+in01*crop.zw).rgb,hasView);
  ground*=mix(1.,light,.42*(1.-depth*.7));
  vec3 color=mix(ground*mix(vec3(1.),deep*1.5+.25,.18),deep*.8,hidden);
  // Deep water shows its shape through shading and reflection, clear water through the floor.
  color*=max(.25,1.+(dot(normal,toSun)-toSun.z)*mix(.35,2.6,hidden));
  color+=sky*(mix(.03,.04+.22*bright*bright,hidden)+(1.-normal.z)*.45);
  color+=vec3(1.,.98,.92)*glint*.55;
  gl_FragColor=vec4(color,1.);
}`;

function createRenderer(canvas) {
  // Premultiplied alpha, so the page below shows through wherever the water adds nothing.
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('This water surface needs WebGL.');
  let at = {}, viewTexture;
  function compile(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function texture(unit) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return t;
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
    viewTexture = texture(1);
    texture(0); // stays active for the slopes
    const names = ['slopes', 'view', 'grid', 'size', 'crop', 'hasView', 'scale', 'depth', 'calm', 'waves', 'drift', 'swirl', 'turn', 'sun', 'deep', 'floorColor', 'opaque'];
    at = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1i(at.slopes, 0); gl.uniform1i(at.view, 1);
  }
  setup();
  return {
    setup,
    maxTexture: Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    uploadView(source) {
      if (gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, viewTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.activeTexture(gl.TEXTURE0);
    },
    draw(field, w, h, crop, waves, drift, swirl, settings) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, field.width, field.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, field.encode());
      gl.uniform2f(at.grid, field.width, field.height);
      gl.uniform2f(at.size, w, h);
      gl.uniform4fv(at.crop, crop ?? [0, 0, 1, 1]);
      gl.uniform1f(at.hasView, crop ? 1 : 0);
      gl.uniform1f(at.scale, settings.scale);
      gl.uniform1f(at.depth, settings.depth);
      gl.uniform1f(at.calm, settings.chop * (0.5 + settings.chop));
      gl.uniform4fv(at.waves, waves);
      gl.uniform2fv(at.drift, drift);
      gl.uniform4f(at.swirl, swirl.x, swirl.y, swirl.strength, swirl.radius);
      gl.uniform1f(at.turn, swirl.turn);
      gl.uniform3fv(at.sun, settings.sun);
      gl.uniform3fv(at.deep, settings.color.map(v => v / 255));
      gl.uniform3fv(at.floorColor, (settings.floor ?? [0, 0, 0]).map(v => v / 255));
      gl.uniform1f(at.opaque, crop || settings.floor ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

const sourceSize = s => ({
  sw: s.videoWidth || s.naturalWidth || s.width || 0,
  sh: s.videoHeight || s.naturalHeight || s.height || 0,
});

// --- Surface ---------------------------------------------------------------
export function createWaterSurface(canvas, options = {}) {
  const settings = { ...WATER_DEFAULTS, ...options };
  const limit = () => { settings.chop = clamp(settings.chop); settings.depth = clamp(settings.depth); };
  limit();
  const renderer = createRenderer(canvas), contacts = new Map();
  const swirl = { x: 0, y: 0, strength: 0, radius: 60, turn: 0 };
  // Wavelength (px), heading (degrees) and steepness of each background wave.
  const waves = [
    [330, 12, 0.045], [247, -47, 0.045], [191, 63, 0.045], [150, -12, 0.04], [121, 96, 0.036], [101, 35, 0.034], [83, -74, 0.032],
    [69, 8, 0.028], [58, 121, 0.024], [49, -31, 0.022], [41, 71, 0.019], [35, -98, 0.017], [30, 44, 0.014], [26, -58, 0.012],
  ]
    .map(([length, heading, steep], i) => {
      const k = Math.PI * 2 / length, a = heading * Math.PI / 180;
      return { kx: Math.cos(a) * k, ky: Math.sin(a) * k, rate: Math.sqrt(420 * k), phase: i * 2.1, steep }; // long waves travel faster
    });
  const waveData = new Float32Array(AMBIENT * 4), drift = [0, 2];
  let w = 0, h = 0, dpr = 0, cell = 3, field = null, spare = 0;
  let view = null, mirror = false, viewDirty = false, shrunk = null;
  let last = settings.clock(), raf = 0, destroyed = false;

  const isVideo = () => typeof HTMLVideoElement !== 'undefined' && view instanceof HTMLVideoElement;
  function coverRect() {
    const { sw, sh } = sourceSize(view), s = Math.max(w / sw, h / sh);
    return { x: (w - sw * s) / 2, y: (h - sh * s) / 2, width: sw * s, height: sh * s };
  }
  function updateView() {
    if (!view || !sourceSize(view).sw || (isVideo() && view.readyState < 2)) return null;
    if (viewDirty || isVideo()) {
      const { sw, sh } = sourceSize(view), fit = renderer.maxTexture / Math.max(sw, sh);
      let source = view;
      if (fit < 1) { // large photos would be rejected or slow on some phones
        shrunk ??= document.createElement('canvas');
        shrunk.width = Math.round(sw * fit); shrunk.height = Math.round(sh * fit);
        shrunk.getContext('2d').drawImage(view, 0, 0, shrunk.width, shrunk.height);
        source = shrunk;
      }
      renderer.uploadView(source);
      viewDirty = false;
    }
    const r = coverRect(), crop = [-r.x / r.width, -r.y / r.height, w / r.width, h / r.height];
    return mirror ? [1 - crop[0], crop[1], -crop[2], crop[3]] : crop;
  }

  const size = p => Math.max(2.5, p.radius * settings.scale / cell);
  const dip = p => DIP * settings.scale * (0.7 + p.radius / 50) * (1 + p.pressure);
  function begin(id, x, y, { radius = settings.brush, pressure = 0 } = {}) {
    end(id);
    contacts.set(id, { x, y, radius, pressure, sx: x, sy: y, vx: 0, vy: 0, held: 0, size: 0, speed: 0 });
    settings.sound?.enter(x / w);
  }
  function move(id, x, y, { radius, pressure = 0 } = {}) {
    const p = contacts.get(id);
    if (!p) return; // never invent a contact: the caller must begin() again
    p.x = x; p.y = y; p.radius = radius ?? p.radius; p.pressure = pressure;
  }
  // Lift the finger out: the water it displaced comes back, which starts one last ring.
  function lift(p) {
    if (p.held) field.push(p.sx / cell, p.sy / cell, p.size, p.held);
  }
  function end(id) {
    const p = contacts.get(id);
    if (!p) return;
    lift(p);
    contacts.delete(id);
    if (!contacts.size) settings.sound?.leave(p.x / w);
  }
  const endAll = () => { for (const id of [...contacts.keys()]) end(id); };
  function stir(x, y, amount, radius) {
    const keep = clamp(Math.abs(swirl.strength) * 2, 0, 0.92); // an existing swirl moves over gradually
    swirl.x = swirl.x * keep + x * (1 - keep); swirl.y = swirl.y * keep + y * (1 - keep);
    swirl.radius += (clamp(radius, 40, 220) * settings.scale - swirl.radius) * (1 - keep * 0.9);
    swirl.strength = clamp(swirl.strength + amount, -1, 1);
  }

  // Moving a contact takes its water away from the new place and returns it at the old one.
  // That makes a bow wave and wake when it moves, and nothing at all when it rests.
  function moveContacts() {
    for (const p of contacts.values()) {
      const ease = 1 - Math.exp(-TICK * 45), fromX = p.sx, fromY = p.sy;
      p.sx += (p.x - p.sx) * ease; p.sy += (p.y - p.sy) * ease;
      if (p.held) field.push(fromX / cell, fromY / cell, p.size, p.held);
      p.held += (dip(p) - p.held) * (1 - Math.exp(-TICK * 30));
      p.size = size(p);
      field.push(p.sx / cell, p.sy / cell, p.size, -p.held);
      const k = 1 - Math.exp(-TICK * 14), vx = (p.sx - fromX) / TICK, vy = (p.sy - fromY) / TICK;
      const nx = p.vx + (vx - p.vx) * k, ny = p.vy + (vy - p.vy) * k;
      const before = Math.hypot(p.vx, p.vy), speed = Math.hypot(nx, ny);
      // A curving stroke sets the water turning; a straight one does not.
      if (contacts.size === 1 && before > 60 && speed > 60) {
        const bend = Math.asin(clamp((p.vx * ny - p.vy * nx) / (before * speed), -1, 1));
        stir(p.sx, p.sy, bend * 0.16 * Math.min(1, speed / 300), p.radius * 4);
      }
      p.vx = nx; p.vy = ny; p.speed = speed;
    }
    if (contacts.size === 2) { // two fingers turning around each other stir the water between them
      const [a, b] = contacts.values(), angle = Math.atan2(b.sy - a.sy, b.sx - a.sx);
      if (a.pair === b && b.pair === a) {
        const turned = Math.atan2(Math.sin(angle - a.angle), Math.cos(angle - a.angle));
        if (turned) stir((a.sx + b.sx) / 2, (a.sy + b.sy) / 2, turned * 0.5, Math.hypot(a.sx - b.sx, a.sy - b.sy) / 2);
      }
      a.pair = b; b.pair = a; a.angle = angle;
    }
  }

  function step() {
    const now = settings.clock(), dt = clamp((now - last) / 1000, 0, 0.05); // skip long pauses
    last = now;
    for (spare += dt; spare >= TICK; spare -= TICK) {
      moveContacts();
      field.tick(WAVE_SPEED * settings.scale);
    }
    swirl.strength *= Math.exp(-dt * 0.8);
    swirl.turn = (swirl.turn + swirl.strength * dt * 9) % (Math.PI * 2);
    waves.forEach((wave, i) => {
      // Phases are wrapped here, so the motion stays smooth after days of running.
      wave.phase = (wave.phase - wave.rate * dt * (0.6 + settings.chop * 0.6)) % (Math.PI * 2);
      waveData.set([wave.kx, wave.ky, wave.phase, wave.steep * 2], i * 4);
    });
    drift[0] = (drift[0] + dt * 0.21) % (Math.PI * 2); drift[1] = (drift[1] + dt * 0.17) % (Math.PI * 2);
    let fastest = null;
    for (const p of contacts.values()) if (!fastest || p.speed > fastest.speed) fastest = p;
    settings.sound?.flow(fastest && fastest.speed > 8 ? fastest.speed : 0, fastest ? fastest.x / w : 0.5);
    renderer.draw(field, w, h, updateView(), waveData, drift, swirl, settings);
  }
  function loop() {
    if (destroyed) return;
    step();
    raf = requestAnimationFrame(loop);
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(box.width)), nh = Math.max(1, Math.round(box.height));
    const nd = Math.min(settings.maxDpr, globalThis.devicePixelRatio || 1, 1600 / Math.max(nw, nh));
    if (nw === w && nh === h && nd === dpr) return;
    for (const p of contacts.values()) { p.held = 0; p.size = 0; }
    endAll();
    w = nw; h = nh; dpr = nd;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    cell = Math.max(3, Math.max(w, h) / settings.maxGrid);
    field = createField(Math.max(16, Math.round(w / cell)), Math.max(16, Math.round(h / cell)), cell);
    step();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const onHidden = () => { if (document.hidden) endAll(); };
  const onLost = e => { e.preventDefault(); endAll(); };
  const onRestored = () => { renderer.setup(); viewDirty = true; };
  addEventListener('blur', endAll);
  document.addEventListener('visibilitychange', onHidden);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  resize();
  if (settings.autoStart) loop();

  return {
    begin, move, end, endAll, step,
    get sound() { return settings.sound; },
    /**
     * Optional: a picture seen through the water instead of the page below, which makes the
     * canvas opaque. Image, video, canvas, or null to return to the page. Pass it once loaded. Videos refresh every frame. Images
     * from other sites must allow it (CORS), or the browser refuses to use them in WebGL.
     */
    setView(source, { mirror: flip = false } = {}) { view = source; mirror = flip; viewDirty = true; },
    /** Call after drawing new content into a canvas used as the view. */
    refreshView() { viewDirty = true; },
    /** Map unmirrored 0..1 view coordinates (such as a hand landmark) to surface pixels. */
    toSurface(nx, ny) {
      if (!view || !sourceSize(view).sw) return { x: (mirror ? 1 - nx : nx) * w, y: ny * h };
      const r = coverRect(), x = r.x + nx * r.width;
      return { x: mirror ? w - x : x, y: r.y + ny * r.height };
    },
    /** Let a drop fall: a ring with no contact. */
    drop(x, y, strength = 1) { field.push(x / cell, y / cell, Math.max(2.5, 8 * settings.scale / cell), -DIP * 1.6 * settings.scale * strength); },
    /** Change any setting live, e.g. { chop, depth } from sliders. Waves carry on. */
    set(values) { Object.assign(settings, values); limit(); },
    /** Still the water at once. Background movement continues; use chop for that. */
    reset() {
      for (const p of contacts.values()) { p.held = 0; p.size = 0; }
      endAll(); field.reset(); swirl.strength = 0;
    },
    get stats() {
      let energy = 0, volume = 0;
      for (const v of field.level) { energy += v * v; volume += v; }
      return { active: contacts.size, width: w, height: h, energy, volume, swirl: swirl.strength };
    },
    /** Height of the simulated surface in px, without the background waves. */
    heightAt(x, y) { return field.level[clamp(Math.round(y / cell), 0, field.height - 1) * field.width + clamp(Math.round(x / cell), 0, field.width - 1)]; },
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
 * Mouse, touch and pen input. choose(event) returns begin() options, e.g. { radius: 45 } for a palm.
 * Over an interface, give the canvas pointer-events: none and pass { target: window } (or any
 * element). The listeners are then passive and capture nothing, so buttons, text fields and
 * scrolling underneath keep working while a drag also moves the water.
 */
export function attachPointer(water, canvas, choose = () => ({}), { target = canvas } = {}) {
  const own = target === canvas, previousTouchAction = canvas.style.touchAction;
  if (own) canvas.style.touchAction = 'none'; // otherwise a drag scrolls the page
  const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const how = e => ({ pressure: e.pointerType === 'pen' ? e.pressure : 0, ...choose(e) });
  const down = e => {
    if (e.button > 0) return;
    water.sound?.unlock(); // must run inside the gesture, before anything is awaited
    if (own) { e.preventDefault(); canvas.setPointerCapture(e.pointerId); }
    water.begin(e.pointerId, ...at(e), how(e));
  };
  const move = e => water.move(e.pointerId, ...at(e), how(e));
  const up = e => {
    if (e.type === 'pointerup') water.sound?.unlock(); // some phones only allow it on release
    water.end(e.pointerId);
  };
  const listeners = [[target, 'pointerdown', down], [target, 'pointermove', move], [target, 'pointerup', up], [target, 'pointercancel', up]];
  if (own) listeners.push([canvas, 'lostpointercapture', up]);
  // A drag that ends outside the target must still lift; end() ignores contacts it does not know.
  else if (target !== globalThis) listeners.push([globalThis, 'pointerup', up], [globalThis, 'pointercancel', up]);
  const options = own ? undefined : { passive: true };
  for (const [node, type, fn] of listeners) node.addEventListener(type, fn, options);
  return () => {
    for (const [node, type, fn] of listeners) node.removeEventListener(type, fn, options);
    if (own) canvas.style.touchAction = previousTouchAction;
  };
}

/**
 * Two recordings: a small entry splash, whose quiet tail is reused when the finger leaves, and
 * moving water, played as overlapping excerpts whose loudness follows speed. Supply your own
 * licensed files. onState reports 'loading', 'ready', 'muted' or 'error', so a button can show
 * mute or retry.
 */
export function createWaterSound({ entry, flow: moving, volume = 0.85, onState = () => {} }) {
  let audio = null, master = null, stream = null, pan = null, clips = null, loading = null, enabled = true;
  let entered = -Infinity, nextExcerpt = 0, excerpt = 0, missed = null;
  const voices = new Set();

  async function load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Water sound not found: ${url}`);
    const buffer = await audio.decodeAudioData(await response.arrayBuffer()), data = buffer.getChannelData(0);
    // Find where the recording really starts, so that a touch is heard at once.
    const block = Math.floor(buffer.sampleRate * 0.01), energy = [];
    for (let i = 0; i < data.length; i += block) energy.push(data.subarray(i, i + block).reduce((sum, v) => sum + v * v, 0));
    const peak = energy.reduce((a, b) => Math.max(a, b), 0);
    return { buffer, onset: Math.max(0, energy.findIndex(e => e > peak * 0.08) * 0.01 - 0.015) };
  }
  /** Call from a tap. Safe to repeat; it retries after a failed download. */
  async function unlock() {
    if (!enabled) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain(); master.gain.value = volume; master.connect(audio.destination);
      stream = audio.createGain(); stream.gain.value = 0;
      pan = audio.createStereoPanner(); stream.connect(pan).connect(master);
    }
    if (clips && audio.state === 'running') { onState('ready'); return; }
    const resumed = audio.resume(), silent = audio.createBufferSource();
    silent.buffer = audio.createBuffer(1, 1, audio.sampleRate);
    silent.connect(audio.destination); silent.start();
    if (!clips) {
      loading ??= Promise.all([entry, moving].map(load)).then(([splash, water]) => { clips = { splash, water }; }).finally(() => { loading = null; });
      onState('loading');
    }
    try {
      await Promise.all([resumed, loading]);
      onState(enabled ? 'ready' : 'muted');
      if (missed !== null && performance.now() - missed.at < 400) enter(missed.x); // the very first touch
      missed = null;
    } catch (error) { onState('error', error); }
  }
  const playable = () => enabled && clips && audio.state === 'running';
  function play(clip, offset, duration, level, attack, release, output) {
    const source = audio.createBufferSource(), gain = audio.createGain(), t = audio.currentTime;
    const length = Math.min(duration, clip.buffer.duration);
    source.buffer = clip.buffer;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level, t + attack);
    gain.gain.setValueAtTime(level, t + Math.max(attack, length - release)); gain.gain.linearRampToValueAtTime(0, t + length);
    source.connect(gain).connect(output);
    voices.add(source);
    source.onended = () => { voices.delete(source); gain.disconnect(); };
    source.start(t, clamp(clip.onset + offset, 0, clip.buffer.duration - length), length);
    return length;
  }
  function splash(x, offset, duration, level) {
    const side = audio.createStereoPanner();
    side.pan.value = x * 0.7 - 0.35; side.connect(master);
    play(clips.splash, offset, duration, level, 0.012, 0.18, side);
  }
  function enter(x) {
    const now = performance.now();
    if (!playable()) { missed = { x, at: now }; return; }
    if (now - entered < 350 || voices.size > 5) return; // quick taps must not stack up
    entered = now;
    splash(x, 0, 0.55, 0.12);
  }
  /** Called every frame. Speed is px per second; 0 fades to silence. */
  function flow(speed, x) {
    if (!playable()) return;
    const level = speed ? Math.min(0.24, 0.035 + Math.sqrt(speed / 700) * 0.15) : 0;
    stream.gain.setTargetAtTime(level, audio.currentTime, level ? 0.035 : 0.09);
    if (!level) return;
    pan.pan.setTargetAtTime(x * 0.7 - 0.35, audio.currentTime, 0.06);
    if (audio.currentTime < nextExcerpt) return;
    // Excerpts overlap, so one stroke flows into the next without a gap.
    nextExcerpt = audio.currentTime + play(clips.water, (excerpt++ % 4) * 0.65, 1.2, 1, 0.09, 0.35, stream) - 0.3;
  }
  function leave(x) {
    if (playable() && performance.now() - entered > 150) splash(x, 0.55, 0.65, 0.065); // a few drops
  }
  function quiet() {
    for (const source of voices) source.stop();
    voices.clear(); nextExcerpt = 0;
    stream?.gain.setTargetAtTime(0, audio.currentTime, 0.03);
  }
  return {
    unlock, enter, flow, leave, quiet,
    /** Call from a tap. Returns whether sound is now on. */
    toggle() { enabled = !enabled; if (enabled) unlock(); else { quiet(); onState('muted'); } return enabled; },
    get level() { return stream ? stream.gain.value : 0; },
    get playing() { return voices.size; },
    destroy() { quiet(); audio?.close(); },
  };
}
