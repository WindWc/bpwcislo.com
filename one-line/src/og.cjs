/* Draws the share picture for every page: the headline and its line. Optional: node src/og.cjs <folder with @napi-rs/canvas> <folder with the fonts>
   Run it after adding a project or post. The pictures live in src/static/og. */
const path = require('path'), fs = require('fs'), [, , mods, fonts] = process.argv;
const { createCanvas, GlobalFonts } = require(path.join(mods, '@napi-rs/canvas')); GlobalFonts.loadFontsFromDir(fonts);
['line-core', 'drawings', 'content'].forEach(f => require('./' + f + '.js'));
const C = globalThis.CONTENT, out = path.join(__dirname, 'static/og'); fs.mkdirSync(out, { recursive: true });
const card = (name, text, draw, [bg, ink, line], who = 'Brian Wcislo') => {
  const c = createCanvas(1200, 630), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 1200, 630);
  const p = LineCore.sample(DRAWINGS[draw].d, 700); let a = 0, b = 699; while (a < 690 && Math.abs(p[a * 2 + 1] - p[1]) < 3) a++; while (b > a + 1 && Math.abs(p[b * 2 + 1] - p[1399]) < 3) b--; if (b - a < 6) { a = 0; b = 699; }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = a; i <= b; i++) { x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); y0 = Math.min(y0, p[i * 2 + 1]); y1 = Math.max(y1, p[i * 2 + 1]); }
  const k = Math.min(620 / (x1 - x0), 470 / (y1 - y0), 1.4), ox = 850 - (x0 + x1) / 2 * k, oy = 330 - (y0 + y1) / 2 * k;
  g.beginPath(); g.moveTo(-20, oy + p[1] * k); for (let i = 0; i < 700; i++) g.lineTo(ox + p[i * 2] * k, oy + p[i * 2 + 1] * k); g.lineTo(1220, oy + p[1399] * k); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = line; g.stroke();
  g.fillStyle = ink; let fs2 = 132, lines; const wrap = () => { g.font = `${fs2}px Imbue`; lines = []; let l = ''; text.split(' ').forEach(w => { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > 600 && l) { lines.push(l); l = w; } else l = t; }); lines.push(l); }; wrap(); while (lines.length * fs2 * .88 > 440 && fs2 > 50) { fs2 -= 4; wrap(); }
  g.shadowColor = bg; g.shadowBlur = 0; g.lineWidth = 18; g.strokeStyle = bg; lines.forEach((l, i) => { const y = 60 + fs2 * .8 + i * fs2 * .88; g.strokeText(l, 56, y); }); lines.forEach((l, i) => g.fillText(l, 56, 60 + fs2 * .8 + i * fs2 * .88));
  g.font = '600 26px "Instrument Sans"'; g.lineWidth = 16; g.strokeText(who, 58, 578); g.fillText(who, 58, 578); fs.writeFileSync(path.join(out, name + '.png'), c.toBuffer('image/png'));
};
card('home', C.SITE.hero.title || 'Every great site starts with a line', 'ridge', ['#cfe8d5', '#0d2a20', '#e5391f'], 'Brian Wcislo. bpwcislo.com');
C.WORK.forEach(w => card('work-' + w.id, w.line, w.then || w.draw, w.skin, w.name + '. Brian Wcislo'));
C.TOYS.forEach(w => card('play-' + w.id, w.name, w.draw, w.skin, 'Play it at bpwcislo.com'));
C.POSTS.filter(p => p.status === 'live').forEach(p => card('blog-' + p.id, p.name, p.draw, p.skin || ['#f1efe9', '#16130f', '#e5391f']));
C.ANSWERS.forEach(a => card('answers-' + a.id, a.q, 'question', ['#151313', '#f6f1ea', '#ff8fa8']));
card('all', 'Everything, listed', 'question', ['#ffd84d', '#2a1a00', '#c4123c']); card('blog', 'Between the lines', 'words', ['#f1efe9', '#16130f', '#e5391f']); card('uses', 'What I use', 'phone', ['#ffe07a', '#241a02', '#c72b12']);
// icons
const icon = n => { const c = createCanvas(n, n), g = c.getContext('2d'), s = n / 32; g.fillStyle = '#e5391f'; g.fillRect(0, 0, n, n); g.scale(s, s); g.beginPath(); g.moveTo(-2, 21); g.bezierCurveTo(8, 21, 12, 21, 16, 15); g.bezierCurveTo(20, 8, 13, 5, 12.500, 12); g.bezierCurveTo(12, 21, 22, 21, 34, 21); g.lineWidth = 3; g.strokeStyle = '#fff6ee'; g.lineCap = 'round'; g.stroke(); return c.toBuffer('image/png'); };
fs.writeFileSync(path.join(__dirname, 'static/apple-touch-icon.png'), icon(180));
fs.writeFileSync(path.join(__dirname, 'static/favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#e5391f"/><path d="M-2 21C8 21 12 21 16 15 20 8 13 5 12.500 12 12 21 22 21 34 21" fill="none" stroke="#fff6ee" stroke-width="3" stroke-linecap="round"/></svg>');
