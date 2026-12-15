# CLAUDE.md

Personal portfolio for Amber Shen at ambershen.github.io.

## Stack

Vite multi-page site, vanilla JS + CSS (no framework). Push to `main` → `.github/workflows/deploy.yml` → `vite build` → GitHub Pages.

```bash
npm run dev      # local dev server
npm run build    # production build to dist/
```

## Structure

```
index.html                       # Home (the redesign): a typed heading, the five lead pieces, and a sheet that hatches a butterfly from any stroke. Old links (/#work, /#work/<id>, /#video …) are forwarded by a script in its <head>
work/index.html                  # Work: the five leads as rows (Water Whisper Room is the water chapter of natural-expressions on its own: a lead's `only` reads /work/<slug>/?parts=water), then More work; a piece opens in place (/work/#<id>) with the others in a column beside it
sketchbook/index.html            # Sketchbook: an endless drifting sheet of every experimental piece; drag, zoom, or use a hand before the camera
video/index.html                 # Video: Tutorials and Films on a curved reel (/video/#films opens Films); plays in a dark room
about/index.html                 # About: portrait, intro, and the record (each job opens). The photo carries the flower page's effects (experiments/home-v2/portrait-fx.js): it opens on chaos, and the words of "Somewhere between art, narrative, code, and a little chaos." switch it (?fx=code opens on another)
experiments/home-v2/             # Logic for the five pages above: page.js (top bar), cursor.js (the butterfly pointer: a PNG system cursor drawn once from the last hatched butterfly, and its trail on a 2D canvas; no WebGL), data.js (heading, leads ← edit content here), base.css, and a.js / work.js / sketchbook.js / video.js / about.js. The remaining .html files are the prototypes (index.html lists them); "To write" prompts show in npm run dev only
experiments/butterfly-home/      # The previous home page (the wall of butterflies), still served at /butterfly-home/. house.js there is the wall's original
flower/index.html                # The sections, shown in the home page's panel (a frame): #work #sketchbook (#gallery alias) #video (Tutorials, then Commercial; #tutorials and #teaching open it, #film opens it at Commercial) #writing #about. On its own at /flower/ it is the earlier flower home page
experiments/petal-study/         # Flower page logic: study.js (flower), collections.js (sections), style.css
notes/                           # Copy kept for later (the flower home page's introduction)
src/data/site.js                 # Socials, newsletter (Buttondown) config, films  ← edit content here
src/data/case-studies.js         # Case-study entries + the section template
src/data/essays.js               # Essays / newsletter issues (bodies are .txt in experiments/petal-study/)
work/<slug>/index.html           # One shell per case study; rendered by src/case-study.js (auto-added to the build)
/artwork/living-butterfly/       # Living Butterfly Sketch. Not in this repo: deploy.yml copies it from ambershen/super-duper-umbrella on every deploy.
                                 # For local dev: npm run butterfly (copies from ../super-duper-umbrella into public/artwork/, which is gitignored)
os/index.html + src/os/          # Amber OS: desktop of live work in windows. Hidden: not in the nav, still built at /os/
product/*                        # Older standalone product pages
```

## Common edits

- Work is a 3-column grid of equal tiles (`workGrid` in `collections.js`, styles in `work-grid.css`). It is set by `workCards` at the end of `src/data/portfolio.js`: order, title, meta, one line and `links` live there. The links are the ways into a piece, shown under each tile as plain words, with no pills and no arrows: Read (added by the page for a card that opens a case study or note), Watch, Access, Code. A card lists only the ways it has. Water, Sand and Ice are separate cards that open sections of `/work/natural-expressions/`. Clicking a card slides the project in from the right while the grid folds into a rail on the left (`openCase` in `collections.js`, styles in `work-grid.css`); `#work/<id>` and `#work/natural-effects/<material>` open it directly. The Soft Matter card runs the Laundromat animation (`laundromatCover` in `work-motion.js`). Projects missing from Supabase fall back to `portfolio.js`, so a new project needs no catalog row.

- New case study: add an entry to `src/data/case-studies.js`, then copy any `work/<slug>/` folder and change its title, description and `data-slug`. Empty sections render as dashed placeholder prompts in `npm run dev` only; the live site skips them, and `status: 'draft'` pages redirect to Work.
- Newsletter: the signup form is hidden while `newsletter.show` is false. Set `newsletter.buttondown` in `src/data/site.js` to the Buttondown username. Until then the form shows "launching soon".
- Films: add to `films` in `src/data/site.js`; set `youtube` to a video id to embed from YouTube instead of shipping the mp4.
- OS apps: the `apps` array at the top of `src/os/os.js`. `at: [x%, y%]` places an icon on the desktop, `dock: true` puts it in the dock, neither means it is only reachable from a folder. The windows open at boot are listed at the bottom of the file. `/flower/?embed` renders the flower without the nav (used by the Bloom window).

## Gotchas

- Links to sections stay `/#work`, `/#work/<id>`, `/#video` and so on. The home page opens its panel on any hash the flower page routes, passes the hash to the frame, and follows the frame's hash back into the address bar. `KEYS` in `home.js` says which guide a hash belongs to.
- The home page loaded inside a frame redirects to `/flower/` with the same query and hash, so a `/` link inside the panel or Amber OS never opens a second wall.
- The home page needs WebGL2 and the butterfly files in `/artwork/living-butterfly/`. Without either it redirects to `/flower/`, so in local dev run `npm run butterfly` once to see it.
- Home page light mode: its tokens are a hand-written block at the top of `experiments/butterfly-home/home.css` (not generated by `scripts/light-theme.mjs`). The wall is painted on paper by `house.js` (`tone.light`, the `SHOW_F` shader); the toggle is in the top bar and in the panel's bar, and the framed pages follow it.
- `/butterfly-home/` still serves prototype H with its version switches (the `butterflyHome` plugin in `vite.config.ts`).

- Asset URLs must be static: `new URL('../../images/x.png', import.meta.url)`. A template string inside `new URL()` makes Vite bundle every file under that folder (it once shipped package-lock.json).

## Design

Dark: bg #000, text #eee8e4, muted #a99b8f, accent #4c8dff (electric blue), lines #332c27. Type ("Garden"): Cormorant Garamond for headlines (28px and up only), Newsreader for essays and long text, Manrope for UI and short copy, DM Mono for small labels. Tokens and overrides sit in a "Garden type" block at the end of `experiments/petal-study/style.css` and `src/case-study.css`. Peony line mark in `src/flower-mark.js`.

Light mode is the default on every page: the sun/moon toggle in the header switches to dark (saved in localStorage, which then wins; `?theme=dark` or `?theme=light` also works). It sets `data-theme="light"` on `<html>`. The light stylesheets `experiments/petal-study/light.css` and `src/case-study-light.css` are generated from the dark ones: after changing dark colors run `node scripts/light-theme.mjs`. Pinned tokens and hand-tuned rules live in that script. Paper #f9f8f5 (pearl white: a sheet of paper, barely warm), ink #2a211c, muted #787068, accent #1f4bff, lines #e5e2de. The flower art is shot on black. `experiments/petal-study/cutout.js` removes the black at runtime, so every effect works on either background.

## Charm page content rule

For all new or redesigned charm pages, show only the personal information and links explicitly requested. Keep copy minimal in a carefully designed layout. Do not invent slogans, icebreakers, greetings, captions, jokes, taglines, or calls to action. Use typography, spacing, color, and illustration for personality instead.
