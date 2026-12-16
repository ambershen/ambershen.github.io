// Content for the home-v2 prototypes. Edit here: all three variations read it.
import { workCards, projects } from '../../src/data/portfolio.js';
import { videoPoster } from '../../src/data/video-posters.js';
// Asset URLs are static strings inside new URL() (see CLAUDE.md: a template string makes Vite bundle the folder).

// DRAFT COPY: the statement is a first draft from the About page and the Media Lab aim. Rewrite freely.
// The heading on the home page: the first line types itself, one word after another; the second line stays.
// `after` is your own line from the current home page. (pricharielp.space ends hers with "but always a kid":
// that is her signature line, so it is not copied here. Write any ending of your own in its place.)
export const heading = {
  words: ['builder,', 'designer,', 'tinkerer,'],
  after: 'I create things to feel alive.',
  description: '',   // a sentence or two under the heading, in your own words. Empty: nothing is shown
};

export const statement = {
  name: 'Amber Shen',
  line: 'I build interfaces you can touch, draw on and talk to, to study how people create with AI and with each other.',
  role: 'Creative technologist and media artist',
};

// The lead entries, in order. `n` is the butterfly of the edition that stands for the entry.
export const leads = [
  {
    id: 'living-butterfly', n: 1, short: 'Butterfly', slug: 'living-butterfly',
    // what opens the case study: the piece itself, live, behind a still until it is asked for
    tryIt: { label: 'Draw to hatch your own', live: '/artwork/living-butterfly/index.html?embed=panel' },
    title: 'Living Butterfly Sketch',
    kind: 'Interactive installation', form: 'Generative evolution',
    line: 'An ongoing generation of butterflies, hatched from a study of real species: nearly 4 million so far. Draw a sketch to hatch your own.',
    href: '/work/#living-butterfly',
    // the cover: the house in a room (the last seconds of house-demo.mp4, silent): butterflies across a wall at night, a lamp below
    poster: new URL('../../images/living-butterfly/space.jpg', import.meta.url).href,
    loop: new URL('../../images/living-butterfly/space-loop.mp4', import.meta.url).href,
    links: [{ label: 'Read', url: '/work/#living-butterfly' }, { label: 'The Butterfly House', url: '/artwork/living-butterfly/flight.html?count=32' }],
  },
  {
    id: 'bubble-diaries', n: 56, short: 'Bubble', slug: 'bubble-diaries',
    tryIt: { label: 'Watch it worn and popped', film: new URL('../../images/bubble-diaries/film.mp4', import.meta.url).href, poster: new URL('../../images/bubble-diaries/film.jpg', import.meta.url).href },
    title: 'Bubble Diaries',
    kind: 'Customizable wearable', form: 'Tangible journaling',
    question: 'What if a diary could be kept by touching an object?',
    line: 'A touch diary worn as a bag charm: pop bubbles over your own photo, and each day of popping becomes a brick in a wall.',
    href: '/work/#bubble-diaries',
    poster: new URL('../../images/bubble-diaries/card.jpg', import.meta.url).href,
    loop: new URL('../../images/bubble-diaries/card.mp4', import.meta.url).href,
    links: [{ label: 'Read', url: '/work/#bubble-diaries' }],
  },
  {
    // Water, out of Natural Effects into a piece of its own. Its reading is the water chapter of that study (only: 'water').
    id: 'water-whisper-room', n: 21, short: 'Water', slug: 'natural-expressions', only: 'water',
    tryIt: { film: new URL('../../images/natural-expressions/water-whisper-room.mp4', import.meta.url).href, poster: new URL('../../images/natural-expressions/water-whisper-room.jpg', import.meta.url).href },
    title: 'Water Whisper Room', label: 'Sound & emotion',   // label: the small line over the title when it is open
    kind: 'Meditative interaction', form: 'Sound & emotion',
    question: 'Can water carry the emotion in a voice?',
    line: 'Speech is read for emotion, and the reading sets how ripples gather, spread and settle.',
    href: '/work/#water-whisper-room',
    poster: new URL('../../images/natural-expressions/water-demo.jpg', import.meta.url).href,
    links: [{ label: 'Read', url: '/work/#water-whisper-room' }, { label: 'Room', url: 'https://water-whisper-room.vercel.app/' }],
  },
  {
    id: 'natural-effects', n: 133, short: 'Natural Effects', slug: 'natural-expressions', only: 'sand,ice',
    title: 'Natural Effects as the New Brush',
    kind: 'Open-source framework', form: 'Materials as interface',
    question: 'What if natural materials became a language for interaction?',
    line: 'An open framework for water, ice, fog, sand and snow you can touch.',
    href: '/work/#natural-effects',
    // the cover: the Natural Effects film (Dec 2026 cut, silent here), playing while the row is pointed at
    poster: new URL('../../images/natural-expressions/natural-effects-cover.jpg', import.meta.url).href,
    loop: new URL('../../images/natural-expressions/natural-effects-cover.mp4', import.meta.url).href,
    links: [{ label: 'Read', url: '/work/#natural-effects' }, { label: 'Try', url: 'https://naturaleffects.vercel.app/' }, { label: 'Code', url: 'https://github.com/ambershen/natural-effect' }],
  },
  {
    // the model as a learning partner. No case-study page: it opens on its own data (src/data/portfolio.js), its film first
    id: 'sound-dictionaries', n: 114, short: 'Sound Dictionaries',
    title: 'Sound Dictionaries',
    kind: 'Model as learning partner', form: 'Product',
    question: 'What if a dictionary could speak, and listen?',
    line: 'Exploring new ways of learning with AI voices: hear a word, say it back, then use it in a conversation.',
    href: '/work/#sound-dictionaries',
    poster: new URL('../../images/sound-dictionaries/pronunciation-demo.jpg', import.meta.url).href,
    links: [{ label: 'Read', url: '/work/#sound-dictionaries' }, { label: 'Try', url: 'https://sound-dictionaries.vercel.app/' }],
  },
];

// Everything else, as a compact index under the leads.
export const more = [
  { title: 'More work', note: 'Soft Matter, sound visualizations, brand work, and more', url: '/work/#more' },
  { title: 'Sketchbook', note: 'Visual experiments, typography, and ways of seeing', url: '/sketchbook/' },
  { title: 'Video', note: 'Tutorials and commercial films', url: '/video/' },
  { title: 'About', note: 'Experience, research, education', url: '/about/' },
];

export const socials = [
  ['X', 'https://x.com/whosamberella'], ['Instagram', 'https://instagram.com/whosamberella'],
  ['YouTube', 'https://www.youtube.com/@whosamberella'], ['GitHub', 'https://github.com/ambershen'],
];

// Colours a visitor may draw with, each one a real wing's: [name, h, s, l]. The same list as the hatch page.
export const INKS = [['morpho blue', 203, 92, 56], ['holly blue', 224, 62, 74], ['emperor violet', 268, 58, 46], ['emerald', 152, 68, 44],
  ['brimstone yellow', 58, 90, 62], ['sulphur', 42, 95, 55], ['copper orange', 22, 90, 52], ['admiral red', 5, 84, 48],
  ['chalk white', 45, 22, 92], ['fritillary tan', 32, 62, 62], ['tortoiseshell brown', 24, 55, 30], ['velvet black', 250, 14, 12]];

// ---- the rest of the work, under the four leads: every other card of the old Work page (src/data/portfolio.js:
// workCards), with what it opens (projects). Natural Effects' Water, Sand and Ice are left out: the lead holds them.
// A piece opens in place like a lead. One with a case study (Soft Matter) reads that page; the others are drawn
// from their own data (sections, a deck of slides, studies). Order: the old grid's.
const LEAD_IDS = new Set(['living-butterfly', 'bubble-diaries', 'natural-effects', 'sound-dictionaries']);
const cardOf = id => workCards.find(c => c.project === id);
const projectOf = id => projects.find(p => p.id === id);
const caseSlug = { 'soft-matter': 'soft-matter' };   // pieces whose reading is a case-study page under /work/<slug>/
// what a piece is, in two words: the card's theme and form, else the project's kind, else the card's meta without its year
const kindOf = (c, p) => c.theme ? [c.theme, c.form] : (p.kind || c.meta || '').split(' · ').filter(t => !/^\d{4}$/.test(t)).slice(0, 2);
export const others = workCards.filter(c => !LEAD_IDS.has(c.project)).map(c => {
  const p = projectOf(c.project) || {}, [kind = '', form = ''] = kindOf(c, p);
  const video = c.loop || p.video;
  const poster = c.thumb || p.poster || (p.flash && p.flash[0]?.poster) || p.image || (video && videoPoster(video)) || c.image || '';
  const href = '/work/#' + c.project;
  return {
    id: c.project, title: c.title, kind, form, line: c.line, href, slug: caseSlug[c.project], project: p,
    poster, loop: video && !p.sound ? video : undefined,
    cover: c.flash && p.flash ? { flash: p.flash } : c.loop ? { loop: c.loop } : null,   // the old grid's moving covers: quick cuts, or a loop that plays by itself
    links: [...(c.read === false ? [] : [{ label: 'Read', url: href }]), ...(c.links || []).filter(l => !/^#/.test(l.url))],
  };
});
// the leads' own data, for a lead that has no case-study page of its own (Living Butterfly Sketch)
for (const l of leads) if (!l.project) l.project = projectOf(l.id);
export const pieces = [...leads, ...others];
