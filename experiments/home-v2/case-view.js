// One case study, built the same way wherever it is shown (its own page, or opened inside the Work page):
// the title, then straight into the reading (its first part holds the piece's main film), with a rail of its chapters.
// PROTOTYPE: the reading is the existing case-study page (/work/<slug>/?embed) in a frame as tall as its text,
// with that page's own title, contents and pager hidden. When a direction is chosen it should be rendered here directly.
import { pieces, el, esc, ext, isLight } from './page.js';
import { onThemeChange } from '../../src/theme.js';
import { caseStudies } from '../../src/data/case-studies.js';

export const leadOf = id => pieces.find(p => p.id === id);   // any piece of the Work page: the four leads, then the rest
export const nextOf = p => pieces[(pieces.indexOf(p) + 1) % pieces.length];

// opts: { mate (the companion, so the framed text shares the butterfly pointer), back: { label, href?, onClick? }, next: { href?, onClick? } }
export function caseView(p, opts = {}) {
  const study = p.slug && caseStudies.find(s => s.slug === p.slug);
  const root = el('article', 'case');
  // ---- title
  const head = el('header', 'case-head');
  const back = el(opts.back?.href ? 'a' : 'button', 'back mono', '← ' + esc(opts.back?.label || 'Work'));
  if (opts.back?.href) back.href = opts.back.href; else { back.type = 'button'; back.onclick = opts.back?.onClick; }
  // the title, a small label over it if the piece has one, and under it the piece's question, if it has one
  head.append(back);
  if (p.label) head.append(el('p', 'lab', `<span>${esc(p.label)}</span>`));
  head.append(el('h1', '', esc(p.title)));
  if (p.what) head.append(el('p', 'what', esc(p.what)));   // what the piece is, in a line, before its question (a reader should not have to scroll to find out)
  if (p.question) head.append(el('p', 'sub', esc(p.question)));
  // no opening picture: straight into the reading, whose first part holds the piece's main film
  const pr = p.project || {};
  root.append(head);
  // ---- the reading: the case-study page, or else the piece's own data
  let pb = null;
  if (study) {
    const body = el('div', 'case-body'), rail = el('nav', 'rail'), read = el('iframe', 'read');
    rail.setAttribute('aria-label', 'Chapters'); read.title = p.title + ': the case study'; read.src = `/work/${p.slug}/?embed&bare${p.only ? '&parts=' + p.only : ''}${import.meta.env.DEV && /[?&]preview=local/.test(location.search) ? '&preview=local' : ''}`;   // (only: the chapters of a shared page that are this piece's) read.setAttribute('scrolling', 'no');
    body.append(rail, read); root.append(body);
    read.addEventListener('load', () => {
      const doc = read.contentDocument; if (!doc) return;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent:
        '.cs-title,.cs-tagline,.cs-demo,.cs-toc,.cs-footer,.cs-pager,.contact-launcher{display:none!important}html,body{background:transparent!important;overflow:hidden!important}#case-study{padding-top:0!important;margin-top:0!important}' +
        // one column, in the middle: the contents are in the rail beside the frame, so their column here goes too
        '.cs-solo .cs-part-label,.cs-solo .cs-part-title{display:none!important}main{max-width:none!important;padding-left:0!important;padding-right:0!important}.cs-hero,.cs-body,.cs-sections{max-width:820px!important;margin-left:0!important;margin-right:0!important}.cs-body{display:block!important}.cs-hero{padding-top:0!important;padding-bottom:0!important}.cs-opening{margin-top:0!important}.cs-section>*:not(figure){max-width:none!important}' }));
      // the framed page keeps its own theme (dark unless told): it follows this page's
      const tone = () => { if (isLight()) doc.documentElement.dataset.theme = 'light'; else delete doc.documentElement.dataset.theme; };
      tone(); onThemeChange(tone);
      if (opts.mate) opts.mate.adopt(read);
      const fit = () => { const h = doc.body.scrollHeight; if (h && Math.abs(h - read.offsetHeight) > 1) read.style.height = h + 'px'; };
      new ResizeObserver(() => requestAnimationFrame(fit)).observe(doc.body); fit();
      // the rail: that page's own contents, once it has drawn them (it waits for its catalog first)
      const build = () => {
        const links = [...doc.querySelectorAll('.cs-toc a')]; if (!links.length) return false;
        let marks = links.map(a => ({ label: a.textContent, node: doc.getElementById(a.hash.slice(1)) })).filter(m => m.node);
        // one chapter (a material on its own, as Water): the rail lists the headings inside it instead
        if (marks.length < 2) marks = [...doc.querySelectorAll('main .cs-lead, main h3')].filter(h => h.offsetParent && h.textContent.trim()).map(h => ({ label: h.textContent.trim(), node: h }));
        if (marks.length < 2) { rail.style.visibility = 'hidden'; return true; }   // (nothing to choose)
        const y = m => read.getBoundingClientRect().top + m.node.getBoundingClientRect().top;   // where a chapter is on the screen
        marks.forEach(m => { const b = el('button', '', esc(m.label)); b.type = 'button'; b.onclick = () => scrollTo({ top: scrollY + y(m) - 96, behavior: 'smooth' }); m.btn = b; rail.append(b); });
        const mark = () => { if (!root.isConnected) return; let cur = marks[0]; for (const m of marks) if (y(m) < innerHeight * 0.4) cur = m; for (const m of marks) m.btn.setAttribute('aria-current', m === cur); };
        addEventListener('scroll', mark, { passive: true }); mark(); fit();
        return true;
      };
      if (!build()) { let n = 0; const t = setInterval(() => { if (build() || ++n > 40) clearInterval(t); }, 150); }
    });
  } else if ((pb = projectBody(pr, p.line))) {
    // its sections' titles in a rail beside it, as a case study's chapters are
    const heads = [...pb.querySelectorAll(':scope > section > h3')];
    if (heads.length > 1) {
      const body = el('div', 'case-body'), rail = el('nav', 'rail'); rail.setAttribute('aria-label', 'Chapters');
      const marks = heads.map(h => { const b = el('button', '', h.innerHTML); b.type = 'button'; b.onclick = () => scrollTo({ top: scrollY + h.getBoundingClientRect().top - 96, behavior: 'smooth' }); rail.append(b); return { h, b }; });
      const mark = () => { if (!root.isConnected) return; let cur = marks[0]; for (const m of marks) if (m.h.getBoundingClientRect().top < innerHeight * 0.4) cur = m; for (const m of marks) m.b.setAttribute('aria-current', m === cur); };
      addEventListener('scroll', mark, { passive: true }); requestAnimationFrame(mark);
      pb.style.marginTop = '0'; body.append(rail, pb); root.append(body);
    } else root.append(pb);
  }
  else {   // nothing to read yet: its picture stands in
    const stage = el('div', 'stage'), im = el('img'); im.src = p.poster; im.alt = ''; stage.append(im); root.append(stage);
    if (import.meta.env.DEV) root.append(el('p', 'case-none', 'To write: this entry has no case study yet.'));
  }
  // ---- on to the next
  const nx = nextOf(p), foot = el('footer', 'case-next');
  const n = el(opts.next?.href ? 'a' : 'button'); if (opts.next?.href) n.href = opts.next.href(nx); else { n.type = 'button'; n.onclick = () => opts.next?.onClick(nx); }
  n.innerHTML = `<span class="mono">Next</span><b>${esc(nx.title)} →</b>`;
  foot.append(el('span'), n); root.append(foot);
  return root;
}

// ---- a piece without a case-study page: its body is drawn from its own data (src/data/portfolio.js: projects),
// as the old Work page drew it. A summary, how it was made, a filmed demo, chapters with their pictures and films,
// a deck of slides, studies. Films without sound play silently on a loop, and only while they are on screen.
const seen = new IntersectionObserver(es => { for (const e of es) { const v = e.target; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); } }, { rootMargin: '100px' });
function media(m, cls = '') {
  let x;
  if (m.live) { x = el('iframe', 'live ' + cls); x.src = m.live; x.title = m.alt || ''; x.loading = 'lazy'; x.allow = 'fullscreen'; }
  else if (m.video) { x = el('video', cls); x.src = m.video; if (m.poster) x.poster = m.poster; x.playsInline = true; x.preload = 'metadata';
    if (m.sound) x.controls = true; else { x.muted = true; x.loop = true; seen.observe(x); }
    if (m.alt || m.label) x.setAttribute('aria-label', m.alt || m.label); }
  else { x = el('img', cls); x.src = m.image; x.alt = m.alt || ''; x.loading = 'lazy'; }
  return x;
}
function projectBody(pr, line) {
  if (!(pr.summary || pr.made || pr.film || pr.sections || pr.deck || pr.studies)) return null;
  const body = el('div', 'proj');
  // a paragraph; [words](/a/link) in it becomes a link (another piece's, or a page outside)
  const para = t => el('p', '', esc(t).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, w, u) => `<a href="${u}"${ext(u)}>${w}</a>`));
  if (pr.summary) [].concat(pr.summary).forEach(t => body.append(para(t)));
  else if (pr.tagline && pr.tagline !== line) body.append(para(pr.tagline));   // (not when it only says the line above again)
  if (pr.film) { const v = media({ ...pr.film, sound: true }, 'film'); body.append(v); }
  if (pr.made) { const s = el('section'); s.append(el('h3', '', 'How it was made'), para(pr.made)); body.append(s); }
  for (const sec of pr.sections || []) {
    const s = el('section'); s.append(el('h3', '', esc(sec.title)));
    if (sec.text) s.append(para(sec.text));
    const ms = sec.media || (sec.image ? [{ image: sec.image, alt: sec.alt }] : []);
    const into = sec.grid ? el('div', 'grid') : s;   // grid: pictures side by side, two to a row (upright photographs)
    for (const m of ms) { const fig = el('figure'); fig.append(media(m)); if (m.caption) fig.append(el('figcaption', '', esc(m.caption))); into.append(fig); }
    if (sec.grid) s.append(into);
    body.append(s);
  }
  if (pr.deck) {   // the slides in a row, each at its own shape; drag or scroll sideways
    const deck = el('div', 'deck');
    for (const m of pr.deck) { const fig = el('figure'); fig.style.setProperty('--r', m.r || 1.6); fig.append(media(m), el('figcaption', 'mono', esc(m.label))); deck.append(fig); }
    body.append(deck);
  }
  for (const st of pr.studies || []) {
    const s = el('section', 'study'); s.append(el('p', 'mono', esc(st.kind || '')), el('h3', '', esc(st.title)));
    if (st.description) s.append(para(st.description));
    s.append(media(st)); body.append(s);
  }
  if (pr.door) {   // the way into the piece itself, at the end: its own picture, with the words to open it inside (as a case study's door)
    const a = el('a', 'proj-door'); a.href = pr.door.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    const img = el('img'); img.src = pr.door.image; img.alt = ''; img.loading = 'lazy';
    a.append(img, el('span', 'proj-door-label', esc(pr.door.label))); body.append(a);
  }
  return body;
}
