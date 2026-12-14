// One case study, built the same way wherever it is shown (its own page, or opened inside the Work page):
// the piece first, to touch or to watch; a strip saying what it is; then the reading, with a rail of its chapters.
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
  head.append(back, el('p', 'lab', `<span>${esc(p.kind)}</span><span>${esc(p.form)}</span>`), el('h1', '', esc(p.title)));
  // ---- the piece
  const stage = el('div', 'stage'); stage.style.viewTransitionName = 'piece-' + p.id;
  const pr = p.project || {};
  const t = p.tryIt || (pr.sound && pr.video ? { label: 'Play with sound', film: pr.video, poster: pr.poster || p.poster } : {});
  const still = () => {
    stage.replaceChildren();
    if (p.stills) stage.append(el('span', 'trio', p.stills.map(s => `<img src="${s}" alt="">`).join('')));
    else if (p.loop) { const v = el('video'); v.src = p.loop; v.poster = p.poster; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; stage.append(v); }
    else { const im = el('img'); im.src = t.poster || p.poster; im.alt = ''; stage.append(im); }
    if (t.live || t.film) { const b = el('button', 'try', `<i>▶</i>${esc(t.label)}`); b.type = 'button'; b.onclick = run; stage.append(b); }
  };
  const run = () => {
    stage.replaceChildren();
    if (t.live) { const f = el('iframe'); f.src = t.live; f.title = p.title; f.allow = 'autoplay; clipboard-write'; stage.append(f); }
    else { const v = el('video'); v.src = t.film; v.poster = t.poster; v.controls = true; v.autoplay = true; v.playsInline = true; stage.append(v); }
  };
  still();
  // ---- what it is, in one strip. Role and tools are not written down anywhere yet: the dashed cells are places for them.
  const facts = el('dl', 'facts');
  const cell = (cls, dt, dd) => { const d = el('div', cls); d.append(el('dt', '', esc(dt)), el('dd', '', dd)); facts.append(d); };
  cell('q', p.question ? 'Question' : 'In one line', esc(p.question || p.line));
  if (study) cell('', 'Year · Medium', `${esc(study.year)}<br>${esc(study.medium)}`); else cell('', 'Kind', `${esc(p.kind)}<br>${esc(p.form)}`);
  if (pr.tech) cell('', 'Built with', pr.tech.map(esc).join('<br>'));
  else if (import.meta.env.DEV) cell('todo', 'Role · Built with', 'To write: what you did yourself, and the tools');
  const ways = [...(p.parts || []), ...p.links.filter(l => l.label !== 'Read'), ...(pr.links || [])];
  if (pr.live && !ways.some(l => l.url === pr.live)) ways.push({ label: 'Access', url: pr.live });
  cell('', 'Ways in', ways.map(l => `<a href="${l.url}"${ext(l.url)}>${esc(l.label)}</a>`).join('') || '—');
  root.append(head, stage, facts);
  // ---- the reading: the case-study page, or else the piece's own data
  let pb = null;
  if (study) {
    const body = el('div', 'case-body'), rail = el('nav', 'rail'), read = el('iframe', 'read');
    rail.setAttribute('aria-label', 'Chapters'); read.title = p.title + ': the case study'; read.src = `/work/${p.slug}/?embed`; read.setAttribute('scrolling', 'no');
    body.append(rail, read); root.append(body);
    read.addEventListener('load', () => {
      const doc = read.contentDocument; if (!doc) return;
      doc.head.append(Object.assign(doc.createElement('style'), { textContent:
        '.cs-title,.cs-tagline,.cs-demo,.cs-toc,.cs-footer,.cs-pager,.contact-launcher{display:none!important}html,body{background:transparent!important;overflow:hidden!important}#case-study{padding-top:0!important;margin-top:0!important}' }));
      // the framed page keeps its own theme (dark unless told): it follows this page's
      const tone = () => { if (isLight()) doc.documentElement.dataset.theme = 'light'; else delete doc.documentElement.dataset.theme; };
      tone(); onThemeChange(tone);
      if (opts.mate) opts.mate.adopt(read);
      const fit = () => { const h = doc.body.scrollHeight; if (h && Math.abs(h - read.offsetHeight) > 1) read.style.height = h + 'px'; };
      new ResizeObserver(() => requestAnimationFrame(fit)).observe(doc.body); fit();
      // the rail: that page's own contents, once it has drawn them (it waits for its catalog first)
      const build = () => {
        const links = [...doc.querySelectorAll('.cs-toc a')]; if (!links.length) return false;
        const marks = links.map(a => ({ label: a.textContent, node: doc.getElementById(a.hash.slice(1)) })).filter(m => m.node);
        const y = m => read.getBoundingClientRect().top + m.node.getBoundingClientRect().top;   // where a chapter is on the screen
        marks.forEach(m => { const b = el('button', '', esc(m.label)); b.type = 'button'; b.onclick = () => scrollTo({ top: scrollY + y(m) - 96, behavior: 'smooth' }); m.btn = b; rail.append(b); });
        const mark = () => { if (!root.isConnected) return; let cur = marks[0]; for (const m of marks) if (y(m) < innerHeight * 0.4) cur = m; for (const m of marks) m.btn.setAttribute('aria-current', m === cur); };
        addEventListener('scroll', mark, { passive: true }); mark(); fit();
        return true;
      };
      if (!build()) { let n = 0; const t = setInterval(() => { if (build() || ++n > 40) clearInterval(t); }, 150); }
    });
  } else if ((pb = projectBody(pr, p.line))) root.append(pb);
  else if (import.meta.env.DEV) root.append(el('p', 'case-none', 'To write: this entry has no case study yet. Its parts are under “Ways in”.'));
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
  const para = t => el('p', '', esc(t));
  if (pr.summary) [].concat(pr.summary).forEach(t => body.append(para(t)));
  else if (pr.tagline && pr.tagline !== line) body.append(para(pr.tagline));   // (not when it only says the line above again)
  if (pr.film) { const v = media({ ...pr.film, sound: true }, 'film'); body.append(v); }
  if (pr.made) { const s = el('section'); s.append(el('h3', '', 'How it was made'), para(pr.made)); body.append(s); }
  for (const sec of pr.sections || []) {
    const s = el('section'); s.append(el('h3', '', esc(sec.title)));
    if (sec.text) s.append(para(sec.text));
    const ms = sec.media || (sec.image ? [{ image: sec.image, alt: sec.alt }] : []);
    for (const m of ms) { const fig = el('figure'); fig.append(media(m)); if (m.caption) fig.append(el('figcaption', '', esc(m.caption))); s.append(fig); }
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
  return body;
}
