// Work, two ways of opening a piece (the page says which with data-open on <main>):
//   "page"  — a piece is a page of its own (case.html?p=<id>); its picture grows from the row into the page's stage
//   "place" — a piece opens where it stands in the list, and closes back into it; the address keeps #<id>
import { bar, companion, indexSection, leads, others as rest, pieces, $, el, esc, ext } from './page.js';
import { caseView, leadOf } from './case-view.js';
import { flashCover, loopCover } from './covers.js';

bar('work');
const main = $('main'), inPlace = main.dataset.open === 'place';
main.innerHTML = `<header class="page-head"><h1>Work</h1>${inPlace ? '' : '<p class="lede mono">Earlier variation · opens as its own page</p>'}</header>
  <div class="split"><nav class="others" aria-label="Other work" hidden></nav><section class="rows"></section></div>`;
const rows = $('.rows'), others = $('.others'), mate = companion();
const href = p => inPlace ? '#' + p.id : './case.html?p=' + p.id;

const byId = {};
leads.forEach((p, i) => {
  const row = el('article', 'row'); row.id = 'row-' + p.id; byId[p.id] = row;
  const media = p.stills ? `<span class="trio">${p.stills.map(s => `<img src="${s}" alt="" loading="lazy">`).join('')}</span>`
    : `<img src="${p.poster}" alt="" loading="lazy">${p.loop ? `<video muted loop playsinline preload="none" data-src="${p.loop}" poster="${p.poster}"></video>` : ''}`;
  row.innerHTML = `<a class="media" href="${href(p)}" tabindex="-1" aria-hidden="true" style="view-transition-name: piece-${p.id}">${media}</a>
    <div class="txt">
      <p class="lab"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(p.kind)}</span><span>${esc(p.form)}</span></p>
      <h3><a href="${href(p)}">${esc(p.title)}</a></h3>
      ${p.question ? `<p class="q">${esc(p.question)}</p>` : ''}
      <p class="line">${esc(p.line)}</p>
      ${p.links.length ? `<p class="links">${p.links.map(l => l.label === 'Read' ? `<a href="${href(p)}">Read</a>` : `<a href="${l.url}"${ext(l.url)}>${esc(l.label)}</a>`).join('')}</p>` : ''}
    </div><div class="slot"></div>`;
  // a row's film plays while it is pointed at
  const v = $('video', row);
  if (v) { row.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }); row.addEventListener('pointerleave', () => v.pause()); }
  rows.append(row);
});
// ---- the rest of the work: smaller, three to a row, under its own heading. Each opens in place like a lead.
{
  const head = el('header', 'tiles-head', '<h2>More work</h2>'); head.id = 'more';
  const grid = el('div', 'tiles');
  rest.forEach(p => {
    const row = el('article', 'row tile'); row.id = 'row-' + p.id; byId[p.id] = row;
    row.innerHTML = `<a class="media" href="${href(p)}" tabindex="-1" aria-hidden="true"><img src="${p.poster}" alt="" loading="lazy">${p.loop ? `<video muted loop playsinline preload="none" data-src="${p.loop}" poster="${p.poster}"></video>` : ''}</a>
      <div class="txt">
        <p class="lab">${[p.kind, p.form].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('')}</p>
        <h3><a href="${href(p)}">${esc(p.title)}</a></h3>
        <p class="line">${esc(p.line)}</p>
        ${p.links.length ? `<p class="links">${p.links.map(l => l.label === 'Read' ? `<a href="${href(p)}">Read</a>` : `<a href="${l.url}"${ext(l.url)}>${esc(l.label)}</a>`).join('')}</p>` : ''}
      </div><div class="slot"></div>`;
    if (p.cover) $('.media', row).replaceChildren(p.cover.flash ? flashCover(p.cover.flash) : loopCover(p.cover.loop, p.poster));
    const v = !p.cover && $('video', row);   // a film that plays while the tile is pointed at
    if (v) { row.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }); row.addEventListener('pointerleave', () => v.pause()); }
    grid.append(row);
  });
  rows.append(head, grid);
}
indexSection(main);

if (inPlace) {
  // While a piece is open the others wait in a column beside it (a strip above it on a phone), each a picture and a
  // name: one click goes from piece to piece without going back to the list.
  others.innerHTML = '<button type="button" class="all mono">← All work</button>' + pieces.map((p, i) =>
    `<a href="#${p.id}" data-id="${p.id}"><span class="pic"><img src="${p.stills ? p.stills[0] : p.poster}" alt=""></span><span class="mono">${String(i + 1).padStart(2, '0')}</span><b>${esc(p.title)}</b></a>`).join('');
  let open = null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, split = $('.split'), headEl = $('.page-head');
  const mark = () => { for (const a of others.querySelectorAll('a')) a.toggleAttribute('aria-current', a.dataset.id === open); };
  function close(quiet) {
    if (!open) return;
    const row = byId[open]; open = null;
    $('.slot', row).replaceChildren(); row.classList.remove('open'); split.classList.remove('has-open'); others.hidden = true; headEl.hidden = false; mark();
    if (!quiet) { history.replaceState(null, '', location.pathname + location.search); row.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  }
  // from: the rectangle of the picture that was clicked (in the list, or in the column), which grows into the stage
  function show(id, from, fromHash) {
    const p = leadOf(id); if (!p || open === id) return;
    close(true);
    const row = byId[id];
    open = id; row.classList.add('open'); split.classList.add('has-open'); others.hidden = false; headEl.hidden = true; mark();
    const view = caseView(p, { mate, back: { label: 'All work', onClick: () => close() }, next: { onClick: nx => show(nx.id) } });
    $('.slot', row).append(view);
    if (!fromHash) history.replaceState(null, '', '#' + id);
    scrollTo({ top: 0, behavior: 'instant' });
    others.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const stage = $('.stage', view), to = stage?.getBoundingClientRect();   // (only a piece with nothing to read has one)
    if (!still && from && to?.width) stage.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  }
  split.addEventListener('click', e => {
    if (e.target.closest('.others .all')) { close(); return; }
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const id = a.hash.slice(1), pic = a.closest('.others') ? $('.pic', a) : $('.media', byId[id]);
    show(id, pic?.getBoundingClientRect());
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close(); });
  addEventListener('hashchange', () => { const id = location.hash.slice(1); id ? show(id, null, true) : close(true); });
  if (location.hash) show(location.hash.slice(1), null, true);
}
// #more: the pictures above it load after the jump and push it down, so it is found again once they have
if (location.hash === '#more') addEventListener('load', () => $('#more')?.scrollIntoView({ block: 'start' }), { once: true });
