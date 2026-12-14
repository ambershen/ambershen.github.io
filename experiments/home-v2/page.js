// Shared by the home-v2 variations: the top bar, the work rows, the index, the foot, and the wall.
import { createHouse } from './house.js';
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
    <nav aria-label="Sections">${PAGES.map(([k, t, u]) => `<a href="${u}"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="wide" href="/about/#contact" data-contact>Contact</a></nav>`;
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
  sec.innerHTML = `<h2 class="h small">Also</h2><ul>${more.map(m => `<li><a href="${m.url}"><b>${esc(m.title)}</b><span>${esc(m.note)}</span></a></li>`).join('')}</ul>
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
// Away from the home page, the last butterfly the visitor hatched is the pointer: it is exactly where the mouse
// is (no easing) and always upright, like an arrow; carried quickly it leaves a fine line that soon fades.
// Its head is the exact point. Over anything that can be clicked it grows a little, and lands on a word (see perch); it never fades, as it is the only pointer there is. Touch screens have no pointer, so there is none.
const FINE = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export function flyCursor(house, canvas) {
  if (!FINE()) return null;
  const root = document.documentElement;
  let px = 0, py = 0, seen = false, fly = null, off = false;
  const anchor = () => [px, py + (fly ? fly.scale * 0.55 : 0)];   // its head is the point: the butterfly hangs just below, so it does not cover what is pointed at
  let ghost = false;   // over something to click (a word in the bar, a link) it grows a little (see onFrame below)
  // Over a word that can be clicked it does not hang below the point: it lands on the word, as on a twig, and sits
  // on top of the letters, following the mouse along the word. Only words and small controls (as for the sink):
  // over a picture, a card or a link of two lines it stays the pointer.
  let perch = null;
  const perchable = e => { if (e.ownerDocument !== document) return false; const r = e.getBoundingClientRect(); return r.height <= 64 && e.getClientRects().length <= 1 && !e.closest('dialog'); };   // (a word in a framed page is measured in that page: it stays the pointer there)
  const range = document.createRange();
  const onWord = () => {
    if (!perch?.isConnected || !fly) return anchor();
    range.selectNodeContents(perch);
    let r = range.getBoundingClientRect(), fs = parseFloat(getComputedStyle(perch).fontSize) || 14;
    if (!r.width) { r = perch.getBoundingClientRect(); fs = r.height * 0.7; }   // no text (an icon): its top edge
    const top = r.top + r.height / 2 - fs * 0.36;                                // the top of the capitals: the twig
    const x = Math.min(r.right - 4, Math.max(r.left + 4, px));
    return [x, top - fly.scale * 0.56];                                           // the body above it, the tail just touching
  };
  const carry = () => { if (fly && seen && !off) house.setMode(fly, perch ? 'land' : 'follow', perch ? onWord : anchor); };
  const rest = () => { if (fly) house.setMode(fly, 'free'); };
  const sync = () => { root.classList.toggle('fly', !!fly && seen && !off); if (canvas && !off) canvas.style.opacity = 1; };
  const move = (x, y, target) => {
    px = x; py = y;
    const inDialog = !!target.closest?.('dialog');   // a dialog is above the wall: there the ordinary pointer returns
    if (!seen || inDialog !== off) { seen = true; off = inDialog; off ? rest() : carry(); sync(); }
    const t = target.closest?.('a, button, summary') || null;
    if (!!t !== ghost) { ghost = !!t; sync(); }
    const p = t && !off && perchable(t) ? t : null;
    if (p !== perch) { perch = p; carry(); }
  };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY, e.target); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { seen = false; rest(); sync(); });
  house.onFrame((T, dt) => { if (fly) fly.big += ((ghost ? 0.4 : 0.32) - fly.big) * Math.min(1, dt * 10); });   // pointer-sized; a little bigger over something to click
  return {
    // this butterfly is the pointer now; the one before it goes back to the wall, and leaves in its own time
    take(f) {
      if (fly && fly !== f) { const old = fly; house.setMode(old, 'free'); old.guide = null; old.life = old.t + 20; }
      fly = f; if (!f.guide) f.guide = { key: 'pointer', orbit: 10 }; f.life = Infinity; f.z = 1;
      carry(); sync();
    },
    hold(v) { off = v; v ? rest() : carry(); sync(); },   // e.g. while a film plays
    point(x, y) { move(x, y, document.elementFromPoint(x, y) || document.body); },   // something other than the mouse is pointing (a hand before the camera)
    // A page of this site shown in a frame (a case study's text) has a pointer of its own: hand its moves on, and hide its arrow
    adopt(frame) {
      const doc = frame.contentDocument; if (!doc) return;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent: '*{cursor:none!important}' }));
      doc.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = frame.getBoundingClientRect(); move(e.clientX + r.left, e.clientY + r.top, e.target); }, { passive: true });
    },
  };
}

// On every page but the first, the wall is laid over the page and blended into it (ink on paper in light mode,
// light on black in dark), with one butterfly on it: the last one hatched, or a monarch if none was.
export function companion() {
  if (!FINE() || typeof randomGene !== 'function') return null;
  let ns = [];
  try { ns = JSON.parse(localStorage.getItem('hatched') || '[]').filter(Number.isFinite).slice(-1); } catch {}
  if (!ns.length) ns = [1];
  const canvas = el('canvas', 'over'); canvas.id = 'wall'; canvas.setAttribute('aria-hidden', 'true'); document.body.append(canvas);
  let house = null;
  try { house = createHouse({ canvas, count: 0, cast: 1, light: isLight(), paper: [1, 1, 1], fade: 0.045, glow: 0.25, guides: ns.map(n => ({ key: 'pointer', n, size: 0.32, orbit: 10 })) }); } catch (e) { console.warn(e); }
  if (!house) { canvas.remove(); return null; }
  house.bounds = (f, m) => [m, m + 64, house.W - m, house.H - m];
  house.tone.light = isLight() ? 1 : 0;
  onThemeChange(() => { house.tone.light = isLight() ? 1 : 0; });
  canvas.style.transition = 'opacity .25s';
  const cursor = flyCursor(house, canvas);
  if (cursor) cursor.take(house.guides[0]);
  window.HOUSE = house;
  return { house, adopt: frame => cursor && cursor.adopt(frame), point: (x, y) => cursor && cursor.point(x, y), pause(v) { house.pause(v); if (cursor) cursor.hold(v); canvas.style.opacity = v ? 0 : 1; } };   // paused: out of the way of what is playing
}
