import { bar, companion, statement, socials, $, el } from './page.js';
import { portraitFx } from './portrait-fx.js';
import { about } from '../../src/data/about.js';
import portrait from '../../me.jpg';

bar('about');
const main = $('main');
main.innerHTML = `<div class="about">
  <aside class="who"><div class="portrait"><img alt="Amber Shen"></div><h1></h1><ul></ul></aside>
  <div class="story"><p class="lead"></p><div class="record"></div></div></div>`;
$('.who img').src = portrait;
// the photo, with one of the flower's effects; without it (an old browser, an error) the plain photo stays
$('.who img').decode().then(() => portraitFx($('.who img'), $('.who .portrait'))).catch(e => console.warn(e));
$('.who h1').textContent = statement.name;
$('.who ul').innerHTML = socials.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('');
$('.lead').textContent = about.intro;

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
    if (url) { const a = el('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = first; b.append(a); } else b.textContent = first;
    $('.what span', node).textContent = second;
    box.append(node);
  }
  record.append(box);
}

companion();
