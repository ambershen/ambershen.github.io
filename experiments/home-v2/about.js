// About: the person first, then the record. Content is src/data/about.js (the introduction, the bio, and every
// entry's description, which the current About page does not show). Each job opens to what was done there.
// The dashed boxes are places for the personal writing still to come; they are prompts, not copy.
import { bar, companion, statement, socials, $, el } from './page.js';
import { about } from '../../src/data/about.js';
import portrait from '../../me.jpg';

bar('about');
const main = $('main');
main.innerHTML = `<div class="about">
  <aside class="who"><img alt="Amber Shen"><p class="mono"></p><h1></h1><ul></ul></aside>
  <div class="story"><p class="lead"></p><p class="bio"></p><div class="slots"></div><div class="record"></div></div></div>`;
$('.who img').src = portrait;
$('.who .mono').textContent = statement.role; $('.who h1').textContent = statement.name;
$('.who ul').innerHTML = '<li><button type="button" data-contact>Say hello</button></li>' + socials.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('');
$('.lead').textContent = about.intro; $('.bio').textContent = about.bio;

// TO WRITE: replace each prompt with a paragraph (or delete the box). Nothing here is shown as copy.
const SLOTS = [
  ['What I want to research', 'The questions you want to work on, and why now. Two or three sentences a faculty reader can quote.'],
  ['How I got here', 'The path in your own words: engineering, product, storytelling, and what turned you toward art and technology.'],
  ['Outside of work', 'Whatever personal detail you want a reader to know.'],
];
// the prompts show in npm run dev only; the live site leaves them out
if (import.meta.env.DEV) for (const [t, p] of SLOTS) { const s = el('div', 'slot'); s.innerHTML = '<b></b><p></p>'; $('b', s).textContent = 'To write · ' + t; $('p', s).textContent = p; $('.slots').append(s); }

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
