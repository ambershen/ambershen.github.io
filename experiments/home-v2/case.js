// A case study as a page of its own: case.html?p=<lead id>. Arriving from the Work page, the row's picture
// grows into the stage (a view transition: both carry the name piece-<id>); so does going on to the next.
import { bar, companion, leads, $ } from './page.js';
import { caseView, leadOf } from './case-view.js';

bar('work');
const p = leadOf(new URLSearchParams(location.search).get('p')) || leads[0];
document.title = `${p.title} — Amber Shen`;
const mate = companion();
$('main').append(caseView(p, { mate, back: { label: 'Work', href: './work.html' }, next: { href: nx => './case.html?p=' + nx.id } }));
addEventListener('keydown', e => {   // the arrows walk through the lead pieces
  if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = leads.indexOf(p);
  if (e.key === 'ArrowRight') location.href = './case.html?p=' + leads[(i + 1) % leads.length].id;
  if (e.key === 'ArrowLeft') location.href = './case.html?p=' + leads[(i + leads.length - 1) % leads.length].id;
});
