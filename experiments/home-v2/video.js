// Video: the films on a curved strip, like a reel held up to the light (the ring of the old Video page:
// ../petal-study/teaching-ring.js). Two reels, Tutorials and Films; one is on the ring at a time. Drag, scroll
// sideways or use the arrows to turn it: the one in the centre comes forward in colour and is captioned below.
// Click it (or Enter, or Play) and it plays in a dark room over the page; click a side one to bring it round.
// While a film plays the butterfly keeps still and the ordinary pointer returns.
import { bar, companion, socials, $, el, esc } from './page.js';
import { teachingGroups, teachingFeatured, teachingTopics } from '../../src/data/teaching.js';
import { films } from '../../src/data/site.js';
import { videoPoster } from '../../src/data/video-posters.js';

bar('video');
const yt = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const watchUrl = v => v.youtube ? `https://www.youtube.com/watch?v=${v.youtube}${v.start ? '&t=' + v.start + 's' : ''}` : v.url || '';

// Tutorials in the order of their topics (as on the old page), each tagged with its topic; the featured one first.
const tutorialList = (() => {
  const all = teachingGroups.flatMap(g => g.videos.map(v => ({ ...v, publisher: v.publisher || 'TRAE · YouTube' })));
  const key = v => v.youtube || v.url, byKey = new Map(all.map(v => [key(v), v]));
  const ordered = teachingTopics.flatMap(t => t.videos.map(id => byKey.get(id) && { ...byKey.get(id), topic: t.title })).filter(Boolean);
  for (const v of all) if (!ordered.some(o => key(o) === key(v))) ordered.push(v);   // any not filed under a topic
  const f = ordered.findIndex(v => v.youtube === teachingFeatured);
  if (f > 0) ordered.unshift(...ordered.splice(f, 1));
  return ordered.map(v => ({ title: v.title, note: v.summary || '', meta: v.topic || '', by: v.publisher, youtube: v.youtube, url: v.url, start: v.start || 0, smallThumb: v.smallThumb }));
})();
const filmList = films.map(f => ({ title: f.title, note: '', meta: f.kind || 'Film', src: f.src, youtube: f.youtube, poster: f.youtube ? yt(f.youtube) : videoPoster(f.src) }));
const reels = { tutorials: { title: 'Tutorials', list: tutorialList }, films: { title: 'Films', list: filmList } };

const main = $('main');
main.innerHTML = `<header class="page-head vhead"><h1>Video</h1>
    <div class="reels" role="tablist" aria-label="Reels">${Object.entries(reels).map(([k, r]) => `<button type="button" role="tab" data-reel="${k}">${r.title}<sup>${r.list.length}</sup></button>`).join('')}</div></header>
  <div class="ring"></div>
  <div class="ring-foot">
    <div class="cap" aria-live="polite"><p class="mono"></p><h2></h2><p class="note"></p><p class="ways"></p></div>
    <div class="steps"><button type="button" class="step" aria-label="Previous video">←</button><button type="button" class="step" aria-label="Next video">→</button></div>
  </div>
  <ul class="sr-only"></ul>
  <dialog class="theatre" aria-label="Video"><button type="button" class="close" aria-label="Close">×</button><div class="screen"></div></dialog>`;
const host = $('.ring'), cap = $('.cap'), theatre = $('.theatre'), screen = $('.screen', theatre);
const mate = companion();

const more = el('p', 'else');
more.innerHTML = '<span class="mono">Watch elsewhere</span>' + socials.filter(([t]) => t !== 'GitHub').map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}<small>@whosamberella</small></a>`).join('');
main.append(more);

let ring = null, which = null, list = [];

// ---- the dark room
function play(v) {
  if (!v.youtube && !v.src) { if (v.url) open(v.url, '_blank', 'noopener'); return; }   // a post on X: it opens there
  screen.replaceChildren();
  if (v.youtube) {
    const f = el('iframe'); f.title = v.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = `https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0${v.start ? '&start=' + v.start : ''}`;
    screen.append(f);
  } else { const m = el('video'); m.src = v.src; m.poster = v.poster; m.controls = true; m.autoplay = true; m.playsInline = true; screen.append(m); }
  theatre.showModal();
  if (mate) mate.pause(true);
}
$('.close', theatre).onclick = () => theatre.close();
theatre.addEventListener('click', e => { if (e.target === theatre) theatre.close(); });
theatre.addEventListener('close', () => { screen.replaceChildren(); if (mate) mate.pause(false); $('canvas', host)?.focus({ preventScroll: true }); });

// ---- the caption of the one in the centre
function describe(v, i) {
  $('.mono', cap).textContent = [`${String(i + 1).padStart(2, '0')} / ${list.length}`, v.meta, v.by].filter(Boolean).join(' · ');
  $('h2', cap).textContent = v.title;
  $('.note', cap).textContent = v.note;
  const u = watchUrl(v);
  $('.ways', cap).classList.add('links'); $('.ways', cap).innerHTML = `<button type="button" class="go">Play</button>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${v.youtube ? 'Watch on YouTube' : 'Open the post'}</a>` : ''}`;
  $('.go', cap).onclick = () => play(v);
}

// ---- the ring (three.js loads with it)
const ringModule = import('../petal-study/teaching-ring.js');
async function show(key, fromHash) {
  if (!reels[key]) key = 'tutorials';
  if (key === which) return;
  which = key; list = reels[key].list;
  for (const b of document.querySelectorAll('[data-reel]')) b.setAttribute('aria-selected', b.dataset.reel === key);
  $('.sr-only').innerHTML = list.map(v => `<li><a href="${esc(watchUrl(v))}">${esc(v.title)}</a></li>`).join('');
  describe(list[0], 0);
  if (!fromHash) history.replaceState(null, '', key === 'tutorials' ? location.pathname + location.search : '#' + key);
  const { mountRing } = await ringModule;
  if (which !== key) return;
  ring?.destroy();
  ring = mountRing(host, list, { start: 0, onFocus: describe, onOpen: v => play(v), isPaused: () => theatre.open });
  $('canvas', host)?.setAttribute('aria-label', `${reels[key].title}. Use the left and right arrow keys to turn, Enter to play.`);
}
for (const b of document.querySelectorAll('[data-reel]')) b.onclick = () => show(b.dataset.reel);
const [prev, next] = document.querySelectorAll('.step');
prev.onclick = () => ring?.step(-1); next.onclick = () => ring?.step(1);
addEventListener('hashchange', () => show(location.hash.slice(1), true));
show(location.hash.slice(1), true);
