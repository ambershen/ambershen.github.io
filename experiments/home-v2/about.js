import { bar, companion, statement, socials, $, el } from './page.js';
import { portraitFx } from './portrait-fx.js';
import { about } from '../../src/data/about.js';
import portrait from '../../me.jpg';

bar('about');
const main = $('main');
main.innerHTML = `<div class="about">
  <aside class="who"><div class="portrait"><img alt="Amber Shen"></div><h1></h1><ul></ul></aside>
  <div class="story"><p class="lead"><span></span>
    <span class="between">Somewhere between <i><button type="button" data-fx="art" disabled>art</button>,</i> <i><button type="button" data-fx="narrative" disabled>narrative</button>,</i> <i><button type="button" data-fx="code" disabled>code</button>,</i> and a little <i><button type="button" data-fx="chaos" disabled>chaos</button>.</i><small class="hint" aria-hidden="true">try the words</small></span></p><div class="record"></div></div></div>`;
$('.who img').src = portrait;
// the photo, with the flower's effects; the four words of the sentence switch them (it opens on chaos).
// Without them (an old browser, an error) the plain photo stays, and the words stay words.
const words = [...main.querySelectorAll('.between button')];
$('.who img').decode().then(() => {
  const fx = portraitFx($('.who img'), $('.who .portrait'));
  const mark = () => words.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fx === fx.fx)));
  words.forEach(b => {
    b.disabled = false;
    b.addEventListener('click', () => { $('.between').classList.add('tried'); fx.set(b.dataset.fx); mark(); });
  });
  mark();
  const between = $('.between'); between.classList.add('ready');
  // pointing at the photo shows where its switches are: the light runs along the four words once
  $('.who .portrait').addEventListener('pointerenter', () => {
    if (between.classList.contains('tried')) return;
    between.classList.remove('nudge'); void between.offsetWidth; between.classList.add('nudge');
  });
}).catch(e => console.warn(e));
$('.who h1').textContent = statement.name;
$('.who ul').innerHTML = socials.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('');
$('.lead span').textContent = about.intro;

const record = $('.record');
for (const sec of about.sections.filter(s => !s.hidden && s.entries.length)) {
  const box = el('section', 'rec'); box.append(el('h2', '', sec.title));
  for (const [date, org, role, text, url] of sec.entries) {
    // Experience reads "role, organisation"; Education and the rest read "organisation, detail"; Research: the project is the link
    const first = sec.title === 'Experience' ? role : sec.title === 'Research' ? role : org, second = sec.title === 'Experience' ? org : sec.title === 'Research' ? org : role;
    const row = `<span class="when"></span><span class="what"><b></b><span></span></span>`;
    const node = text ? el('details') : el('div', 'line-row');
    if (text) { node.innerHTML = `<summary>${row}<i aria-hidden="true">+</i></summary><p></p>`; $('p', node).textContent = text; } else node.innerHTML = row;
    $('.when', node).textContent = date;
    const b = $('.what b', node);
    b.textContent = first;
    if (url) { const p = el('span', 'links'), a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Read'; a.setAttribute('aria-label', 'Read: ' + first); p.append(a); node.append(p); }   // the way in, a pinned tag as under Selected work
    $('.what span', node).textContent = second;
    box.append(node);
  }
  record.append(box);
}

companion();
