# The home page's hatch list

`experiments/home-v2/hatch-list.js` holds, for each swatch on the home page (`INKS` in `data.js`, same order),
about 80 butterfly numbers from the edition whose wings really wear that colour. A stroke hatches one of them
at random, never one the visitor has already seen (`pickButterfly` in `a.js`). Nothing is searched or drawn
at hatch time, so it costs nothing on a phone.

## How a number gets in

1. A candidate: any species of the edition with the swatch's colour somewhere on its wings, crossed with one of
   its mates, at a random split of the cross.
2. Its wings are painted (`bakeWings` in `house.js`) and measured scale by scale, weighted by area.
3. The eight colours (blues, violet, emerald, the yellows, copper, red): the average hue of the wing's coloured
   scales must be within 7° of the swatch's, and at least 30% of the wing within 12° of it. Matching each scale
   to its nearest swatch was not enough: an orange-red wing is nearest to red, but reads as orange. True reds
   are rare: about one candidate in a hundred.
4. White, tan, brown and black: the swatch must be the nearest colour for at least 28% of the wing and cover more
   than any other (black edges are not counted against a light colour).

## Regenerating

Needed only when the edition changes (super-duper-umbrella: species, pairs or `geneColor`). Run `npm run dev`
with the butterfly files in place (`npm run butterfly`), open the home page in a foreground tab, and run the
generator in the console (the session that made the list: Dec 2026). Paste the result into `hatch-list.js`.
