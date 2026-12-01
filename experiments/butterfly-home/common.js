// Shared by the three butterfly-home directions.
import { createHouse } from './house.js';

// Each guide butterfly stands for one part of the site. n is its number in the edition.
export const SECTIONS = [
  { key: 'work', label: 'Work', href: '/#work', n: 133 },             // blue morpho
  { key: 'sketchbook', label: 'Sketchbook', href: '/#sketchbook', n: 1 }, // monarch
  { key: 'video', label: 'Video', href: '/#video', n: 114 },          // emerald swallowtail
];

export function makeHouse(extra = {}) {
  const canvas = document.querySelector('#wall');
  const house = createHouse({ canvas, cast: 60, ...extra, guides: (extra.guides || SECTIONS).map(s => ({ ...s, ...(extra.guide || {}) })) });
  if (!house) { document.body.classList.add('nogl'); return null; }
  for (const f of house.guides) f.guide.fly = f;
  window.HOUSE = house;   // (for poking at it in the console)
  return house;
}

// Click a guide: it flies off the way it is facing, the page darkens, and the section opens.
export function leave(house, f) {
  if (document.body.classList.contains('leaving')) return;
  const far = 4000, h = f.mode === 'perch' ? -Math.PI / 2 : f.heading;
  const exit = [f.x + Math.cos(h) * far, f.y + Math.sin(h) * far];
  f.perched = false; f.quiet = false;
  house.setMode(f, 'leave', exit, () => { location.href = f.guide.href; });
  document.body.classList.add('leaving');
  setTimeout(() => { location.href = f.guide.href; }, 1500);
}
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

// A pointer that is over a guide (or its label) gets the hand cursor.
export function cursorFor(house, opts) {
  addEventListener('pointermove', () => {
    const [x, y, on] = house.mouse;
    document.body.classList.toggle('over', !!on && !!house.hit(x, y, opts));
  });
}
