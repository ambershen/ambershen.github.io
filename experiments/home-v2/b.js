// B · Specimen plate. Four frames, one for each lead entry, and in each a butterfly at rest, its wings
// slowly opening and closing. Point at a frame and its butterfly takes off and paints inside it.
import { bar, workSection, indexSection, wall, statement, leads, $, el, clamp } from './page.js';

bar('home');
$('.role').textContent = statement.role; $('.statement').textContent = statement.line;
const plate = $('.plate');
const frames = leads.map((p, i) => {
  const a = el('a', 'frame'); a.href = p.href;
  a.innerHTML = `<span class="no"><b>No. ${String(i + 1).padStart(2, '0')}</b><span></span></span>
    <span class="spot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/></svg></span>
    <span class="cap"><b></b><em></em></span>`;
  $('.no span', a).textContent = p.kind; $('.cap b', a).textContent = p.title; $('.cap em', a).textContent = p.question || p.line;
  plate.append(a); return a;
});
workSection($('main'), { heading: 'The work, in detail' }); indexSection($('main'));

const spot = i => frames[i].querySelector('.spot').getBoundingClientRect();
const centre = i => { const r = spot(i); return [r.left + r.width / 2, r.top + r.height / 2]; };
const house = wall({ count: 0, guides: leads.map((p, i) => ({ key: p.id, n: p.n, size: 1.3, mode: 'perch', rush: 4, orbit: 14, anchor: () => centre(i), at: () => centre(i) })) });

if (house) {
  let hovered = -1;
  const G = house.guides;
  G.forEach(f => { f.perched = true; f.settle = 1; f.dimNow = 1; });
  frames.forEach((a, i) => {
    const on = () => { hovered = i; house.setMode(G[i], 'hover', () => centre(i)); };
    const off = () => { if (hovered === i) hovered = -1; G[i].guide.rush = 4; house.setMode(G[i], 'perch', () => centre(i)); };
    a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') on(); });
    a.addEventListener('pointerleave', off);
    a.addEventListener('focus', on); a.addEventListener('blur', off);
  });
  house.onFrame((T, dt) => {
    G.forEach((f, i) => {
      const r = spot(i), base = f.scale / (f.big || 1) || 60;
      const want = clamp(Math.min(r.width, r.height * 1.3) * 0.36 / base, 0.4, 3.2) * (hovered === i ? 1.12 : 1);
      f.big += (want - f.big) * Math.min(1, dt * 5);
      if (f.mode === 'perch' && f.perched) { f.x = r.left + r.width / 2; f.y = f.drawY = r.top + r.height / 2; }   // the frame may scroll: it stays in it
      f.dimNow += ((hovered >= 0 && hovered !== i ? 0.5 : 1) - f.dimNow) * Math.min(1, dt * 5); f.dim = f.dimNow;
    });
  });
}
