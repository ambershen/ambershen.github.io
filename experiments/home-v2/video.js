// Video: one screen, and under it everything that can play on it, in two reels (tutorials, films).
// Choose one and it plays on the screen. While a film plays the butterfly gives the pointer back.
import { bar, companion, socials, $, el } from './page.js';
import { teachingGroups, teachingFeatured } from '../../src/data/teaching.js';
import { films } from '../../src/data/site.js';
import { videoPoster } from '../../src/data/video-posters.js';

bar('video');
const yt = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const tutorials = teachingGroups.flatMap(g => g.videos.map(v => ({ kind: 'Tutorial', title: v.title, note: v.summary || '', meta: v.publisher || (g.id === 'trae' ? 'TRAE · YouTube' : 'YouTube'), youtube: v.youtube, start: v.start || 0, poster: yt(v.youtube) })));
tutorials.sort((a, b) => (b.youtube === teachingFeatured) - (a.youtube === teachingFeatured));   // the featured one leads
const commercial = films.map(f => ({ kind: 'Film', title: f.title, note: '', meta: f.kind, src: f.src, youtube: f.youtube, poster: f.youtube ? yt(f.youtube) : videoPoster(f.src) }));
const reels = [
  { title: 'Tutorials', note: 'Making technical ideas easier to understand, explore, and build with.', list: tutorials },
  { title: 'Films', note: 'Visual storytelling for brands & products', list: commercial },
];
const all = reels.flatMap(r => r.list);

const main = $('main');
main.innerHTML = `<header class="page-head"><h1>Video</h1></header>
  <section class="screen" aria-label="Now playing"><div class="frame"></div><div class="now"><p class="mono"></p><h2></h2><p></p><a target="_blank" rel="noopener noreferrer" hidden>Watch on YouTube</a></div></section>`;
const frame = $('.frame'), now = $('.now');
const mate = companion();

let cur = null;
function show(v, play) {
  cur = v;
  frame.replaceChildren();
  if (!play) {
    const im = el('img'); im.src = v.poster; im.alt = '';
    const b = el('button', 'play', '<span>▶</span>'); b.type = 'button'; b.setAttribute('aria-label', 'Play ' + v.title); b.onclick = () => show(v, true);
    frame.append(im, b);
  } else if (v.youtube) {
    const f = el('iframe'); f.title = v.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.src = `https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0${v.start ? '&start=' + v.start : ''}`;
    frame.append(f);
  } else {
    const m = el('video'); m.src = v.src; m.poster = v.poster; m.controls = true; m.autoplay = true; m.playsInline = true; frame.append(m);
  }
  if (mate) mate.pause(!!play);   // a film is playing: the butterfly keeps still
  $('.mono', now).textContent = v.kind + ' · ' + v.meta;
  $('h2', now).textContent = v.title;
  $('p:not(.mono)', now).textContent = v.note;
  const a = $('a', now); a.hidden = !v.youtube; if (v.youtube) a.href = `https://www.youtube.com/watch?v=${v.youtube}${v.start ? '&t=' + v.start : ''}`;
  for (const t of document.querySelectorAll('.thumb')) t.setAttribute('aria-current', t.v === v);
}

for (const r of reels) {
  const sec = el('section', 'reel');
  sec.innerHTML = `<header><h2>${r.title}<sup>${r.list.length}</sup></h2><p></p></header><div class="thumbs"></div>`;
  $('header p', sec).textContent = r.note;
  for (const v of r.list) {
    const b = el('button', 'thumb'); b.type = 'button'; b.v = v;
    b.innerHTML = '<span class="pic"><img alt="" loading="lazy"></span><b></b><span class="mono"></span>';
    $('img', b).src = v.poster; $('b', b).textContent = v.title; $('.mono', b).textContent = v.meta;
    b.onclick = () => { show(v, true); $('.screen').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    $('.thumbs', sec).append(b);
  }
  main.append(sec);
}
const more = el('p', 'else');
more.innerHTML = '<span class="mono">Watch elsewhere</span>' + socials.filter(([t]) => t !== 'GitHub').map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}<small>@whosamberella</small></a>`).join('');
main.append(more);

show(all[0], false);
