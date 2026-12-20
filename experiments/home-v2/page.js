// Shared by the home-v2 variations: the top bar, the work rows, the index, the foot, and the wall.
import { createHouse } from './house.js';
import { butterflyLook, cachedLook, cursorCss, trail } from './cursor.js';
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
// the site's butterfly (public/favicon.svg), drawn in the ink of the page, beside the name: the way home
const MARK = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 96 96\" class=\"mark\" aria-hidden=\"true\" focusable=\"false\" stroke=\"currentColor\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"rotate(-10 48 48)\"><g stroke-width=\"2.8\"><path d=\"M46 40C38 27 24 14 10 13C5 14 4 19 7 22C4 25 5 31 9 33C7 37 11 43 17 45C26 49 38 49 46 46M46 49C36 49 22 50 16 58C12 62 13 67 16 69C14 73 17 79 22 80C24 85 31 86 35 82C41 78 45 66 46 57\"/><path d=\"M50.7 40.2C58.5 26.2 72.3 13.7 86.1 13.7C90.9 14.4 91.2 19.2 88.7 22C92.6 24.9 91.7 30.7 86.8 32.6C88.2 36.4 84.8 42.3 79 44.6C70.2 49.6 58.4 49.5 50.6 45.4M50.7 49.2C60.5 48.2 74.3 49.7 80.1 58.7C83.9 62.4 82.7 66.3 79.5 68.6C81.3 73.6 78.2 79.5 73.2 79.4C71.2 84.4 64.3 86.5 60.5 82.6C54.6 77.5 50.9 65.3 50.1 57.4\"/><path d=\"M48 35C45.2 42 45.4 60 48 74C50.6 60 50.8 42 48 35Z\"/><circle cx=\"48\" cy=\"31.5\" r=\"2.3\"/><path d=\"M47 29.5C45 22 40 16 33 13.5M49 29.5C51.5 22 57 16.5 64 13\"/></g><g stroke-width=\"1.5\"><path d=\"M46 41C38 34 30 30 24 30C28 36 36 42 46 44M24 30C18 26 13 20 10 14M24 30C17 30 11 27 7 22M27 34C20 35 13 35 9 33M33 39C26 41 20 43 17 45M46 51C38 54 28 60 16 68M46 53C38 60 30 70 22 80M46 55C43 64 39 74 35 82\"/><path d=\"M50.7 41.2C58.5 33.2 66.3 29.7 72.1 30.7C67.9 36.4 59.7 41.3 49.5 43.6M72.7 30.2C78.5 25.2 83.3 19.7 86.1 14.7M72.7 30.2C79.5 29.2 85.3 26.7 89.1 22.7M69.7 34.2C76.5 34.2 83.3 34.7 87.1 33.7M63.7 39.2C70.5 40.2 76.3 42.7 79.1 45.7M50.7 51.2C58.5 53.2 68.3 59.7 80.1 68.7M50.7 53.2C58.5 59.2 66.3 69.7 74.1 80.7M50.7 55.2C53.5 63.2 57.3 73.7 61.1 82.7\"/></g></g></svg>".replace(/<g stroke-width/g, '<g stroke="currentColor" stroke-width');
export function bar(current) {
  const h = el('header', 'bar');
  h.innerHTML = `<a class="name" href="/">${MARK}<span>${esc(statement.name)}</span></a>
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
      : `<img src="${p.poster}" alt="" loading="lazy">${p.loop ? `<video muted loop playsinline preload="none" data-src="${p.loop}"></video>` : ''}`;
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
// The edition (sketch.js and its species, ~95 KB gzipped) is only needed to draw a butterfly the pointer has not
// worn before: once drawn, its picture is kept (cursor.js: butterflyLook). So the pages other than home do not load
// it at all, and fetch it here, after the page is up, only when a new butterfly has to be drawn. Phones never do.
let edition = null;
export function loadEdition() {
  if (typeof randomGene === 'function') return Promise.resolve();
  return edition ??= ['species-data', 'sketch'].reduce((p, name) => p.then(() => new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = '/artwork/living-butterfly/' + name + '.js';
    sc.onload = ok; sc.onerror = no; document.head.append(sc);
  })), Promise.resolve());
}
// a butterfly's pointer: from what is kept if it was drawn before, else drawn once the edition is here
const lookOf = n => { const kept = cachedLook(n); if (kept) return Promise.resolve(kept); return loadEdition().then(() => butterflyLook(n)); };

export function companion({ on = true } = {}) {
  if (!FINE()) return null;
  let n = lastHatched() || 1;
  let look = null, css = '', line = null;
  const style = el('style'); document.head.append(style);
  const root = document.documentElement, frames = [], docs = [document];
  if (on) root.classList.add('fly');
  // Near the window's edges Chrome will not show a cursor picture bigger than 32px (it could cover the browser's
  // own bar), and shows the arrow instead. There the system cursor is hidden and the same picture is drawn here,
  // at the same point, so the butterfly never turns into the arrow.
  const ghost = el('img', 'fly-ghost'); ghost.alt = ''; ghost.setAttribute('aria-hidden', 'true'); ghost.hidden = true; document.body.append(ghost);
  let edge = false, ghostSrc = '';
  const HOVER = 'a, button, summary, label, select, [role=button], [role=tab]';
  const setEdge = v => { if (v === edge) return; edge = v; ghost.hidden = !v; for (const d of docs) d.documentElement?.classList.toggle('fly-edge', v); };
  const place = (x, y, target) => {
    if (!look || !root.classList.contains('fly') || target?.closest?.('dialog, textarea, input, select')) return setEdge(false);
    const L = target?.closest?.(HOVER) ? look.hover : look.normal, [hx, hy] = L.hot, B = 64;
    const W = root.clientWidth, H = root.clientHeight;
    const near = x - hx < 1 || y - hy < 1 || x + B - hx > W - 1 || y + B - hy > H - 1;
    setEdge(near);
    if (!near) return;
    if (ghostSrc !== L.x2) ghost.src = ghostSrc = L.x2;
    ghost.style.transform = `translate(${x - hx}px, ${y - hy}px)`;
  };
  const dress = l => {   // wear this butterfly: the cursor, and the colour of its line
    if (look) Object.assign(look, l); else look = l;
    style.textContent = css = cursorCss(look);
    for (const d of frames) d.textContent = css;
    if (!line) line = trail(look);
  };
  lookOf(n).then(dress, e => console.warn(e));
  let paused = false;
  // every point the mouse went through, not only one a frame, so a quick stroke is a smooth line
  const follow = (e, dx = 0, dy = 0) => {
    if (e.pointerType === 'touch') return;
    place(e.clientX + dx, e.clientY + dy, e.target);
    if (!line || paused || !root.classList.contains('fly') || e.target.closest?.('dialog')) return;
    const all = e.getCoalescedEvents?.();
    for (const p of all?.length ? all : [e]) line.add(p.clientX + dx, p.clientY + dy, p.timeStamp);
  };
  addEventListener('pointermove', e => follow(e), { passive: true });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) setEdge(false); });   // out of the window (or into a frame, which picks it up)
  // A page of this site shown in a frame (a case study's text, a live piece, a piece inside a case study): the same
  // cursor there, and its moves drawn here. Frames from elsewhere (YouTube) keep their own.
  const listened = new WeakSet();
  const watch = (scope, at) => {
    const hook = f => {
      if (listened.has(f)) return; listened.add(f);
      const go = () => { try { if (f.contentDocument?.documentElement) adopt(f, at); } catch { /* another origin */ } };
      f.addEventListener('load', go); go();
    };
    scope.querySelectorAll('iframe').forEach(hook);
    new MutationObserver(() => scope.querySelectorAll('iframe').forEach(hook)).observe(scope.body || scope, { childList: true, subtree: true });
  };
  function adopt(frame, at = () => [0, 0]) {
    const doc = frame.contentDocument; if (!doc || docs.includes(doc) || doc.URL === 'about:blank') return;
    docs.push(doc);
    const st = Object.assign(doc.createElement('style'), { textContent: css }); (doc.head || doc.documentElement).append(st); frames.push(st);
    doc.documentElement.classList.add('fly'); doc.documentElement.classList.toggle('fly-edge', edge);
    const off = () => { const r = frame.getBoundingClientRect(), [bx, by] = at(); return [bx + r.left, by + r.top]; };
    doc.addEventListener('pointermove', e => { const [ox, oy] = off(); follow(e, ox, oy); }, { passive: true });
    doc.addEventListener('pointerout', e => { if (!e.relatedTarget) setEdge(false); });
    if (doc.body) watch(doc, off); else doc.addEventListener('DOMContentLoaded', () => watch(doc, off));
  }
  watch(document, () => [0, 0]);
  return {
    adopt,
    point(x, y) { if (!paused && line) line.add(x, y); },   // something other than the mouse is pointing (a hand before the camera): the line follows it
    pause(v) { paused = v; if (v && line) line.clear(); },  // e.g. while a film plays
    on(v) { root.classList.toggle('fly', v); if (!v && line) line.clear(); },
    wear(next = lastHatched()) {                    // the newest butterfly, if it is not the one worn already
      if (!next || next === n) return;
      n = next; lookOf(next).then(l => { if (n === next) dress(l); }, e => console.warn(e));
    },
  };
}
