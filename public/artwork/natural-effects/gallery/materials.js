// Everything the gallery says and shows, in one place: the five materials, their looks, the
// request that produces each look, and how to start its surface. The modules are the ones the
// skills bundle, loaded from the skills folder. Sound is off unless a page asks for it with
// material.sound(at, onState), where at(file) gives the address of a file in the skill's assets/sounds.
import { createFogSurface, attachPointer as attachFog, FOG_LOOKS } from '../skills/simulate-natural-fog/assets/fog-surface.js';
import { createIceSurface, createIceSound, attachPointer as attachIce, ICE_LOOKS } from '../skills/simulate-natural-ice/assets/ice-surface.js';
import { createSandSurface, createSandSound, attachPointer as attachSand, SAND_LOOKS } from '../skills/simulate-natural-sand/assets/sand-surface.js';
import { createSnowSurface, createSnowSound, attachPointer as attachSnow, SNOW_LOOKS } from '../skills/simulate-natural-snow/assets/snow-surface.js';
import { createWaterSurface, createWaterSound, attachPointer as attachWater, WATER_LOOKS } from '../skills/simulate-natural-water/assets/water-surface.js';
import { mountains, street, tiles, waterLilies } from './views.js';

// Strokes drawn once on arrival. t runs 0..1; results are offsets from the centre, where 1 is
// half the shorter side of the stage.
const heart = t => {
  const a = Math.PI + t * Math.PI * 2;
  return [0.034 * 16 * Math.sin(a) ** 3, -0.034 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 0.06];
};
const curl = t => {
  const a = t * Math.PI * 4.2, r = 0.12 + t * 0.5;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
const wave = t => [-0.75 + t * 1.5, 0.24 * Math.sin(t * Math.PI * 2.6)];
const slide = t => [-0.6 + t * 0.95, 0.3 - t * 0.5 + 0.06 * Math.sin(t * 5)];

const palm = { label: 'Palm', begin: { radius: 43 }, request: 'Make every touch the flat of a palm (radius 43) instead of a fingertip.' };

export const MATERIALS = [
  {
    id: 'water', name: 'Water', place: 'Lake Tahoe, CA', skill: 'simulate-natural-water', hint: 'Drag, tap, or curl a stroke to stir.',
    create(canvas, options) { const s = createWaterSurface(canvas, options); const lilies = waterLilies(); s.setView(lilies.image.complete && lilies.image.naturalWidth ? lilies.image : tiles()); lilies.then(view => s.setView(view), () => {}); return s; },
    attach: attachWater, reset: 'Still the water',
    sound: (at, onState) => createWaterSound({ entry: at('entry.mp3'), flow: at('flow.mp3'), onState }),
    controls: [['chop', 'Chop', 'Glass', 'Breeze'], ['depth', 'Depth', 'Clear', 'Deep']],
    looks: [
      ['pool', 'Water', WATER_LOOKS.pool, 'clear water with light moving through it, that ripples and leaves wakes wherever I touch'], // one look: chop and depth cover the rest
    ],
    stroke: { path: wave, seconds: 2.6, hold: 0 },
  },
  {
    id: 'ice', name: 'Ice', place: 'Chicago, IL', skill: 'simulate-natural-ice', hint: 'Slide to rub the frost. Hold still to crack it.',
    create: (canvas, options) => createIceSurface(canvas, { alone: true, ...options }), // shown on its own here
    attach: attachIce, reset: 'Refreeze',
    sound: (at, onState) => createIceSound({ rub: at('rub.mp3'), cracks: [at('crack-1.mp3'), at('crack-2.mp3')], onState }),
    controls: [['frost', 'Frost', 'Clear', 'White'], ['thickness', 'Thickness', 'Fragile', 'Thick']],
    looks: [
      ['pond', 'Frozen pond', ICE_LOOKS.pond, 'a frozen sheet that I can scratch with a finger, and that cracks open when I press and hold'],
      ['blackIce', 'Black ice', ICE_LOOKS.blackIce, 'clear, hard ice that barely hides what is under it and is hard to crack'],
      ['rime', 'Rime', ICE_LOOKS.rime, 'a white crust of rime over thin ice that hides what is under it and breaks easily'],
    ],
    stroke: { path: slide, seconds: 1.8, hold: 1.6 },
  },
  {
    id: 'fog', name: 'Fog', place: 'Salt Lake City, Utah', skill: 'simulate-natural-fog', hint: 'Write with a finger. The glass slowly fogs over again.',
    create: (canvas, options) => createFogSurface(canvas, options),
    view: look => look === 'daylight' ? mountains() : street(),
    attach: attachFog, reset: 'Fog over', tool: { label: 'Wipe', begin: { action: 'wipe' }, request: "Make every touch a broad wipe of the hand (action: 'wipe') instead of a fingertip." },
    controls: [['mist', 'Mist', 'Thin', 'Thick'], ['glow', 'Glow', 'None', 'Bright']],
    looks: [
      ['cityGlow', 'City glow', FOG_LOOKS.cityGlow, 'fogged glass that lets bright colours glow through, and that I can write on'],
      ['heavyMist', 'Heavy mist', FOG_LOOKS.heavyMist, 'glass so thick with condensation that it only clears where I wipe it'],
      ['daylight', 'Daylight', FOG_LOOKS.daylight, 'a light morning mist that I can draw through'],
    ],
    stroke: { path: heart, seconds: 2.6, hold: 0 },
  },
  {
    id: 'sand', name: 'Sand', place: 'New Mexico', skill: 'simulate-natural-sand', hint: 'Drag to draw. Hold to sink deeper.',
    create: (canvas, options) => createSandSurface(canvas, { layer: 1, ...options }), // shown on its own here
    attach: attachSand, reset: 'Smooth', tool: palm,
    sound: (at, onState) => createSandSound({ url: at('pour.mp3'), from: 8, to: 15, onState }),
    controls: [['moisture', 'Moisture', 'Dry', 'Damp'], ['relief', 'Relief', 'Level', 'Dunes']],
    looks: [
      ['desert', 'Desert', SAND_LOOKS.desert, 'a thin layer of loose desert sand that I can push aside, where the edges slump back'],
      ['wetBeach', 'Wet beach', SAND_LOOKS.wetBeach, 'a thin layer of wet sand that I can write through, with crisp edges'],
      ['zenGarden', 'Zen garden', SAND_LOOKS.zenGarden, 'pale, level sand that I can rake with a finger'],
    ],
    stroke: { path: curl, seconds: 3.4, hold: 0 },
  },
  {
    id: 'snow', name: 'Snow', place: 'New York', skill: 'simulate-natural-snow', hint: 'Drag to trace. Hold to press deeper.',
    create: (canvas, options) => createSnowSurface(canvas, { layer: 1, ...options }), // shown on its own here
    attach: attachSnow, reset: 'Fresh snow', tool: palm,
    sound: (at, onState) => createSnowSound({ swish: { url: at('swish.mp3'), from: 4, to: 30 }, crunch: { url: at('crunch.mp3'), from: 6.2, to: 40 }, onState }),
    controls: [['softness', 'Softness', 'Packed', 'Powder'], ['snowfall', 'Snowfall', 'None', 'Heavy']],
    looks: [
      ['freshPowder', 'Fresh powder', SNOW_LOOKS.freshPowder, 'fresh powder snow that keeps every mark I press through it'],
      ['snowyDay', 'Snowy day', SNOW_LOOKS.snowyDay, 'falling snow that slowly covers what I uncover'],
      ['blizzard', 'Blizzard', SNOW_LOOKS.blizzard, 'a blizzard that quickly buries my tracks'],
      ['packed', 'Packed', SNOW_LOOKS.packed, 'firm, packed snow that only takes shallow prints'],
    ],
    stroke: { path: heart, seconds: 3, hold: 0 },
  },
].map(m => ({ ...m, looks: m.looks.map(([id, name, values, request]) => ({ id, name, values, request })) }));

/** The request to give a coding agent. Moved sliders are added as exact settings; the palm or wipe tool and sound are asked for when they are on. */
export function requestFor(material, look, values, { sound = false, broad = false } = {}) {
  const changed = material.controls.filter(([key]) => Math.abs(values[key] - look.values[key]) > 0.005);
  const settings = changed.map(([key]) => `${key} to ${values[key].toFixed(2)}`).join(' and ');
  const name = `${material.id.toUpperCase()}_LOOKS.${look.id}`;
  const exact = material.controls.map(([key]) => `${key} ${look.values[key].toFixed(2)}`).join(', ');
  return `Use the ${material.skill} skill to add ${material.name.toLowerCase()} on top of my existing interface: ${look.request}. `
    + (settings ? `Start from ${name} (${exact}) and set ${settings}.` : `Use ${name} (${exact}).`)
    + (broad && material.tool ? ' ' + material.tool.request : '')
    + (sound && material.sound ? ' Add the sound that comes with the skill.' : '');
}
