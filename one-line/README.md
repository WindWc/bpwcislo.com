# bpwcislo.com: "One Line"

One live string runs through the whole site and draws every page. Under it sit plain HTML pages that search engines and AI can read.

## Where things are (`src/`)
- `content.js`: every project, toy, post, quote and answer. One entry each. `ok: false` or `status: 'draft'` stays off the public site, but this repo is public, so keep unfinished words out of it.
- `drawings.js`: every picture as one line of text, in a 1000 x 600 box, drawn left to right.
- `line-core.js` turns a drawing into points. `app.js` is the string, touch, sound, numbers, form and hidden things. `gi-mark.js` is the Global Infracom logo film and cube. `site.css` is the look.
- `img/`: pictures as webp, a full size and a small `-s` one. `toys/`: the two playable toys. `static/`: icons and share images (`og.cjs` draws those).

## Build
- `node build.mjs`: the private one-page copy in `dist-artifact/` and the public site in `dist-site/` (22 pages).
- `node build.mjs --site`: only the public site. This is what Netlify runs.
- `node build.mjs --site --test`: the same, hidden from search engines.
No packages to install.

## Adding something
Add one entry to `content.js` and one line to `drawings.js`. The build makes the poster, the page, the list row, the Ask answer, the sitemap and the structured data. A toy can carry a `story` too, the same shape as a project's. Links inside a post are written as they'll be on the site, like `/work/ars-flows/` or `/#hello`. After adding a project or post, run `og.cjs` for its share picture.

The cow: put the photo in `src/img/` as `cow.webp` (1200 wide) and `cow-s.webp` (600 wide), add its sizes to `img/sizes.json`, and change `commute` in `content.js` to `{ img: 'cow', ... }`. A video goes in as `{ video: 'cow.mp4', ... }`.

## Form
Netlify Forms, form name `contact`, the same name as the old site, so its notifications and past messages stay. The drawing arrives as a PNG.
