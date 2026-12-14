// C · Index. The four entries are the first thing read, as a list. Each has a butterfly on the wall beside
// it, with its name; point at an entry (or its butterfly) and the butterfly lands on the entry's picture.
import { bar, workSection, indexSection, wall, statement, leads, $, el, PHONE } from './page.js';

bar('home');
$('.role').textContent = statement.role; $('.statement').textContent = statement.line;
const list = $('.list'), preview = $('.preview'), tags = $('#tags');
const rows = leads.map((p, i) => {
  const li = el('li'), a = el('a'); a.href = p.href;
  a.innerHTML = `<p class="lab"><b>${String(i + 1).padStart(2, '0')}</b><span></span><span></span></p><b></b>`;
  const [k, f] = a.querySelectorAll('.lab span'); k.textContent = p.kind; f.textContent = p.form;
  a.querySelector(':scope > b').textContent = p.title;
  li.append(a); list.append(li); return a;
});
workSection($('main'), { heading: 'The work, in detail' }); indexSection($('main'));

const phone = PHONE.matches;
const house = wall({ count: phone ? 0 : 6, guides: leads.map(p => ({ key: p.id, n: p.n, size: phone ? 0.9 : 1.15, orbit: 14 })) });
let active = -1;
const landing = () => { const r = preview.getBoundingClientRect(); return [r.left + r.width * 0.8, r.top - 44]; };   // it lands on the top edge of the picture
function setActive(i) {
  if (i === active) return;
  const was = active; active = i;
  list.classList.toggle('has-on', i >= 0);
  rows.forEach((a, k) => a.classList.toggle('on', k === i));
  preview.classList.toggle('on', i >= 0);
  if (i >= 0) { preview.querySelector('img').src = leads[i].poster; preview.querySelector('figcaption').textContent = leads[i].question || leads[i].line; }
  if (!house) return;
  const G = house.guides;
  if (was >= 0) { G[was].guide.rush = 0; house.setMode(G[was], 'free'); }
  if (i >= 0 && !PHONE.matches) { G[i].guide.rush = 4; house.setMode(G[i], 'perch', landing); }
}
rows.forEach((a, i) => {
  a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') setActive(i); });
  a.addEventListener('pointerleave', () => setActive(-1));
  a.addEventListener('focus', () => setActive(i)); a.addEventListener('blur', () => setActive(-1));
});

if (house) {
  const G = house.guides;
  house.tone.ambient = 0.25; house.tone.dim = 0.8;   // the others are grey: the four that mean something keep their colour
  const side = () => { house.region = PHONE.matches ? [0.05, 0.95, 0.1, 0.95] : [0.58, 0.97, 0.12, 0.9]; };
  side(); addEventListener('resize', side);
  house.bounds = (f, m) => PHONE.matches ? [m, m + 60, house.W - m, house.H - m] : [house.W * 0.58 + m, m + 70, house.W - m, house.H - m - 30];
  // everyone starts on their own side of the page, apart from one another
  const [rx0, rx1, ry0, ry1] = house.region;
  for (const f of house.flies) if (!f.guide) { f.x = house.W * (rx0 + (rx1 - rx0) * Math.random()); f.y = house.H * (ry0 + (ry1 - ry0) * Math.random()); }
  G.forEach((f, i) => { f.x = house.W * (rx0 + (rx1 - rx0) * (0.25 + 0.5 * (i % 2))); f.y = house.H * (ry0 + (ry1 - ry0) * (0.15 + 0.7 * i / (G.length - 1))); });
  G.forEach((f, i) => { f.tag = el('div', 'tag'); f.tag.textContent = leads[i].short; tags.append(f.tag); f.dimNow = 1; });
  // a butterfly is a way in too
  const over = (x, y) => scrollY < innerHeight * 0.5 ? house.hit(x, y, { guidesOnly: true, reach: 1.3 }) : null;
  let fromFly = false;
  addEventListener('pointermove', e => {
    if (e.target.closest('.list a, .bar, .proto-switch')) { document.body.classList.remove('over'); fromFly = false; return; }
    const f = over(e.clientX, e.clientY);
    document.body.classList.toggle('over', !!f);
    if (f) { fromFly = true; setActive(G.indexOf(f)); } else if (fromFly) { fromFly = false; setActive(-1); }
  });
  addEventListener('click', e => { if (e.target.closest('a, button')) return; const f = over(e.clientX, e.clientY); if (f) location.href = f.guide.href || leads[G.indexOf(f)].href; });
  house.onFrame((T, dt) => {
    for (let i = 0; i < G.length; i++) for (let k = i + 1; k < G.length; k++) {   // the four keep clear of each other
      const a = G[i], b = G[k], d = Math.hypot(a.x - b.x, a.y - b.y), need = (a.scale + b.scale) * 1.15;
      if (d > need) continue;
      const ux = (b.x - a.x) / (d || 1), uy = (b.y - a.y) / (d || 1), push = (need - d) * 0.12;
      if (a.mode === 'free') { a.x -= ux * push; a.y -= uy * push; a.target = [a.x - ux * 400, a.y - uy * 400]; }
      if (b.mode === 'free') { b.x += ux * push; b.y += uy * push; b.target = [b.x + ux * 400, b.y + uy * 400]; }
    }
    G.forEach((f, i) => {
      f.dimNow += ((PHONE.matches ? 0.6 : active >= 0 && active !== i ? 0.4 : 1) - f.dimNow) * Math.min(1, dt * 5); f.dim = f.dimNow;
      f.tag.style.transform = `translate(${(f.x - f.scale * 0.8).toFixed(1)}px, ${(f.drawY + scrollY - f.scale * 0.95 - 16).toFixed(1)}px)`;
      f.tag.style.opacity = active >= 0 && active !== i ? 0.25 : 1;
    });
  });
}
