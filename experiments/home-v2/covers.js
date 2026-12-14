// Moving covers for the Work tiles, as the old Work grid had them (../petal-study/collections.js: flashCover,
// ../petal-study/work-motion.js: loopCover). Both run only while on screen, and hold still for reduced motion.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

// A slideshow cut like a launch film (TRAE, Macroscope): each picture or silent film sits whole on a dark mat,
// cuts in large (or small, every other one), settles to size at once, then keeps pushing in slowly until the next cut.
export function flashCover(sources) {
  const box = mk('div', 'flash-cover'); let at = 0, seen = false, timer = 0;
  const frames = sources.map((s, i) => {
    const item = typeof s === 'string' ? { image: s } : s, frame = mk('div', 'flash-frame' + (i % 2 ? ' alt' : '') + (i ? '' : ' on'));
    let m;
    if (item.video) { m = mk('video'); m.src = item.video; m.poster = item.poster; m.muted = true; m.loop = true; m.playsInline = true; m.preload = 'none'; }
    else { m = mk('img'); m.src = item.image; m.alt = ''; m.decoding = 'async'; }
    frame.append(m); box.append(frame);
    return { frame, video: item.video ? m : null, hold: item.video ? 4200 : 2100 };
  });
  const show = i => {
    frames[at].frame.classList.remove('on'); frames[at].video?.pause();
    at = i; frames[at].frame.classList.add('on');
    if (frames[at].video) { frames[at].video.currentTime = 0; frames[at].video.play().catch(() => {}); }
  };
  const step = () => { clearTimeout(timer); if (!seen || still) return; timer = setTimeout(() => { if (!document.hidden) show((at + 1) % frames.length); step(); }, frames[at].hold); };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) { if (!still) frames[at].video?.play().catch(() => {}); step(); } else { clearTimeout(timer); frames[at].video?.pause(); }
  }).observe(box);
  return box;
}

// A cover that plays by itself, muted and looping, while it is on screen (Soft Matter's laundromat).
export function loopCover(src, poster) {
  const v = mk('video', 'loop-cover'); Object.assign(v, { src, poster, muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', '');
  if (still) return v;
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .35 }).observe(v);
  return v;
}
