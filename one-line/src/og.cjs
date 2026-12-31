/* Draws the share picture for every page: the headline and its line. Optional: node src/og.cjs <folder with @napi-rs/canvas> <folder with the fonts>
   Run it after adding a project or post. The pictures live in src/static/og.
   Then slim each one to about 20 KB with Pillow: quantize(48, method=MAXCOVERAGE, dither=0, kmeans=3).save(f, optimize=True). */
const path = require('path'), fs = require('fs'), [, , mods, fonts] = process.argv;
const { createCanvas, GlobalFonts } = require(path.join(mods, '@napi-rs/canvas')); GlobalFonts.loadFontsFromDir(fonts);
['line-core', 'drawings', 'content'].forEach(f => require('./' + f + '.js'));
const C = globalThis.CONTENT, out = path.join(__dirname, 'static/og'); fs.mkdirSync(out, { recursive: true });
// Cards where the line's own color, or yellow in the o, would not show: [Wcislo, inside of the o]
const SUN = '#ffd84d', RED = '#e5391f', NAMES = { all: ['#c4123c', '#ffffff'], uses: ['#c72b12', '#ffffff'], 'work-ams-facilities-platform': ['#0a3d91', '#fff4d6'], 'work-mack-truck-builder': [SUN, '#ffffff'], 'work-global-infracom': ['#f4c468', RED], 'work-gmac': ['#c6de62', RED], 'play-moonplay': ['#ffd98a', RED] };
const EDGES = { uses: 968, 'play-moonplay': 1119, 'work-ams-facilities-platform': 1130, 'work-ars-flows': 1093, 'work-gmac': 1118, 'work-sobo': 1066 }; // the right edge of the drawing, on cards where it has one; the rest use the margin
// Phones show these about 300 points wide, so nothing here goes under 50 px.
const card = (name, text, draw, [bg, ink, line], sun) => {
  const c = createCanvas(1200, 630), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 1200, 630);
  const p = LineCore.sample(DRAWINGS[draw].d, 700); let a = 0, b = 699; while (a < 690 && Math.abs(p[a * 2 + 1] - p[1]) < 3) a++; while (b > a + 1 && Math.abs(p[b * 2 + 1] - p[1399]) < 3) b--; if (b - a < 6) { a = 0; b = 699; }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = a; i <= b; i++) { x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); y0 = Math.min(y0, p[i * 2 + 1]); y1 = Math.max(y1, p[i * 2 + 1]); }
  // the picture stands on the right, above the name
  const k = Math.min(600 / (x1 - x0), 410 / (y1 - y0), 1.4), ox = 860 - (x0 + x1) / 2 * k, oy = 462 - y1 * k;
  // the words stop short of the picture, and the line never runs through them
  let edge = 1200; for (let i = 0; i < 700; i++) { const y = oy + p[i * 2 + 1] * k; if (y < 400 && Math.abs(p[i * 2 + 1] - p[1]) * k > 25) edge = Math.min(edge, ox + p[i * 2] * k); }
  const room = Math.max(430, Math.min(610, edge - 56 - 34));
  let fs2 = 156, lines; const wrap = () => { g.font = `${fs2}px Imbue`; lines = []; let l = ''; text.split(' ').forEach(w => { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > room && l) { lines.push(l); l = w; } else l = t; }); lines.push(l); }; wrap(); while (lines.length * fs2 * .88 > 390 && fs2 > 50) { fs2 -= 4; wrap(); }
  const y = i => 44 + fs2 * .8 + i * fs2 * .88;
  // one clip per line of words: clips add up, so boxes that overlap can't let a sliver of the line back in
  g.save(); lines.forEach((l, i) => { const w = 56 + g.measureText(l).width + 26, t = y(i) - fs2 * .8; g.beginPath(); g.rect(0, 0, 1200, 630); g.rect(0, t, w, fs2 * 1.04); g.clip('evenodd'); });
  if (sun) { g.beginPath(); g.arc(ox + 742 * k, oy + 168 * k, 74 * k, 0, 7); g.fillStyle = sun; g.fill(); }
  g.beginPath(); g.moveTo(-20, oy + p[1] * k); for (let i = 0; i < 700; i++) g.lineTo(ox + p[i * 2] * k, oy + p[i * 2 + 1] * k); g.lineTo(1220, oy + p[1399] * k); g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = line; g.stroke();
  g.restore();
  g.fillStyle = ink; g.strokeStyle = bg; g.lineWidth = 20;
  g.font = `${fs2}px Imbue`; lines.forEach((l, i) => g.fillText(l, 56, y(i)));
  // the name: Brian in the ink, Wcislo in the color of the line, and a small sun inside the o
  const NAME = 66, ADDR = 52, X = 55, Y = 578; g.lineWidth = 18; g.strokeStyle = bg; g.textAlign = 'left'; g.font = `600 ${NAME}px "Instrument Sans"`; g.strokeText('Brian Wcislo', X, Y);
  const [word, dot] = NAMES[name] || [line, SUN], w0 = X + g.measureText('Brian ').width, w1 = w0 + g.measureText('Wcisl').width, ow = g.measureText('o').width;
  g.fillStyle = ink; g.fillText('Brian ', X, Y);
  g.fillStyle = dot; g.beginPath(); g.ellipse(w1 + ow / 2, Y - NAME * .255, ow * .33, NAME * .2, 0, 0, 7); g.fill();
  g.fillStyle = word; g.fillText('Wcislo', w0, Y);
  // the address ends where the picture ends: at home, the m sits under the right edge of the sun
  let right = sun ? ox + (742 + 74) * k + 4.5 : EDGES[name] || 1145; g.font = `600 ${ADDR}px "Instrument Sans"`; const m = g.measureText('bpwcislo.com'), ax = right - m.actualBoundingBoxRight;
  g.strokeText('bpwcislo.com', ax, Y); g.fillStyle = ink; g.fillText('bpwcislo.com', ax, Y);
  fs.writeFileSync(path.join(out, name + '.png'), c.toBuffer('image/png'));
};
card('home', C.SITE.hero.title || 'Every great site starts with a line', 'ridge', ['#cfe8d5', '#0d2a20', '#e5391f'], '#ffd84d');
C.WORK.forEach(w => card('work-' + w.id, w.line, w.then || w.draw, w.skin));
C.TOYS.forEach(w => card('play-' + w.id, w.name, w.draw, w.skin));
C.POSTS.filter(p => p.status === 'live').forEach(p => card('blog-' + p.id, p.name, p.draw, p.skin || ['#f1efe9', '#16130f', '#e5391f']));
C.ANSWERS.forEach(a => card('answers-' + a.id, a.q, 'question', ['#151313', '#f6f1ea', '#ff8fa8']));
card('all', 'Everything, listed', 'question', ['#ffd84d', '#2a1a00', '#c4123c']); card('blog', 'Between the lines', 'words', ['#f1efe9', '#16130f', '#e5391f']); card('uses', 'What I use', 'phone', ['#ffe07a', '#241a02', '#c72b12']);
// icons
const icon = n => { const c = createCanvas(n, n), g = c.getContext('2d'), s = n / 32; g.fillStyle = '#e5391f'; g.fillRect(0, 0, n, n); g.scale(s, s); g.beginPath(); g.moveTo(-2, 21); g.bezierCurveTo(8, 21, 12, 21, 16, 15); g.bezierCurveTo(20, 8, 13, 5, 12.500, 12); g.bezierCurveTo(12, 21, 22, 21, 34, 21); g.lineWidth = 3; g.strokeStyle = '#fff6ee'; g.lineCap = 'round'; g.stroke(); return c.toBuffer('image/png'); };
fs.writeFileSync(path.join(__dirname, 'static/apple-touch-icon.png'), icon(180));
fs.writeFileSync(path.join(__dirname, 'static/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#e5391f"/><path d="M-2 21C8 21 12 21 16 15 20 8 13 5 12.500 12 12 21 22 21 34 21" fill="none" stroke="#fff6ee" stroke-width="3" stroke-linecap="round"/></svg>');
