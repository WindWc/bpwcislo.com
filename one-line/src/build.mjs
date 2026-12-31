/* node build.mjs
   Reads content.js and writes two versions of the same words:
     dist-artifact/   one page, for playing with (this is what gets published for review)
     dist-site/       the public site: one real HTML page per project, post and answer, for people and for AI search
   Nothing on the page depends on JavaScript to exist. The line is drawn on top. */
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
await import('./content.js'); await import('./drawings.js'); await import('./line-core.js');
const C = globalThis.CONTENT, D = globalThis.DRAWINGS, L = globalThis.LineCore;
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const PRIVATE = fs.existsSync(path.join(here, 'private.js')) ? await import('./private.js') : { drafts: [], notes: () => '' }; C.POSTS.push(...PRIVATE.drafts);
const sizes = JSON.parse(fs.readFileSync(path.join(here, 'img/sizes.json')));
const { SITE, SERVICES, WORK, TOYS, BENCH, POSTS, QUOTES, ANSWERS, ABOUT, USES } = C;
// changes only when the code or words do, so browsers fetch a new copy exactly then
const V = createHash('md5').update(['site.css', 'app.js', 'line-core.js', 'drawings.js', 'gi-mark.js', 'content.js', 'build.mjs'].map(f => fs.readFileSync(path.join(here, f), 'utf8')).join('')).digest('hex').slice(0, 8);
const SITE_ONLY = process.argv.includes('--site');               // --site: only the public site, which is what Netlify runs
const TEST = process.argv.includes('--test');                    // --test: keep the copy off search engines
let site = false, up = '';                                        // which version we're writing
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const publicOk = q => !site || q.ok;
const where = { work: WORK, play: TOYS, blog: POSTS, answers: ANSWERS };
const all = Object.entries(where).flatMap(([dir, list]) => list.map(x => ({ ...x, dir })));
const find = id => all.find(x => x.id === id);
const PAGES = { all: '/all/', uses: '/uses/', home: '/', blog: '/blog/' };
const href = id => { const e = find(id); return !site ? `#${id}` : e ? `/${e.dir}/${id}/` : PAGES[id] || `/#${id}`; };
const skin = s => s ? `style="--bg:${s[0]};--ink:${s[1]};--line:${s[2]};--pop:${s[3] || s[2]}"` : '';
const hi = t => t.replace(/\[\[(.+?)\]\]/g, '<em class="hi">$1</em>');
const arrow = '<svg viewBox="0 0 46 16" aria-hidden="true"><path d="M1 8C9 1 14 15 22 8S34 8 44 8M37 2l7 6-7 6"/></svg>';
const go = t => `<span class="go">${t} ${arrow}</span>`;
const still = d => {                                              // the drawing as a plain picture, for when there's no script
  const p = L.sample(D[d].d, 260); let s = '';
  for (let i = 0; i < 260; i++) s += (i ? 'L' : 'M') + p[i * 2].toFixed(0) + ' ' + p[i * 2 + 1].toFixed(0);
  return `<svg class="still" viewBox="0 0 1000 600" aria-hidden="true"><path d="${s}"/></svg>`;
};
const used = new Set();                                           // only pictures a page really shows get copied
const stage = (d, cls = '') => `<div class="stage ${cls}">${site ? still(d) : ''}</div>`;
// browsers keep pictures for a week, so a changed picture gets a new address
const fresh = f => site ? '?v=' + createHash('md5').update(fs.readFileSync(path.join(here, 'img', f))).digest('hex').slice(0, 6) : '';
const img = ([f, alt], wide = '100vw') => used.add(f) && `<img src="${up}img/${f}.webp${fresh(f + '.webp')}" srcset="${up}img/${f}-s.webp${fresh(f + '-s.webp')} ${sizes[f][2]}w, ${up}img/${f}.webp${fresh(f + '.webp')} ${sizes[f][0]}w" sizes="${wide}" alt="${esc(alt)}" width="${sizes[f][0]}" height="${sizes[f][1]}" loading="lazy" decoding="async">`;
const shot = ([f, alt, at = '50% 50%', z = 1, whole], wide) => `<figure class="shot${whole ? ' whole' : ''}" style="--at:${at};--z:${z}">${img([f, alt], wide)}</figure>`;
const stamp = t => `<span class="stamp">${t}</span>`;
const video = '<div class="video"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M13.5 10.5 24 17l-10.500 6.500z" fill="currentColor"/></svg><span>Your 60 second video goes here, with this answer as its transcript.</span></div>';

const scene = w => `data-draw="${w.draw}"${w.then ? ` data-then="${w.then}"` : ''}${w.note ? ` data-note="${w.note}"` : ''} ${skin(w.skin)}`;
const face = (q, w) => q.face ? `<figure class="face">${img(q.face, w)}</figure>` : '';
// a quote never leaves a word or two alone on its last line, and `breakAfter` says where the first line ends on a wide screen
const tied = q => { const t = q.told || q.full, i = q.breakAfter ? t.indexOf(q.breakAfter) + q.breakAfter.length : 0; return (i ? t.slice(0, i) + '<br>' : '') + t.slice(i).replace(/ (\S+) (\S+)$/, '\u00a0$1\u00a0$2'); };
const big = q => `<div class="bigquote${q.face ? ' faced' : ''}">${face(q, '(max-width: 899px) 70vw, 30vw')}<blockquote>${q.told ? tied(q) : q.empty ? 'A quote goes here, in the client’s own words.' : '“' + tied(q) + '”'}</blockquote><footer><b>${q.who}</b>, ${q.role}</footer>${q.ok ? '' : `<p>${stamp(q.note || 'Empty slot, waiting on a real quote')}</p>`}</div>`;
const poster = (w, i) => `
<section class="scene poster lay-${w.side === 'left' ? 'r lay-l' : w.side ? 'r' : 'acb'[i % 3]}" id="p-${w.id}" ${scene(w)}>
  <div class="words head"><h2 class="t-huge"><a href="${href(w.id)}">${w.line}</a></h2></div>
  ${stage(w.then || w.draw)}
  <div class="words foot"><div><p class="who">${w.name}. ${w.kind}.</p><p class="lede">${w.tease}</p></div><a href="${href(w.id)}" aria-label="${esc(w.name)}: see how it was made">${go('See how it was made')}</a></div>
</section>`;

const quoteRow = (q, i, n) => {
  const w = (6.5 - i * (4.7 / Math.max(1, n - 1))).toFixed(1);
  const string = `<svg class="string" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path stroke-width="${w}" d="M0 20Q500 20 1000 20"/></svg>`;
  return `<details name="strings" class="${q.empty ? 'empty' : ''}" data-q="${q.id}"><summary><span class="pull">${q.empty ? q.pull : '“' + q.pull + '”'}</span><span class="by">${q.who}, ${q.role}</span>${string}</summary>
  <div class="full${q.face ? ' faced' : ''}">${face(q, '200px')}${q.full ? `<blockquote><p>${q.full}</p></blockquote>` : '<p>This one’s being saved for a client I happen to be related to. It goes up when they say so, in their words.</p>'}${q.aside ? `<p class="soft">${q.aside}</p>` : ''}${q.ok ? '' : `<p>${stamp(q.note || 'Empty slot, waiting on a real quote')}</p>`}</div></details>`;
};

const faqBody = a => `<div class="a"><p>${a.a}</p>${a.link ? `<a href="${href(a.link)}">${go('See ' + find(a.link).name)}</a>` : ''}${a.video && !site ? video : ''}</div>`;
const nice = d => d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';

// a photo, a video, or the line itself until one turns up
const commute = () => { const c = ABOUT.commute; if (c.img) return img([c.img, c.alt], '60vw'); if (c.video) return `<video src="${up}img/${c.video}" aria-label="${esc(c.alt)}" autoplay muted loop playsinline style="width:100%;display:block"></video>`;
  const p = L.sample(D[c.draw].d, 300); let s = ''; for (let i = 0; i < 300; i++) s += (i ? 'L' : 'M') + p[i * 2].toFixed(0) + ' ' + p[i * 2 + 1].toFixed(0);
  return `<div class="commute"><svg viewBox="0 60 1000 560" role="img" aria-label="${esc(c.alt)}"><path pathLength="1" d="${s}"/></svg></div>`; };

function home() {
  const strings = QUOTES.filter(q => !q.only && publicOk(q));
  const week1 = WORK.find(w => w.week === 1);
  return `
<div class="view" id="home">
<section class="scene hero" id="top" data-draw="ridge" data-name="Home">
  <div class="words head"><h1 class="t-huge">${SITE.hero.title}</h1></div>
  ${stage('ridge')}
  <div class="words foot"><div><p class="lede">${SITE.hero.lede}</p><p class="soft hint">${SITE.hero.hint}</p></div>
  <p class="links"><a href="${href('work')}">${go('See the work')}</a><a href="${href('hello')}">${go('Say hello')}</a></p></div>
</section>
<section class="scene services" id="services" data-draw="window" style="--bg:#ffffff;--ink:#15120f;--line:#e5391f">
  <div class="words head"><h2 class="t-huge">My line of work</h2></div>
  ${stage('window')}
  <ul class="words svc">${SERVICES.map((s, i) => `<li ${i ? '' : 'data-on'}><h3><button type="button" data-peek="${s.draw}" aria-expanded="${!i}">${s.name}</button></h3><div class="more"><div><p>${s.text}</p><a href="${href(s.link)}">${go(find(s.link).name)}</a></div></div></li>`).join('')}</ul>
</section>
<div id="work">${WORK.filter(w => w.home).map(poster).join('')}</div>
<section class="scene quotes" id="proof" data-draw="guitar" style="--bg:#ffb3c7;--ink:#2c0a1a;--line:#c4123c">
  <div class="words head"><h2 class="t-huge">Good lines, none of them mine</h2></div>
  ${stage('guitar')}
  <div class="words"><p class="lede" style="margin-bottom:14px">Run a finger down the strings, or open one to read it. I’m aiming for a harp.</p><div class="strings">${strings.map((q, i) => quoteRow(q, i, strings.length)).join('')}</div></div>
</section>
<section class="scene weekly" id="weekly" data-draw="week" style="--bg:#ff7f42;--ink:#250b02;--line:#250b02">
  <div class="words head"><h2 class="t-huge">One good thing a week</h2></div>
  ${stage('week')}
  <div class="words"><p class="lede">Every week I put up something I made: a site, a toy, a mark, a mistake. Fifty-two lines to fill.</p>
  <div class="weeks" role="img" aria-label="Week 1 of 52">${Array.from({ length: 52 }, (_, i) => `<i ${i ? '' : 'class="full"'}></i>`).join('')}</div>
  <div class="duo">
    <div><p class="label">No. 1, up now</p><a href="${href(week1.id)}" data-peek="${week1.draw}"><h3 class="t-big">${week1.line}</h3><p style="margin:14px 0 4px;max-width:32em">${week1.tease}</p>${go(week1.name)}</a></div>
    <div><p class="label">On the bench. Two of these play right now.</p><ul class="bench">${TOYS.map(t => `<li><a href="${href(t.id)}" data-peek="${t.draw}"><h3 class="n">${t.name}</h3><p>${t.tease}</p>${go('Play it')}</a></li>`).join('')}${BENCH.map(t => `<li data-peek="${t.draw}"><h3 class="n">${t.name}</h3><p>${t.text}</p></li>`).join('')}</ul></div>
  </div></div>
</section>
<section class="scene words-s" id="words" data-draw="words" style="--bg:#f1efe9;--ink:#16130f;--line:#e5391f">
  <div class="words head"><h2 class="t-huge">Between the lines</h2></div>
  ${stage('words')}
  <div class="words"><ul class="posts">${POSTS.filter(p => !site || p.status === 'live').map(p => `<li><a href="${href(p.id)}" data-peek="${p.draw}"><h3 class="t-mid">${p.name}</h3><div><p>${p.tease}</p><p class="meta" style="margin-top:8px"><span>${p.mins} min read</span>${p.status === 'draft' ? stamp('Draft') : `<time datetime="${p.date}">${nice(p.date)}</time>`}</p></div></a></li>`).join('')}</ul></div>
</section>
<section class="scene answers" id="ask" data-draw="question" style="--bg:#151313;--ink:#f6f1ea;--line:#ff8fa8">
  <div class="words head"><h2 class="t-huge">Straight answers</h2></div>
  ${stage('question')}
  <div class="words">
    <form class="ask js-only" role="search"><input type="search" name="q" autocomplete="off" enterkeyhint="search" aria-label="Ask a question" placeholder="Ask me something"><button type="submit">Ask</button></form>
    <div class="chips js-only">${['We’ve outgrown our spreadsheet', 'How long does it take?', 'Do you use AI?', 'Can I afford you?'].map(t => `<button type="button">${t}</button>`).join('')}</div>
    <div class="reply js-only" aria-live="polite"></div>
    <div class="faq">${ANSWERS.map(a => `<details id="${a.id}"><summary>${a.q}</summary>${faqBody(a)}</details>`).join('')}</div>
  </div>
</section>
<section class="scene about" id="about" data-draw="portrait" style="--bg:#bfe3d3;--ink:#0d2a20;--line:#0d2a20">
  <div class="words head"><h2 class="t-huge">${ABOUT.title}</h2></div>
  ${stage('portrait')}
  <div class="words cols"><div>${ABOUT.text.map((t, i) => `<p class="${i ? '' : 'lede'}">${t.replace(/\[\[(.+?)\]\]/, site ? '$1' : '<button type="button" class="inlinebtn" data-egg="401">$1</button>')}</p>`).join('')}<p><a href="${SITE.linkedin}" target="_blank" rel="noopener">${go('LinkedIn, the version with a collar')}</a></p></div>
  <div class="pics"><figure>${img(['brian', 'Brian Wcislo in a wide-brimmed hat'], '40vw')}<figcaption>Me, holding still.</figcaption></figure><figure>${commute()}<figcaption>${ABOUT.commute.caption}</figcaption></figure></div></div>
</section>
<section class="scene hello" id="hello" data-draw="hello" style="--bg:#d8f25f;--ink:#17210a;--line:#17210a">
  <div class="words head"><h2 class="t-huge">Drop me a line</h2><p class="lede js-only" style="margin-top:calc(var(--huge) * .15)">No, really. Draw one. Anywhere in this space.</p></div>
  ${stage('hello', 'pad')}
  <div class="words"><div class="say js-only" aria-live="polite"><span class="said">It comes along with your message.</span></div>
  <form class="drop" name="contact" method="POST" action="${site ? '/thanks/' : '#hello'}" enctype="multipart/form-data" ${site ? 'data-netlify="true" netlify-honeypot="bot-field"' : ''} novalidate>
    ${site ? '<input type="hidden" name="form-name" value="contact"><input type="hidden" name="subject" value="Someone dropped you a line on bpwcislo.com">' : ''}
    <p class="trap" aria-hidden="true"><label>Leave this one empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <div class="field"><label for="f-name">Who’s this?</label><input id="f-name" name="name" autocomplete="name" required></div>
    <div class="field"><label for="f-email">Where do I write back?</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
    <div class="field"><label for="f-what">What are we making?</label><select id="f-what" name="building"><option>A website</option><option>A brand</option><option>Something to play with</option><option>Software that carries the load</option><option>Not sure yet, that’s why I’m here</option></select></div>
    <div class="field"><label for="f-budget">Budget, if you know it</label><select id="f-budget" name="budget"><option>Not sure yet, let’s talk</option><option>$10K or less</option><option>$10K to $25K</option><option>$25K to $50K</option><option>$50K to $100K</option><option>$100K and up</option></select></div>
    <div class="field wide"><label for="f-heard">How did you find me?</label><input id="f-heard" name="heard_from" autocomplete="off" placeholder="ChatGPT, a friend, a wrong turn"></div>
    <input type="hidden" name="landed_from">
    <div class="field wide"><label for="f-msg">Tell me about it. Rambling is fine.</label><textarea id="f-msg" name="message" rows="3"></textarea></div>
    <input type="file" name="drawing" accept="image/png" hidden>
    <div class="send wide"><button class="pill" type="submit">Send it down the line</button><p class="soft">I read every one myself, and answer within 48 hours.</p></div>
  </form>
  <p style="margin-top:34px;max-width:32em">Wondering if you can afford this? Ask. I’m a lot friendlier than the typography.</p></div>
</section>
<section class="scene end" id="end" data-draw="flat" style="--bg:#0d2a20;--ink:#cfe8d5;--line:#ff8fa8">
  <div class="words head"><h2 class="t-huge">End of the line</h2></div>
  ${stage('flat')}
  <div class="words foot"><p class="lede">Unless you pull that loose end.</p>
  <nav aria-label="Footer"><a href="${href('all')}">Everything, listed</a><a href="${href('uses')}">What I use</a><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${SITE.studio}" target="_blank" rel="noopener">Field. Form. Function.</a><button type="button" class="js-only" data-robot>See this page like a robot</button>${site ? '' : '<a href="#workshop">Workshop notes</a>'}</nav></div>
</section>
</div>`;
}

const pageOpen = (e, label, more = '') => `
<section class="scene open${e.side ? ' lay-r' : ''}${e.side === 'left' ? ' lay-l' : ''}" ${scene(e)}>
  <div class="words head"><p class="who" style="font-weight:600;margin:6px 0 12px">${label}</p><h1 class="t-huge">${e.line || e.name}</h1></div>
  ${stage(e.then || e.draw)}
  <div class="words foot"><p class="lede">${e.tease}</p>${more}</div>
</section>`;
const nextUp = (e, list) => { list = list.filter(x => !site || x.status !== 'draft'); if (list.length < 2) return '<div class="block last"></div>'; const n = list[(list.indexOf(list.find(x => x.id === e.id)) + 1) % list.length]; return `
<section class="scene next${n.side ? ' lay-r' : ''}${n.side === 'left' ? ' lay-l' : ''}" ${scene(n)}>
  <div class="words head"><p style="font-weight:600;margin-bottom:12px">Next in line</p><h2 class="t-huge"><a href="${href(n.id)}">${n.line || n.name}</a></h2></div>
  ${stage(n.then || n.draw)}
  <div class="words foot"><a href="${href(n.id)}">${go(n.line ? n.name : 'Read it')}</a></div>
</section>`; };

const media = (m, id) => {
  if (!m) return '';
  if (m.lay === 'mark') return `<div class="film" data-film><button type="button">Play it again</button></div>`;
  if (m.lay === 'cube') return `<div class="open-cube" data-cube><label>Slide to let the G out<input type="range" min="0" max="100" value="0" aria-label="Open Metatron’s Cube into the G"></label></div>`;
  if (m.lay === 'mock') return `<div class="mock" data-tilt><div class="tilt">
<div class="desk"><div class="bar"><i></i><i></i><i></i></div>${shot(['ams-orders', 'The work order list, with sample jobs', '0% 0%', 1], '80vw')}</div>
<div class="phone"><div class="scr"><span class="logo">${img(['ams-logo', 'The All Maintenance Solutions logo: an owl in a cap, holding a wrench'], '(max-width: 899px) 70vw, 30vw')}</span><p class="t">AMS Dispatch</p><p>Every work order, vendor and proposal, in one place instead of thirty-nine tabs.</p><span class="btn">Sign in</span></div></div></div></div>`;
  if (m.lay === 'num') return `<div class="bignum"><dl class="facts feat"><div><dt>${m.num[0]}</dt><dd>${m.num[1]}</dd></div></dl></div>`;
  if (m.lay === 'empty') return `<div class="slot">${stamp(m.note)}</div>`;
  const wide = m.lay === 'full' ? '(max-width: 899px) 130vw, 110vw' : m.lay === 'pair' ? '(max-width: 899px) 120vw, 70vw' : '(max-width: 899px) 120vw, 80vw';
  const s = m.shots.map(x => shot(x, wide)).join('');
  return `<div class="shots">${s}${m.ok === false ? `<span class="waits">${stamp(m.note)}</span>` : ''}</div>`;
};
const layOf = m => !m ? 'lay-none' : m.lay === 'left' ? 'lay-side flip' : m.lay === 'right' ? 'lay-side' : m.lay === 'pair' ? 'lay-pair' : 'lay-full';
const tales = e => (e.story || []).filter(s => !site || !s[2] || s[2].ok !== false).map(s => `<section class="tale ${layOf(s[2])}"><div class="say"><h2 class="t-mid">${s[0]}</h2><p>${hi(s[1])}</p></div>${media(s[2])}</section>`).join('');
const workPage = w => {
  const qs = (w.quotes || []).map(id => QUOTES.find(q => q.id === id)).filter(publicOk);
  const [bg, ink, , pop] = w.skin;
  return `<article class="view page" id="${w.id}" data-title="${esc(w.name)}" data-dock="0" ${site ? '' : 'hidden'} ${skin(w.skin)}>
${pageOpen(w, `${w.name}. ${w.kind}.`)}
${w.lead ? `<div class="tale ${layOf(w.lead)}">${media(w.lead)}</div>` : ''}
<div class="block"><p class="answer">${w.answer}</p>
<dl class="facts">${w.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></div>
${w.early ? `<div class="block early">${w.feat ? `<dl class="facts feat"><div><dt>${w.feat[0]}</dt><dd>${w.feat[1]}</dd></div></dl>` : ''}${big(QUOTES.find(q => q.id === w.early))}</div>` : ''}
${tales(w)}
${qs.length ? `<div class="block">${qs.map(big).join('')}</div>` : ''}
<div class="block band" style="--bg:${pop};--ink:${bg};--pop:${bg}"><table class="glance"><caption>At a glance</caption><tbody>${w.glance.map(g => `<tr><th scope="row">${g[0]}</th><td>${/^[a-z]+\.com$/.test(g[1]) ? `<a href="https://${g[1]}" target="_blank" rel="noopener" style="text-decoration:underline">${g[1]}</a>` : g[1]}</td></tr>`).join('')}</tbody></table></div>
${nextUp(w, WORK)}</article>`;
};
const toyPage = t => `<article class="view page" id="${t.id}" data-title="${esc(t.name)}" data-dock="1" ${site ? '' : 'hidden'} ${skin(t.skin)}>
${pageOpen(t, `${t.name}. ${t.kind}.`, `<a href="${site ? href(t.id) : ''}#${t.id}-play">${go('Play it')}</a>`)}
<div class="tale" id="${t.id}-play"><iframe class="player" ${site ? `src="${up}${t.play}"` : `data-src="${t.play}"`} title="${esc(t.name)}, playable" loading="lazy" allow="autoplay; fullscreen"></iframe></div>
${tales(t)}
<div class="block"><p class="answer">${t.answer}</p></div>${nextUp(t, TOYS)}</article>`;
const postPage = p => `<article class="view page" id="${p.id}" data-title="${esc(p.name)}" data-dock="2" ${site ? '' : 'hidden'} ${skin(p.skin)}>
${pageOpen(p, p.status === 'draft' ? stamp('Draft, not published yet') : `<time datetime="${p.date}">${nice(p.date)}</time>. ${p.mins} min read.`)}
<div class="block"><div class="prose">${p.body.map(b => b.startsWith('## ') ? `<h2>${b.slice(3)}</h2>` : b.startsWith('= ') ? `<ol class="six">${b.slice(2).split(', ').map(x => `<li>${x}</li>`).join('')}</ol>` : b.startsWith('> ') ? (q => `<div class="bigquote" style="margin:26px 0"><blockquote>“${q.full}”</blockquote><footer>${q.who}, ${q.role}</footer></div>`)(QUOTES.find(x => x.id === b.slice(2))) : `<p>${b.replace(/\[\[(.+?)\]\]/, site ? '$1' : '<button type="button" class="inlinebtn" data-egg="ufo">$1</button>')}</p>`).join('')}${p.live ? `<p><a href="${p.live}" target="_blank" rel="noopener">${go('This is the short cut. Read the full piece')}</a></p>` : ''}</div></div>${nextUp(p, POSTS)}</article>`;
const answerPage = a => `<article class="view page" id="${a.id}" data-title="${esc(a.q)}" data-dock="3" style="--bg:#151313;--ink:#f6f1ea;--line:#ff8fa8">
<section class="scene open" data-draw="question"><div class="words head"><h1 class="t-huge">${a.q}</h1></div>${stage('question')}</section>
<div class="block last"><p class="answer" style="margin-bottom:24px">${a.a}</p>${a.link ? `<p><a href="${href(a.link)}">${go('See ' + find(a.link).name)}</a></p>` : ''}
<h2 class="label" style="margin-top:70px">People also ask me</h2><ul class="rows">${ANSWERS.filter(x => x.id !== a.id).slice(0, 5).map(x => row(x.id, 'question', x.q, '')).join('')}</ul><p style="margin-top:34px"><a href="${href('hello')}">${go('Ask your own')}</a></p></div></article>`;

const row = (id, d, n, k) => `<li><a href="${href(id)}" data-peek="${d}" data-find="${esc((n + ' ' + k).toLowerCase())}"><span class="n">${n}</span><span class="k">${k}</span></a></li>`;
const indexPage = () => `<article class="view" id="all" data-title="Everything" data-dock="5" ${site ? '' : 'hidden'} style="--bg:#ffffff;--ink:#15120f;--line:#e5391f"><section class="scene index" data-draw="cat" data-live style="--bg:#ffffff;--ink:#15120f;--line:#e5391f">
${stage('cat')}
<div class="words"><h1 class="t-big">Everything, listed</h1>
<div class="filter"><input type="search" aria-label="Filter the list" placeholder="Narrow it down" autocomplete="off"></div>
<div class="group"><h2 class="label">Work</h2><ul class="rows">${WORK.map(w => row(w.id, w.draw, w.name, w.kind)).join('')}</ul></div>
<div class="group"><h2 class="label">Play</h2><ul class="rows">${TOYS.map(w => row(w.id, w.draw, w.name, w.kind)).join('')}</ul></div>
<div class="group"><h2 class="label">Words</h2><ul class="rows">${POSTS.filter(p => !site || p.status === 'live').map(w => row(w.id, w.draw, w.name, w.status === 'draft' ? 'Draft' : w.mins + ' min')).join('')}</ul></div>
<div class="group"><h2 class="label">Answers</h2><ul class="rows">${ANSWERS.map(w => row(w.id, 'question', w.q, w.video && !site ? 'Video to come' : 'Short')).join('')}</ul></div>
<div class="group"><h2 class="label">Me</h2><ul class="rows">${row('about', 'portrait', 'The through line', 'About')}${row('proof', 'guitar', 'What people say', 'Testimonials')}${row('hello', 'hello', 'Drop me a line', 'Contact')}</ul></div>
<div class="found"><p class="count">Hidden things found so far:</p><div class="dots" aria-hidden="true"></div></div></div></section></article>`;

const plain = (id, title, draw, colours, inner, label = '') => `<article class="view page" id="${id}" data-title="${title}" ${site ? '' : 'hidden'} ${skin(colours)}><section class="scene open" data-draw="${draw}" ${skin(colours)}><div class="words head"><h1 class="t-huge">${title}</h1></div>${stage(draw)}<div class="words foot"><p class="lede">${label}</p></div></section><div class="block last">${inner}</div></article>`;
const usesPage = () => plain('uses', 'What I use', 'phone', ['#ffe07a', '#241a02', '#c72b12', '#a8200c'], `<div class="uses" style="max-width:820px">${USES.groups.map(g => `<h2>${g[0]}</h2><dl>${g[1].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`).join('')}<p style="margin-top:40px">You came all the way to the tools page. <button type="button" class="inlinebtn js-only" data-egg="401">That’s worth something.</button></p><p class="soft">Last updated ${USES.updated}.</p></div>`, 'The tools behind the work. Things earn a permanent spot here.');
const blogPage = () => plain('blog', 'Between the lines', 'words', ['#f1efe9', '#16130f', '#e5391f', '#c72b12'], `<ul class="posts">${POSTS.filter(p => p.status === 'live').map(p => `<li><a href="${href(p.id)}"><h2 class="t-mid">${p.name}</h2><div><p>${p.tease}</p><p class="meta" style="margin-top:8px"><span>${p.mins} min read</span><time datetime="${p.date}">${nice(p.date)}</time></p></div></a></li>`).join('')}</ul>`, 'Notes on making things, from up a mountain.');
const thanksPage = () => plain('thanks', 'Got your line.', 'hello', ['#d8f25f', '#17210a', '#17210a', '#17210a'], `<p class="answer">I’ll read it myself and write back within 48 hours.</p><p style="margin-top:20px"><a href="/">${go('Back to the start')}</a></p>`, 'It’s on its way up the mountain.');
const lostPage = () => plain('lost', 'Lost the line.', 'tangle', ['#ffb3c7', '#2c0a1a', '#c4123c', '#c4123c'], `<p class="answer">That page isn’t here. It happens to the best strings.</p><p style="margin-top:20px"><a href="/">${go('Back to the start')}</a></p><p><a href="/all/">${go('Everything, listed')}</a></p>`, '404. Not quite the number we like.');

// unfinished posts and the workshop notes sit in private.js, which stays out of the public repo
const notes = () => PRIVATE.notes();

const person = { '@type': 'Person', '@id': SITE.url + '/#person', name: SITE.name, url: SITE.url, jobTitle: 'Designer', sameAs: [SITE.linkedin], address: { '@type': 'PostalAddress', addressCountry: 'CR' } };
const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o })}</script>`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Imbue:opsz,wght@10..100,400&family=Instrument+Sans:wght@400..600&family=Tenor+Sans&display=swap';
const dock = () => `<nav class="dock" aria-label="Main">${[['work', 'Work'], ['weekly', 'Weekly'], ['words', 'Words'], ['ask', 'Ask'], ['hello', 'Hello'], ['all', 'All']].map(([h, t]) => `<a href="${href(h)}">${t}</a>`).join('')}<svg aria-hidden="true"><path/></svg></nav>`;
// Remembers the first page someone landed on and where they came from, so the contact form can say. Also sends the old site's #links to their new spots.
const LANDED = `<script>(function () {
  var old = { '#contact': '#hello', '#testimonials': '#proof', '#partners': '#proof' }[location.hash];
  if (old) location.replace(old);
  try {
    var s = sessionStorage, from = '';
    if (!s.getItem('landedFrom')) {
      try { from = new URL(document.referrer).hostname; } catch (e) {}
      s.setItem('landedFrom', (new URLSearchParams(location.search).get('utm_source') || from || 'direct').slice(0, 200) + ' > ' + location.pathname);
    }
    document.querySelectorAll('input[name="landed_from"]').forEach(function (el) { el.value = s.getItem('landedFrom'); });
  } catch (e) {}
})();</script>`;
const shell = ({ title, desc, body, head = '', mode }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#cfe8d5">
${site ? `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="Brian Wcislo" href="/feed.xml">` : ''}
${head}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${up}site.css?v=${V}">
<style>html:not(.js) .js-only{display:none}</style>
</head>
<body data-mode="${mode}">
<a class="skip" href="#main">Skip to the good part</a>
<header class="top"><a href="${href('home')}">Brian Wcislo</a><div class="right js-only"><button type="button" class="clock" aria-label="Move the sun"></button></div></header>
<button type="button" class="round goback js-only" aria-label="Back to where you were" hidden><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M27 19C22 9 13 9 4 15M11 7l-7.500 8L13 21"/></svg></button>
<button type="button" class="round sound js-only" aria-label="Sound" aria-pressed="true"><svg viewBox="0 0 30 30" aria-hidden="true"><path class="n" d="M2 25C5 21 11 20 11 24S4 28 5 24 11 20 11 18V6L25 3V17C25 14 18 15 18 19S25 22 25 17"/><path class="mute" pathLength="1" d="M3 4 27 27"/></svg></button>
<svg class="cue js-only" viewBox="0 0 150 84" aria-hidden="true"><g class="arrow"><path pathLength="1" d="M4 58C28 76 60 66 54 48S28 42 38 62 112 70 125 12"/><path class="b" pathLength="1" d="M111 27 125 9 137 29"/></g><g class="ring"><path pathLength="1" d="M160 -22C160 -52 108 -62 94 -36S110 10 134 5 164 -26 146 -50"/></g><g class="notes"><path pathLength="1" d="M86 62C88 56 98 56 97 62S85 67 86 62M97 62V30L118 24V54C117 49 107 50 108 56S118 60 118 54"/><path class="c" pathLength="1" d="M40 46C42 41 50 41 49 46S39 51 40 46M49 46V20C54 26 60 26 59 34"/></g></svg>
<main id="main">
${body}
</main>
${dock()}
<div class="toast" role="status"></div>
${site ? LANDED : ''}
<script defer src="${up}line-core.js?v=${V}"></script><script defer src="${up}drawings.js?v=${V}"></script><script defer src="${up}find.js?v=${V}"></script><script defer src="${up}gi-mark.js?v=${V}"></script><script defer src="${up}app.js?v=${V}"></script>
</body>
</html>`;

['dist-site', 'dist-artifact'].forEach(d => fs.rmSync(path.join(here, '..', d), { recursive: true, force: true }));   // start clean, so nothing old is left behind
const put = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
// what Ask can search: a small list, made from the same entries
const finder = () => 'window.FIND = ' + JSON.stringify([
  ...ANSWERS.map(a => ({ kind: 'answer', name: a.q, text: a.a, link: a.link ? href(a.link) : '', linkName: a.link ? find(a.link).name : '', tags: a.tags })),
  ...[...WORK, ...TOYS].map(w => ({ kind: 'work', name: w.name, text: w.answer, link: href(w.id), linkName: w.name, tags: w.kind + ' ' + w.tease })),
  ...POSTS.filter(p => !site || p.status === 'live').map(p => ({ kind: 'post', name: p.name, text: p.tease, link: href(p.id), linkName: p.name, tags: 'blog post writing article' }))
], null, 1) + ';\n';
const copy = (out) => { put(path.join(out, 'find.js'), finder()); ['site.css', 'app.js', 'line-core.js', 'drawings.js', 'gi-mark.js'].forEach(f => fs.copyFileSync(path.join(here, f), path.join(out, f))); fs.mkdirSync(path.join(out, 'img'), { recursive: true }); for (const f of used) for (const s of ['', '-s']) fs.copyFileSync(path.join(here, `img/${f}${s}.webp`), path.join(out, `img/${f}${s}.webp`)); used.clear(); if (ABOUT.commute.video) fs.copyFileSync(path.join(here, 'img', ABOUT.commute.video), path.join(out, 'img', ABOUT.commute.video)); fs.cpSync(path.join(here, 'toys'), path.join(out, 'toys'), { recursive: true }); };

// 1. the prototype
let out = path.join(root, 'dist-artifact');
if (!SITE_ONLY) {
put(path.join(out, 'index.html'), shell({ mode: 'one', title: 'One Line', desc: SITE.description,
  head: '<meta name="claude:search" content="Playable prototype of a rebuilt personal site for designer Brian Wcislo. One live line draws every page: work case studies, testimonials, weekly builds, blog posts, answers, contact. Includes workshop notes on updating it and on AI search.">\n' + ld({ '@graph': [person, { '@type': 'WebSite', url: SITE.url, name: SITE.name }, { '@type': 'FAQPage', mainEntity: ANSWERS.map(a => ({ '@type': 'Question', name: a.q, acceptedAnswer: { '@type': 'Answer', text: a.a } })) }] }),
  body: home() + WORK.map(workPage).join('') + TOYS.map(toyPage).join('') + POSTS.map(postPage).join('') + usesPage() + indexPage() + notes()  }).replace(/href="\/(?:work|blog|play|answers)\/([\w-]+)\/"/g, 'href="#$1"').replace(/href="\/#([\w-]+)"/g, 'href="#$1"'));   // one page here, so links between entries are spots on it
copy(out);
}

// 2. the public site, one page each
site = true; up = '/'; out = path.join(root, 'dist-site'); const urls = [];
const noindex = TEST ? '<meta name="robots" content="noindex, nofollow">' : '';
// search results show about 160 characters, so the description stops at the last whole sentence or word that fits
const short = s => { if (s.length <= 160) return s; const c = s.slice(0, 160), dot = c.lastIndexOf('. '); return dot > 80 ? c.slice(0, dot + 1) : c.slice(0, c.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
// a new picture gets a new address, so apps that saved the old card fetch the new one
const cardVersion = f => { const p = path.join(here, 'static', f); return fs.existsSync(p) ? createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 6) : '1'; };
const page = (u, { title, desc, body, data = [], date, hide }) => {
  desc = short(desc);
  const own = `/og/${u.replace(/\//g, '-').replace(/-$/, '') || 'home'}.png`, og = fs.existsSync(path.join(here, 'static', own)) ? own : '/og/home.png', pic = og + '?v=' + cardVersion(og), full = SITE.url + '/' + u;
  if (!hide) urls.push([u, date]);
  put(path.join(out, u.endsWith('.html') ? u : u + 'index.html'), shell({ mode: 'site', title, desc, body, head: `${hide ? '<meta name="robots" content="noindex">' : noindex}<link rel="canonical" href="${full}">
<meta property="og:type" content="${date ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${full}"><meta property="og:image" content="${SITE.url}${pic}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:site_name" content="${SITE.name}"><meta name="twitter:card" content="summary_large_image">
${ld({ '@graph': data })}` }));
};
const crumbs = (dir, name, u) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [name, '/' + u]].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE.url + h })) });
const website = { '@type': 'WebSite', '@id': SITE.url + '/#site', url: SITE.url, name: SITE.name, publisher: { '@id': person['@id'] } };
page('', { title: SITE.title, desc: SITE.description, body: home(), data: [person, website, ...QUOTES.filter(q => q.ok && !q.only).map(q => ({ '@type': 'Review', itemReviewed: { '@type': 'Service', name: 'Design by Brian Wcislo', provider: { '@id': person['@id'] } }, author: { '@type': 'Person', name: q.who, jobTitle: q.role }, reviewBody: q.full }))] });
for (const e of all) {
  if (e.status === 'draft') continue;
  const u = `${e.dir}/${e.id}/`, make = { work: workPage, play: toyPage, blog: postPage, answers: answerPage }[e.dir];
  const desc = e.answer || e.a || e.tease, title = `${e.titleTag || (e.pageTitle ? e.pageTitle + ': ' + e.name : e.q || e.name)} | ${SITE.name}`;
  const data = e.dir === 'answers' ? { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: e.q, acceptedAnswer: { '@type': 'Answer', text: e.a, author: { '@id': person['@id'] } } }] }
    : e.dir === 'blog' ? { '@type': 'BlogPosting', headline: e.name, description: e.tease, datePublished: e.date, author: { '@id': person['@id'] }, url: `${SITE.url}/${u}`, mainEntityOfPage: `${SITE.url}/${u}` }
    : { '@type': 'CreativeWork', name: e.name, description: desc, creator: { '@id': person['@id'] }, url: `${SITE.url}/${u}` };
  page(u, { title, desc, body: make(e), data: [person, data, crumbs(e.dir, e.name || e.q, u)], date: e.date });
}
page('all/', { title: 'Everything, listed | ' + SITE.name, desc: 'Every project, toy, post and answer on Brian Wcislo’s site, in one list.', body: indexPage(), data: [person] });
page('blog/', { title: 'Between the lines, the blog | ' + SITE.name, desc: 'Brian Wcislo writes about making websites, apps and custom software that people enjoy using.', body: blogPage(), data: [person, { '@type': 'Blog', name: 'Between the lines', url: SITE.url + '/blog/' }] });
page('uses/', { title: 'What I use | ' + SITE.name, desc: 'The tools, tech and setup Brian Wcislo uses to design and build.', body: usesPage(), data: [person] });
page('thanks/', { title: 'Got your line | ' + SITE.name, desc: 'Message received.', body: thanksPage(), hide: true });
page('404.html', { title: 'Lost the line | ' + SITE.name, desc: 'That page isn’t here.', body: lostPage(), hide: true });
const today = new Date().toISOString().slice(0, 10), live = POSTS.filter(p => p.status === 'live');
put(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${SITE.url}/${u}</loc><lastmod>${d || today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
put(path.join(out, 'robots.txt'), TEST ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\n# AI crawlers, explicitly welcome\n${['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'cohere-ai'].map(a => `User-agent: ${a}\nAllow: /\n`).join('\n')}\nSitemap: ${SITE.url}/sitemap.xml\n`);
put(path.join(out, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE.name}, between the lines</title><link>${SITE.url}/blog/</link><description>${esc(SITE.description)}</description><atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/><language>en-us</language>${live.map(p => `<item><title>${esc(p.name)}</title><link>${SITE.url}/blog/${p.id}/</link><guid>${SITE.url}/blog/${p.id}/</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(p.tease)}</description></item>`).join('')}</channel></rss>\n`);
put(path.join(out, 'llms.txt'), `# ${SITE.name}\n\n> ${SITE.description}\n\n${ANSWERS[0].a}\n\n## Work\n\n${WORK.map(w => `- [${w.name}](${SITE.url}/work/${w.id}/): ${w.answer}`).join('\n')}\n\n## Play\n\n${TOYS.map(w => `- [${w.name}](${SITE.url}/play/${w.id}/): ${w.answer}`).join('\n')}\n\n## Writing\n\n${live.map(p => `- [${p.name}](${SITE.url}/blog/${p.id}/): ${p.tease}`).join('\n')}\n\n## Answers\n\n${ANSWERS.map(a => `- [${a.q}](${SITE.url}/answers/${a.id}/): ${a.a}`).join('\n')}\n\n## Contact\n\n- ${SITE.url}/#hello\n- ${SITE.linkedin}\n`);
// every old address, sent to its new home. /blog/, /blog/build-the-blueprint/, /uses/, /feed.xml, /llms.txt, /robots.txt and /sitemap.xml keep theirs.
put(path.join(out, '_redirects'), `/index.html / 301\n/uses.html /uses/ 301\n/builds /#weekly 301\n/builds/ /#weekly 301\n/builds/* /work/:splat 301\n/work /#work 301\n/work/ /#work 301\n/play /all/ 301\n/play/ /all/ 301\n/answers /#ask 301\n/answers/ /#ask 301\n/contact /#hello 301\n/about /#about 301\n/assets/images/og-share.jpg /og/home.png 301\n/assets/images/og-build-the-blueprint.png /og/blog-build-the-blueprint.png 301\n`);
put(path.join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n${TEST ? '  X-Robots-Tag: noindex, nofollow\n' : ''}/toys/*\n  X-Robots-Tag: noindex\n/img/*\n  Cache-Control: public, max-age=604800\n/og/*\n  Cache-Control: public, max-age=86400\n`);
copy(out);
fs.cpSync(path.join(here, 'static'), out, { recursive: true });
console.log('built', urls.length, 'pages', TEST ? '(test copy, hidden from search)' : '');
