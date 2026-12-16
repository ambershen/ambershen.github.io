// Shared by the home-v2 variations: the top bar, the work rows, the index, the foot, and the wall.
import { createHouse } from './house.js';
import { butterflyLook, cursorCss, trail } from './cursor.js';
import { themeToggle, isLight, onThemeChange } from '../../src/theme.js';
import { statement, heading, leads, others, pieces, more, socials } from './data.js';
import '../../src/contact.js';   // the site's own contact dialog: any [data-contact] opens it

export { statement, heading, leads, others, pieces, socials, isLight, esc, ext };
export const $ = (s, el = document) => el.querySelector(s);
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const PHONE = matchMedia('(max-width: 760px)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ext = url => /^https?:/.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';

// ---- the top bar: the same on every page, every section a plain link
const PAGES = [['work', 'Work', '/work/'], ['sketchbook', 'Sketchbook', '/sketchbook/'], ['video', 'Video', '/video/'], ['about', 'About', '/about/']];
export function bar(current) {
  const h = el('header', 'bar');
  h.innerHTML = `<a class="name" href="/">${esc(statement.name)}</a>
    <nav aria-label="Sections">${PAGES.map(([k, t, u]) => `<a href="${u}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
  $('nav', h).append(themeToggle());
  document.body.prepend(h);
  const solid = () => h.classList.toggle('solid', current === 'sketchbook' || scrollY > (current === 'home' ? innerHeight * 0.85 : 24));   // (the sketchbook's pictures pass under it)   // over content it needs a ground of its own
  addEventListener('scroll', solid, { passive: true }); solid();
  sinkOnHover();   // every page has the bar, so every page has this
}

// ---- the four lead entries as rows: media, then what it is and the ways in
export function workSection(parent, { heading = 'Selected work' } = {}) {
  const sec = el('section', 'work'); sec.id = 'work';
  sec.append(el('h2', 'h', esc(heading)));
  leads.forEach((p, i) => {
    const row = el('article', 'row');
    const media = p.stills
      ? `<span class="trio">${p.stills.map(s => `<img src="${s}" alt="" loading="lazy">`).join('')}</span>`
      : `<img src="${p.poster}" alt="" loading="lazy">${p.loop ? `<video muted loop playsinline preload="none" data-src="${p.loop}" poster="${p.poster}"></video>` : ''}`;
    row.innerHTML = `<a class="media" href="${p.href}" tabindex="-1" aria-hidden="true">${media}</a>
      <div class="txt">
        <p class="lab"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(p.kind)}</span><span>${esc(p.form)}</span></p>
        <h3><a href="${p.href}">${esc(p.title)}</a></h3>
        ${p.question ? `<p class="q">${esc(p.question)}</p>` : ''}
        <p class="line">${esc(p.line)}</p>
        ${p.parts ? `<p class="parts">${p.parts.map(l => `<a href="${l.url}"${ext(l.url)}>${esc(l.label)}</a>`).join('')}</p>` : ''}
        <p class="links">${p.links.map(l => `<a href="${l.url}"${ext(l.url)}>${esc(l.label)}</a>`).join('')}</p>
      </div>`;
    sec.append(row);
  });
  parent.append(sec);
  // a row's film plays while the row is on screen
  const io = new IntersectionObserver(es => { for (const e of es) { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); } }, { threshold: 0.35 });
  sec.querySelectorAll('video').forEach(v => io.observe(v));
  return sec;
}

export function indexSection(parent) {
  const sec = el('section', 'more');
  // More work opens in place, as a job on About does, into a small picture of every piece
  const shelf = `<div class="shelf">${pieces.map(p => `<a href="/work/#${p.id}"><span class="pic"><img src="${p.stills ? p.stills[0] : p.poster}" alt="" loading="lazy"></span><b>${esc(p.title)}</b></a>`).join('')}</div>`;
  sec.innerHTML = `<h2 class="h small">Also</h2><ul>${more.map(m => m.title === 'More work'
    ? `<li><details><summary><b>${esc(m.title)}</b><span>${esc(m.note)}</span><i aria-hidden="true">+</i></summary>${shelf}</details></li>`
    : `<li><a href="${m.url}"><b>${esc(m.title)}</b><span>${esc(m.note)}</span></a></li>`).join('')}</ul>
    <p class="foot">${socials.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}</p>`;
  parent.append(sec);
}

// ---- the wall. Returns null without WebGL2 or the butterfly files; the page still reads without it.
export function wall(opts = {}) {
  const canvas = $('#wall');
  let house = null;
  try { if (typeof randomGene === 'function') house = createHouse({ canvas, cast: 40, light: isLight(), fade: 0.0035, ...opts }); } catch (e) { console.warn(e); }
  if (!house) { document.body.classList.add('nogl'); return null; }
  house.bounds = () => [-1e5, -1e5, 1e5, 1e5];
  house.tone.light = isLight() ? 1 : 0;
  onThemeChange(() => { house.tone.light = isLight() ? 1 : 0; });
  // below the first screen the page is opaque: the wall stops, and leaves the GPU alone
  const idle = () => house.pause(scrollY > innerHeight * 1.05);
  addEventListener('scroll', idle, { passive: true }); idle();
  window.HOUSE = house;
  return house;
}

// ---- a word that is pointed at sinks a little, as if the butterfly had landed on it, and springs back when it leaves.
// Only words and small controls: a link around a whole picture (a card) stays still, and so does a link that runs
// over two lines or is already moved by its own CSS. With reduced motion nothing moves.
function sinkOnHover() {
  if (!FINE() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let now = null, anim = null;
  const how = e => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.height > 64 || e.getClientRects().length > 1 || (cs.translate && cs.translate !== 'none')) return null;
    if (cs.display !== 'inline') return ['translate', '0 0', '0 2px'];
    return cs.position === 'static' || cs.position === 'relative' ? ['top', '0px', '2px'] : null;   // translate does nothing to an inline box
  };
  // from: where the word is now (read before its sinking is cancelled), so a word left halfway down comes up from there
  const go = (e, down, from) => {
    const k = how(e); if (!k) return null;
    const [prop, up, low] = k, v = from?.[prop], start = down ? up : !v || v === 'none' || v === 'auto' ? up : v;
    if (!down && start === up) { if (prop === 'top') e.style.position = ''; return null; }   // it had not moved: nothing to spring back
    if (prop === 'top' && down) e.style.position = 'relative';
    const a = e.animate([{ [prop]: start }, { [prop]: down ? low : up }],
      down ? { duration: 280, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' }   // it takes the weight, softly
           : { duration: 520, easing: 'cubic-bezier(.34,1.35,.64,1)' });                // and comes back up, only just past
    if (!down) a.onfinish = () => { if (prop === 'top') e.style.position = ''; };
    return a;
  };
  addEventListener('pointerover', ev => {
    if (ev.pointerType === 'touch') return;
    const t = ev.target.closest?.('a, button, summary') || null;
    if (t === now) return;
    if (now && anim) { const cs = getComputedStyle(now), from = { translate: cs.translate, top: cs.top }; anim.cancel(); go(now, false, from); }
    now = t; anim = t && !t.closest('dialog') ? go(t, true) : null;
  }, { passive: true });
}

// ---- the butterfly is the pointer.
// Away from the home page, the last butterfly the visitor hatched is the pointer (or a monarch, if none was).
// It is the system's own cursor, a small picture of the butterfly (cursor.js), so it is exactly where the mouse is,
// with no delay; its head is the point, and over anything to click it is a little bigger. Carried quickly it leaves
// a fine line that soon fades. In a dialog the ordinary pointer returns (base.css). Touch screens have no pointer.
const FINE = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
// The home page asks for it worn later ({ on: false }): it turns it on and off (on), and dresses it in the newest
// butterfly hatched there (wear).
const lastHatched = () => { try { const ns = JSON.parse(localStorage.getItem('hatched') || '[]').filter(Number.isFinite); if (ns.length) return ns[ns.length - 1]; } catch {} return 0; };
export function companion({ on = true } = {}) {
  if (!FINE() || typeof randomGene !== 'function') return null;
  let n = lastHatched() || 1;
  let look;
  try { look = butterflyLook(n); } catch (e) { console.warn(e); return null; }
  let css = cursorCss(look);
  const style = el('style', null, css); document.head.append(style);
  const root = document.documentElement;
  if (on) root.classList.add('fly');
  const line = trail(look);
  let paused = false;
  // every point the mouse went through, not only one a frame, so a quick stroke is a smooth line
  const follow = (e, dx = 0, dy = 0) => {
    if (e.pointerType === 'touch' || paused || !root.classList.contains('fly') || e.target.closest?.('dialog')) return;
    const all = e.getCoalescedEvents?.();
    for (const p of all?.length ? all : [e]) line.add(p.clientX + dx, p.clientY + dy, p.timeStamp);
  };
  addEventListener('pointermove', e => follow(e), { passive: true });
  return {
    // A page of this site shown in a frame (a case study's text): the same cursor there, and its moves drawn here
    adopt(frame) {
      const doc = frame.contentDocument; if (!doc) return;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent: css }));
      doc.documentElement.classList.add('fly');
      doc.addEventListener('pointermove', e => { const r = frame.getBoundingClientRect(); follow(e, r.left, r.top); }, { passive: true });
    },
    point(x, y) { if (!paused) line.add(x, y); },   // something other than the mouse is pointing (a hand before the camera): the line follows it
    pause(v) { paused = v; if (v) line.clear(); },  // e.g. while a film plays
    on(v) { root.classList.toggle('fly', v); if (!v) line.clear(); },
    wear(next = lastHatched()) {                    // the newest butterfly, if it is not the one worn already
      if (!next || next === n) return;
      try { Object.assign(look, butterflyLook(next)); n = next; style.textContent = css = cursorCss(look); } catch (e) { console.warn(e); }
    },
  };
}
