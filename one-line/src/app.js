/* The line, and everything it gets up to. No libraries.
   1 the string   2 where it should be   3 how it moves   4 drawing it   5 touch and sound
   6 pages        7 the parts of the page                 8 hidden things                      */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, one = body.dataset.mode === 'one';
  root.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('oneline.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('oneline.' + k, JSON.stringify(v)); } catch (e) { /* private window */ } } };

  const mainEl = $('main'), pageH = () => Math.ceil(mainEl.getBoundingClientRect().bottom + scrollY);   // not scrollHeight: the canvas would count itself

  /* 1. The string: N points. The first and last LEAD of them run off the edges of the screen. */
  const N = 520, LEAD = 26, M = N - LEAD * 2;
  const cur = new Float32Array(N * 2), tgt = new Float32Array(N * 2);
  const off = new Float32Array(N * 2), vel = new Float32Array(N * 2);          // how far each point is pulled, and how fast
  const shapes = {};
  function shape(name) {
    if (shapes[name]) return shapes[name];
    const d = (typeof name === 'string' && DRAWINGS[name]) || DRAWINGS.flat;
    return (shapes[name] = measure(LineCore.sample(d.d, M), d.over));
  }
  function measure(p, over) {                                                   // the picture's own size, ignoring the straight run in and out
    let a = 0, b = M - 1;
    while (a < M - 2 && Math.abs(p[a * 2 + 1] - p[1]) < 3) a++;
    while (b > a + 1 && Math.abs(p[b * 2 + 1] - p[M * 2 - 1]) < 3) b--;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = a; i <= b; i++) { x0 = Math.min(x0, p[i * 2]); x1 = Math.max(x1, p[i * 2]); y0 = Math.min(y0, p[i * 2 + 1]); y1 = Math.max(y1, p[i * 2 + 1]); }
    if (b - a < 4) { a = 0; b = M - 1; x0 = 0; x1 = 1000; y0 = 180; y1 = 420; }
    return { p, over, a, b, x0, x1, y0, y1 };
  }

  /* 2. Where it should be: each scene has a stage, each stage a drawing fitted to it. */
  let W = 0, H = 0, scenes = [], view = null, docH = 0;
  const SUN = 1.25;                                                              // the sun next to its mountain, on a wide screen
  // The first screen: whatever the line draws sits between the title and the words, so it never runs through the letters.
  // The mountain on a phone already does, so it keeps using fit().
  function fitHero(s) {
    const wide = W >= 900, home = s.draw === 'ridge' && !s.custom; s.sunAt = null; if (!wide && home) return false;
    const sh = s.custom || shape(s.draw), q = sh.p, P = s.pts || (s.pts = new Float32Array(N * 2)), box = e => e.getBoundingClientRect();
    const t = box($('h1', s.el)), y0 = t.bottom + scrollY + (wide ? 6 : 4), y1 = box($('.foot', s.el)).top + scrollY - (wide ? 24 : 12);
    let k, ox, oy;
    if (home) {                                                                  // a wide, low range, with the sun kept round and standing on its hill
      k = Math.max(110, y1 - y0) / (228 + 148 * SUN); ox = W / 2 - 500 * k; oy = y1 - 470 * k;
      const sx = clamp(W * .92 / 1000, k, k * 1.7), ax = W / 2 + 242 * sx, ay = oy + 242 * k, r = 74 * k * SUN;
      for (let i = 0; i < M; i++) {
        const x = q[i * 2], y = q[i * 2 + 1], on = Math.abs(Math.hypot(x - 742, y - 168) - 74) < 1.2, o = (i + LEAD) * 2;
        P[o] = on ? ax + (x - 742) * k * SUN : W / 2 + (x - 500) * sx; P[o + 1] = on ? ay + (y - 242) * k * SUN : oy + y * k;
      }
      s.sunAt = { x: ax - ox, y: ay - r - oy, r };
    } else {
      k = Math.max(.05, Math.min(W * .94 / (sh.x1 - sh.x0), (y1 - y0) / (sh.y1 - sh.y0), W * 1.5 / 1000));
      ox = W / 2 - (sh.x0 + sh.x1) / 2 * k; oy = (y0 + y1) / 2 - (sh.y0 + sh.y1) / 2 * k;
      for (let i = 0; i < M; i++) { P[(i + LEAD) * 2] = ox + q[i * 2] * k; P[(i + LEAD) * 2 + 1] = oy + q[i * 2 + 1] * k; }
    }
    s.k = k; s.ox = ox; s.oy = oy; s.stageTop = box(s.stage).top + scrollY;
    const e = LEAD, z = LEAD + M - 1, ax = P[e * 2], ay = P[e * 2 + 1], bx = P[z * 2], by = P[z * 2 + 1];
    for (let i = 0; i < e; i++) { P[i * 2] = mix(Math.min(-30, ax - 30), ax, i / e); P[i * 2 + 1] = ay; }
    for (let i = z + 1; i < N; i++) { P[i * 2] = mix(bx, Math.max(W + 30, bx + 30), (i - z) / (N - 1 - z)); P[i * 2 + 1] = by; }
    s.over = sh.over ? [LEAD + sh.over[0] * M | 0, LEAD + sh.over[1] * M | 0] : null;
    return true;
  }
  function fit(s) {
    if (s.el.classList.contains('hero') && fitHero(s)) return;
    const r = s.stage.getBoundingClientRect(), sh = s.custom || shape(s.draw);
    const w = r.width, h = r.height, k = Math.min(w * .9 / (sh.x1 - sh.x0), h * .94 / (sh.y1 - sh.y0), w * 1.5 / 1000);
    const cx = r.left + w / 2 + scrollX, cy = r.top + scrollY + h / 2, mx = (sh.x0 + sh.x1) / 2, my = (sh.y0 + sh.y1) / 2;
    const P = s.pts || (s.pts = new Float32Array(N * 2)), q = sh.p;
    s.k = k; s.ox = cx - mx * k; s.oy = cy - my * k; s.stageTop = r.top + scrollY;
    for (let i = 0; i < M; i++) { P[(i + LEAD) * 2] = s.ox + q[i * 2] * k; P[(i + LEAD) * 2 + 1] = s.oy + q[i * 2 + 1] * k; }
    const ax = P[LEAD * 2], ay = P[LEAD * 2 + 1], z = LEAD + M - 1, bx = P[z * 2], by = P[z * 2 + 1];
    const from = Math.min(-30, ax - 30), to = Math.max(W + 30, bx + 30);
    // a stage that only fills one column: the line goes round the words, not through them
    const drop = r.left < 5 && r.right < W * .8, fall = r.left > W * .2;
    for (let i = 0; i < LEAD; i++) {
      const o = (z + 1 + i) * 2;
      P[i * 2] = mix(from, ax, i / LEAD); P[i * 2 + 1] = ay; P[o] = mix(bx, to, (i + 1) / LEAD); P[o + 1] = by;
    }
    const road = (p, at, n) => { const q2 = LineCore.sample(p.map(v => v.join(',')).join(' '), n); for (let i = 0; i < n * 2; i++) P[at * 2 + i] = q2[i]; };
    // a drawing that starts with a long flat run joins the line later, so the way round stays clear of the words
    const trim = (e, d, off) => { let n = e; const y = P[e * 2 + 1]; while (n > LEAD && n < z && off(P[n * 2]) && Math.abs(P[n * 2 + 1] - y) < 14) n += d; return off(P[n * 2]) ? e : n; };
    if (drop) { const e = trim(LEAD + sh.b, -1, x => x > r.right - 8), ex = P[e * 2], yb = s.top + s.h - 40, xv = Math.max(r.right + 17, ex + 12); road([[ex, by], [Math.max(ex + 2, xv - 22), by], [xv, by + 24], [xv, yb - 24], [xv + 24, yb], [to, yb]], e, N - e); }
    if (fall) { const e = trim(LEAD + sh.a, 1, x => x < r.left + 8), ex = P[e * 2], xe = Math.min(r.left - 17, ex - 12); road([[xe, r.top + scrollY - 130], [xe, ay - 24], [Math.min(xe + 22, ex - 2), ay], [ex, ay]], 0, e + 1); }
    s.over = sh.over ? [LEAD + sh.over[0] * M | 0, LEAD + sh.over[1] * M | 0] : null;
  }
  function measureAll() {
    W = root.clientWidth; H = innerHeight;
    scenes.forEach(s => {
      const r = s.el.getBoundingClientRect(), c = getComputedStyle(s.el);
      s.top = r.top + scrollY; s.h = r.height;
      s.line = c.getPropertyValue('--line').trim(); s.bg = c.getPropertyValue('--bg').trim(); s.ink = c.getPropertyValue('--ink').trim(); s.pop = c.getPropertyValue('--pop').trim() || s.line;
      if (s.stage) fit(s);
    });
    docH = pageH(); sizeCanvas(); placeExtras();
  }
  function gather() {
    scenes = $$('.scene', view || document).map(el => ({ el, stage: $('.stage', el), draw: el.dataset.draw || 'flat', first: el.dataset.draw || 'flat', then: el.dataset.then, hz: +el.dataset.note || 0, live: 'live' in el.dataset }));
    if (calm) scenes.forEach(s => { if (s.then) s.draw = s.first = s.then; });
    const hung = store.get('hung'), h = scenes.find(s => s.el.classList.contains('hero'));
    if (hung && h) h.custom = measure(Float32Array.from(hung));
    measureAll();
  }
  const withStage = () => scenes.filter(s => s.stage);
  function peek(s, name) {                                                       // change what a scene is drawing
    if (!s || (s.draw === name && !s.custom)) return;
    s.draw = name; s.custom = null; fit(s); stir();
  }
  const sceneOf = el => scenes.find(s => s.el.contains(el));

  let A = null, B = null, P = 0;                                                 // this scene, the next one, and how far between
  function locate() {
    const L = withStage(); if (!L.length) { A = B = null; return; }
    let i = 0; const foot = scrollY + H;
    for (let n = 0; n < L.length; n++) if (L[n].top < foot - 1) i = n;
    B = L[i]; A = i ? L[i - 1] : B;
    P = i ? clamp((foot - B.top) / H) : 1;
  }

  /* 3. How it moves */
  let last = 0, shown = calm ? 1 : 0, wake = 0, energy = 0, acc = 0, held = null, raf = 0, clockT = 0;
  const stir = () => { wake = performance.now(); };
  function step(now) {
    raf = requestAnimationFrame(step);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clockT += dt;
    if (document.hidden) return;
    scenes.forEach(s => { if (s.live && s.stage) { const t = s.stage.getBoundingClientRect().top + scrollY, d = t - s.stageTop; if (d) { s.stageTop = t; s.oy += d; for (let i = 0; i < N; i++) { s.pts[i * 2 + 1] += d; if (s === B) cur[i * 2 + 1] += d; } } } });
    locate(); if (!B) { paint(); return; }
    if (!calm) scenes.forEach(s => { if (s.then && s.draw === s.then && s !== A && s !== B) { s.draw = s.first; fit(s); } });
    const e0 = clamp((P - .16) / .62), since = (now - wake) / 1000;
    for (let i = 0; i < N; i++) {
      const u = i / N, e = A === B ? 1 : calm ? +(P > .5) : ease(clamp(e0 * 1.45 - u * .45)), j = i * 2;
      tgt[j] = mix(A.pts[j], B.pts[j], e); tgt[j + 1] = mix(A.pts[j + 1], B.pts[j + 1], e);
      const speed = calm ? 1e3 : since < 2.2 ? 11 * clamp((since - u * .5) * 2.2, .02, 1) : 13, f = 1 - Math.exp(-dt * speed);
      cur[j] += (tgt[j] - cur[j]) * f; cur[j + 1] += (tgt[j + 1] - cur[j + 1]) * f;
    }
    shown = Math.min(1, shown + dt / 1.7);
    landed(); ring(dt); paint();
  }
  let rest = null, restT = 0;                                                     // when every point is where it belongs, the drawing says so
  function landed() {
    const s = P > .92 ? B : P < .08 ? A : null;
    if (!s || held || energy > 6) { if (!s) rest = null; return; }
    const k = s.first + '/' + s.draw + (s.custom ? '*' : ''); if (rest === k || shown < 1) return;
    for (let i = 0; i < N; i += 7) { const y = tgt[i * 2 + 1]; if (y > scrollY - 60 && y < scrollY + H + 60 && Math.abs(cur[i * 2] - tgt[i * 2]) + Math.abs(cur[i * 2 + 1] - y) > 1.3) return; }
    if (s.then && s.draw === s.first && !calm) setTimeout(() => { if (view.contains(s.el) && s.draw === s.first && !s.custom && (s === A || s === B)) peek(s, s.then); }, 700);   // a scribble with an idea
    const now = performance.now(), quick = now - restT < 260; rest = k; restT = now; if (quick) return;
    if (s.hz) { pick(s.hz, .75); pick(s.hz / 2, .45); }                           // there was a G hiding in there
    else { const n = s.draw === s.first ? [0, 3, 5, 2, 4, 6, 3, 7][Math.max(0, scenes.indexOf(s)) % 8] : [...s.draw].reduce((a, c) => a + c.charCodeAt(0), 0) % 9; note((n + .5) / SCALE.length, s.draw === s.first ? .5 : .24); }
    if (!calm && !s.live) { const c = N / 2 | 0; for (let i = -9; i <= 9; i++) off[(c + i) * 2 + 1] += 5 * (1 - Math.abs(i) / 9); energy = Math.max(energy, 5); }
  }
  function ring(dt) {                                                            // a real plucked string: every point pulls on its neighbours
    if (held) {
      const w = 54, hx = held.x - cur[held.i * 2], hy = held.y - cur[held.i * 2 + 1];
      for (let i = 1; i < N - 1; i++) { const f = Math.pow(Math.max(0, 1 - Math.abs(i - held.i) / w), 1.25); off[i * 2] = hx * f; off[i * 2 + 1] = hy * f; vel[i * 2] = vel[i * 2 + 1] = 0; }
      energy = 1; return;
    }
    if (energy < .02) return;
    acc = Math.min(acc + dt * 340, 20); energy = 0;
    while (acc >= 1) {
      acc--;
      for (let i = 2; i < N * 2 - 2; i++) vel[i] = (vel[i] + .82 * (off[i - 2] - 2 * off[i] + off[i + 2]) - off[i] * .0006 + .09 * (vel[i - 2] - 2 * vel[i] + vel[i + 2])) * .9915;
      for (let i = 2; i < N * 2 - 2; i++) off[i] += vel[i];
    }
    for (let i = 2; i < N * 2 - 2; i += 5) energy = Math.max(energy, Math.abs(off[i]) + Math.abs(vel[i]));
  }
  function pluck(i, dx, dy, loud = true) {
    if (calm) { if (loud) note(i / N, .6); return; }
    const m = Math.hypot(dx, dy) || 1, a = clamp(m * 1.3, 9, 34), w = 9;
    for (let n = -w; n <= w; n++) { const j = i + n; if (j < 1 || j > N - 2) continue; const f = 1 - Math.abs(n) / w; off[j * 2] += dx / m * a * f; off[j * 2 + 1] += dy / m * a * f; }
    energy = 1; if (loud) note(i / N, clamp(a / 30, .3, 1));
  }

  /* 4. Drawing it. The canvases are part of the page, so the line never slides against the words. */
  const under = document.createElement('canvas'), over = document.createElement('canvas');
  under.className = 'line under'; over.className = 'line over'; under.setAttribute('aria-hidden', 'true'); over.setAttribute('aria-hidden', 'true');
  body.append(under, over);
  const g = under.getContext('2d'), f = over.getContext('2d');
  let dpr = 1, ch = 0, ct = 0, padY = 0, lw = 5, overUsed = false;
  function sizeCanvas() {
    dpr = Math.min(2, devicePixelRatio || 1); padY = Math.round(H * .22); ch = Math.min(H + padY * 2, Math.max(docH, H)); lw = clamp(W * .0044, 4.2, 7.5);
    [under, over].forEach(c => { const w = Math.round(W * dpr), h = Math.round(ch * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = W + 'px'; c.style.height = ch + 'px'; } });
    ct = -1e6;
  }
  const X = i => cur[i * 2] + off[i * 2], Y = i => cur[i * 2 + 1] + off[i * 2 + 1] + (calm ? 0 : Math.sin(i * .045 + clockT * 1.25) * 1.5);
  function trace(c, a, b) {
    c.beginPath(); c.moveTo(X(a), Y(a));
    for (let i = a + 1; i < b - 1; i++) { const x = X(i), y = Y(i); c.quadraticCurveTo(x, y, (x + X(i + 1)) / 2, (y + Y(i + 1)) / 2); }
    c.lineTo(X(b - 1), Y(b - 1));
  }
  let sunFill = null, sunR = 1, flood = null, sketch = null;
  function paint() {
    const y = scrollY, want = clamp(y - padY, 0, Math.max(0, docH - ch));
    if (Math.abs(want - ct) > padY * .55 || (want === 0 && ct !== 0) || y < ct || y + H > ct + ch) { ct = Math.round(want); under.style.transform = over.style.transform = `translate3d(0,${ct}px,0)`; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, ch); g.translate(0, -ct); g.lineWidth = lw; g.lineCap = g.lineJoin = 'round';
    if (overUsed) { f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, W, ch); overUsed = false; }
    if (!B) return;
    const end = Math.max(3, Math.round(N * ease(shown)));
    if (flood) { trace(g, 0, end); g.strokeStyle = flood.line; g.stroke(); return; }
    scenes.forEach(s => {
      if (s.top > ct + ch || s.top + s.h < ct) return;
      g.save(); g.beginPath(); g.rect(0, s.top, W, s.h); g.clip();
      if (sunFill && s.sun && !s.custom && s.draw === 'ridge') { g.fillStyle = sunFill; g.beginPath(); g.arc(s.sun.x, s.sun.y, s.sun.r * sunR * clamp(shown * 2 - 1), 0, 7); g.fill(); }
      if (s.live) { f.translate(0, -ct); f.lineWidth = lw; f.lineCap = f.lineJoin = 'round'; trace(f, 0, end); f.strokeStyle = s.line; f.stroke(); overUsed = true; g.restore(); return; }
      trace(g, 0, end); g.strokeStyle = s.line; g.stroke();
      if (sketch && s === sketch.s && sketch.p.length > 3) { g.beginPath(); g.moveTo(sketch.p[0], sketch.p[1]); for (let i = 2; i < sketch.p.length; i += 2) g.lineTo(sketch.p[i], sketch.p[i + 1]); g.stroke(); }
      g.restore();
    });
    const s = P > .8 ? B : P < .2 ? A : null;                                     // the stretch that passes in front of the words
    if (s && s.over && !s.live && !s.custom && shown === 1) {
      f.translate(0, -ct); f.lineWidth = lw; f.lineCap = f.lineJoin = 'round';
      f.save(); f.beginPath(); f.rect(0, s.top, W, s.h); f.clip(); trace(f, s.over[0], s.over[1]); f.strokeStyle = s.line; f.stroke(); f.restore(); overUsed = true;
    }
  }

  /* 5. Touch and sound */
  let ac = null, out = null, soundOn = store.get('sound') !== 'off'; const bufs = {};
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];                  // major pentatonic: there are no wrong notes
  const home = () => B && B.hz ? 98 : 146.83;                                     // in D, except where a G is hiding
  const note = (u, gain = .7) => pick(home() * Math.pow(2, SCALE[clamp(Math.floor(u * SCALE.length), 0, SCALE.length - 1)] / 12), gain);
  function pick(freq, gain = .7) {
    if (!soundOn || !ac || ac.state !== 'running') return;
    const n = Math.round(freq * 10);
    if (!bufs[n]) {                                                              // Karplus-Strong: a burst of noise that settles into a string
      const sr = ac.sampleRate, len = sr * 2.4 | 0, b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), exact = sr / freq - .5, p = Math.floor(exact), fr = exact - p;
      let lp = 0; for (let i = 0; i <= p + 1; i++) { lp = lp * .55 + (Math.random() * 2 - 1) * .45; d[i] = lp; }
      const at = i => d[i - p] * (1 - fr) + d[i - p - 1] * fr;                    // a fraction of a sample keeps the high notes in tune
      for (let i = p + 2; i < len; i++) d[i] = (at(i) + at(i - 1 > p + 1 ? i - 1 : i)) * .5 * .9965;
      for (let i = 0; i < 60; i++) d[i] *= i / 60; for (let i = 0; i < 4000; i++) d[len - 1 - i] *= i / 4000;
      bufs[n] = b;
    }
    const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = bufs[n]; v.gain.value = gain * .5; s.connect(v); v.connect(out); s.start();
  }
  function tuneUp() {                                                            // a dry string, plus a little room for it to ring in
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      const sr = ac.sampleRate, n = sr * 1.8 | 0, room = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = room.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      out = ac.createGain(); const cv = ac.createConvolver(), wet = ac.createGain(); cv.buffer = room; wet.gain.value = .16; out.connect(ac.destination); out.connect(cv); cv.connect(wet); wet.connect(ac.destination);
    }
    if (ac.state !== 'running' && ac.resume) return ac.resume();
  }
  // Browsers keep quiet until the first tap or key. The very first one starts the music.
  const GEST = ['pointerup', 'touchend', 'mousedown', 'click', 'keydown']; let awake = false;
  function first(e) {
    if (!soundOn || awake || (e.target.closest && e.target.closest('.sound'))) return;
    const up = tuneUp(); if (up && up.then) up.then(hello, () => {}); else if (ac) hello();
  }
  function hello() { if (awake || !ac || ac.state !== 'running') return; awake = true; GEST.forEach(t => removeEventListener(t, first, true)); rest = null; }
  GEST.forEach(t => addEventListener(t, first, true));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (soundOn) ac.resume(); });
  const sb = $('.sound'), cue = $('.cue'), sbShow = () => { sb.setAttribute('aria-pressed', soundOn); sb.setAttribute('aria-label', soundOn ? 'Sound is on. Turn it off' : 'Sound is off. Turn it on'); };
  sbShow();
  sb.addEventListener('click', () => {
    soundOn = !soundOn; store.set('sound', soundOn ? 'on' : 'off'); store.set('cue', 1); cue.classList.remove('on'); sbShow();
    if (!soundOn) { if (ac) ac.suspend(); toast('Quiet as a sloth.', 1600); return; }
    Promise.resolve(tuneUp()).then(() => { hello(); [.1, .35, .6].forEach((u, i) => setTimeout(() => note(u, .5), i * 120)); }); toast(ac ? 'You can’t play a wrong note. I checked.' : 'No sound in this browser. Hum something.');
  });
  // Now and then the line points at the button, circles it, or drops a note beside it
  let cueN = 0; const nudge = () => { if (store.get('cue') || document.hidden || !soundOn || root.classList.contains('down')) return; const k = innerWidth <= 700 ? 'ring' : ['arrow', 'ring', 'notes'][cueN++ % 3];   // on a phone, only the ring has room to stay off the words
    cue.dataset.k = k; cue.classList.remove('on'); void cue.getBoundingClientRect(); cue.classList.add('on'); setTimeout(() => cue.classList.remove('on'), calm ? 3600 : 6400); };
  setTimeout(nudge, 3000); setInterval(nudge, 40000);

  function nearest(x, y, r) { let best = -1, bd = r * r; for (let i = 3; i < N - 3; i++) { const dx = X(i) - x, dy = Y(i) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } } return best; }
  let px = null, py = 0, armed = true, busy = false;
  function moved(x, y) {                                                         // x and y in page coordinates
    alive(); if (held) { held.x = x; held.y = y; return; }
    if (px !== null && !busy) {
      const dx = x - px, dy = y - py, d = Math.hypot(dx, dy), n = Math.min(6, Math.ceil(d / 14)); let hit = -1;
      for (let s = 1; s <= n && hit < 0; s++) hit = nearest(px + dx * s / n, py + dy * s / n, 9);
      if (hit >= 0) { if (armed && d > 1.5) { pluck(hit, dx, dy); armed = false; } } else armed = true;
      strum(px, py, x, y);
    }
    px = x; py = y;
  }
  const inert = t => t.closest && t.closest('a,button,input,textarea,select,summary,.pad,.loose,iframe,.film,.open-cube');
  addEventListener('mousemove', e => moved(e.pageX, e.pageY), { passive: true });
  addEventListener('mousedown', e => { if (e.button || inert(e.target)) return; const i = nearest(e.pageX, e.pageY, 26); if (i > 0 && !calm) { held = { i, x: e.pageX, y: e.pageY }; e.preventDefault(); } });
  const letGo = () => { if (!held) return; const h = held; held = null; energy = 1; note(h.i / N, .9); armed = false; };
  addEventListener('mouseup', letGo); addEventListener('blur', letGo);
  let since0 = 0;                                                                // rest a finger on the line to pull it. Swipe straight away and the page scrolls
  addEventListener('touchstart', e => {
    const t = e.touches[0]; px = t.pageX; py = t.pageY; armed = true; alive();
    if (e.touches.length > 1 || inert(e.target) || calm) return;
    const i = nearest(t.pageX, t.pageY, 24); if (i > 0) { held = { i, x: t.pageX, y: t.pageY }; since0 = performance.now(); }
  }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (held && since0 && performance.now() - since0 < 110) held = null; since0 = 0; if (held && e.cancelable) e.preventDefault(); moved(t.pageX, t.pageY); }, { passive: false });
  addEventListener('touchend', () => { letGo(); px = null; }); addEventListener('touchcancel', () => { letGo(); px = null; });

  /* 6. Pages. The private copy keeps every page in one file and uses #names. The real site has one file per page,
        fetched when you ask for it, so the line never stops. Without this script every link still works. */
  const spots = {}, pages = {}, views = () => $$('main > .view'); let where = '', strings = [], hero = null;
  const titleHome = document.title;
  const scrollTo0 = y => scrollTo({ top: y, behavior: 'instant' });
  const headFor = () => { const s = scenes[0]; if (s) root.style.setProperty('--h-ink', s.ink); };
  const tidy = p => p.replace(/index\.html$/, '') || '/';
  function pageAt(path) {                                                        // a promise of the page that lives at this address
    if (pages[path]) return pages[path];
    return (pages[path] = fetch(path).then(x => { if (!x.ok) throw x; return x.text(); }).then(t => {
      const d = new DOMParser().parseFromString(t, 'text/html'), v = d.querySelector('main > .view'); if (!v) throw 0;
      keep(v, d); v.hidden = true; mainEl.append(document.adoptNode(v)); setup(v); return v;
    }).catch(e => { delete pages[path]; throw e; }));
  }
  const keep = (v, d) => { v.meta = { title: d.title, desc: ($('meta[name=description]', d) || {}).content, canon: ($('link[rel=canonical]', d) || {}).href }; };
  function show(v) {
    if (view === v) return false;
    views().forEach(x => { x.hidden = x !== v; }); view = v;
    $$('iframe[data-src]').forEach(f2 => { const mine = v.contains(f2); if (mine && !f2.getAttribute('src')) f2.src = f2.dataset.src; if (!mine && f2.getAttribute('src')) f2.removeAttribute('src'); });
    return true;
  }
  const yOf = el => el.getBoundingClientRect().top + scrollY - (el.tagName === 'DETAILS' ? 90 : 0);
  // Go to a view, or a spot in it. `from` is where the colour spreads out from; `y` is a remembered spot to return to.
  // Quick presses overlap. Only the newest one arrives, and arriving lifts every cover, so the page can't stay hidden under one.
  const uncover = () => { flood = null; root.classList.remove('flooding'); $$('.flood').forEach(x => x.remove()); };
  function land(target, el, from, y) {
    if (flood && flood.to === target && from) { flood.aim(el, y); return; }      // already on the way there: a second press only picks the spot
    const changing = view !== target, oldY = scrollY, open = () => { if (el && el.tagName === 'DETAILS') el.open = true; };
    const arrive = () => {
      const was = scrollY; show(target); gather(); open();
      scrollTo0(y != null ? y : el && el !== target ? yOf(el) : 0); measureAll();
      for (let i = 0; i < N; i++) cur[i * 2 + 1] += scrollY - was;
      rest = null; stir(); headFor(); theme(true); arrivedAt(target);
      document.title = one ? (target.dataset.title ? target.dataset.title + ' | One Line' : titleHome) : target.meta.title;
      if (!one) { const m = $('meta[name=description]'), c = $('link[rel=canonical]'); if (m) m.content = target.meta.desc || ''; if (c) c.href = target.meta.canon || ''; }
      root.classList.toggle('has-back', target.id !== 'home'); backB.hidden = target.id === 'home';
      const s = scenes[0]; if (s && !calm && y == null) { s.el.classList.remove('enter'); void s.el.offsetWidth; s.el.classList.add('enter'); setTimeout(() => s.el.classList.remove('enter'), 1000); }
      const h = $('h1, h2', el && el !== target ? el : target); if (h && from && y == null) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; }
    };
    if (changing && view && !calm && from) {
      const was = target.hidden; target.hidden = false; const c = getComputedStyle($('.scene', target) || target), bg = c.getPropertyValue('--bg').trim(), ln = c.getPropertyValue('--line').trim(); target.hidden = was;
      const d = document.createElement('div'); d.className = 'flood'; d.style.background = bg || '#cfe8d5';
      $$('.flood').slice(0, -1).forEach(x => x.remove()); body.append(d); root.classList.add('flooding');   // the cover below stays until this one has spread
      const R = Math.hypot(Math.max(from.x, W - from.x), Math.max(from.y, H - from.y)) + 20, at = `at ${from.x}px ${from.y}px`;
      const done = () => { if (flood !== mine) return; try { arrive(); } finally { uncover(); } };
      const mine = flood = { line: ln || '#e5391f', to: target, due: performance.now() + 1500, aim: (e2, y2) => { el = e2; y = y2; }, done };
      if (d.animate) { d.animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${R}px ${at})` }], { duration: y != null ? 380 : 520, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished.then(done, done); setTimeout(done, 800); } else done();
    } else if (changing || !view) { try { arrive(); } finally { if (flood) uncover(); } }
    else {
      if (flood) uncover();                                                      // changed your mind on the way: stay here
      open(); const to = y != null ? y : el && el !== target ? yOf(el) : 0;
      if (Math.abs(to - oldY) > H * 3 && !calm) scrollTo0(to > oldY ? to - H * .9 : to + H * .9);
      scrollTo({ top: to, behavior: calm ? 'instant' : 'smooth' });
    }
  }
  // An address becomes a view and maybe a spot inside it
  function find(href) {
    const u = new URL(href, location.href), id = decodeURIComponent(u.hash.slice(1));
    if (one) { const el = id && document.getElementById(id), v = el && el.closest('.view'); return Promise.resolve([v || $('#home'), v ? el : null]); }
    return pageAt(tidy(u.pathname)).then(v => { let el = null; if (id) { try { el = v.querySelector('#' + CSS.escape(id)); } catch (e) { /* odd name */ } } return [v, el]; });
  }
  // Every stop remembers how far down you were, so going back puts you exactly there
  let stop = 0, trail = [], hist = true, ys = {}, going = null; try { ys = JSON.parse(sessionStorage.getItem('oneline.ys')) || {}; } catch (e) { /* fine */ }
  const mark = () => { if (flood) return; ys[stop] = Math.round(scrollY); try { sessionStorage.setItem('oneline.ys', JSON.stringify(ys)); } catch (e) { /* fine */ } };
  try { history.scrollRestoration = 'manual'; if (history.state && history.state.n != null) stop = history.state.n; else history.replaceState({ n: 0 }, ''); } catch (e) { hist = false; }
  let turn = 0, leftAt = -1e4;                                                   // a page that loads slowly can't arrive after a newer press
  function go(href, from) {
    const my = ++turn;
    find(href).then(([v, el]) => {
      if (my !== turn) return;
      const u = new URL(href, location.href), addr = one ? u.hash || '#home' : u.pathname + u.hash;
      if (addr !== where) {                                                      // pressing the same button twice is one stop, not two
        mark(); trail.push({ href: where, y: scrollY });
        if (hist) { try { stop++; delete ys[stop]; history.pushState({ n: stop }, '', addr); } catch (e) { hist = false; } }
      }
      where = addr; land(v, el, from);
    }, () => { if (my === turn) location.href = href; });
  }
  function back(from) {
    if (hist && stop > 0) { if (performance.now() - leftAt < 450) return; leftAt = performance.now(); going = from; history.back(); return; }   // two quick taps go back once, and never off the site
    const t = trail.pop(), my = ++turn; if (t) { find(t.href || (one ? '#home' : '/')).then(([v]) => { if (my !== turn) return; where = t.href; land(v, null, from, t.y); }); return; }
    go(one ? '#home' : '/', from);
  }
  addEventListener('popstate', e => {
    if (location.hash === '#main') return;
    mark(); const n = e.state && e.state.n != null ? e.state.n : null, y = n != null ? ys[n] : null; if (n != null) stop = n; where = one ? location.hash : location.pathname + location.hash;
    const from = going, my = ++turn; going = null;
    find(location.href).then(([v, el]) => { if (my === turn) land(v, n != null ? null : el, from, y != null ? y : null); }, () => { if (my === turn) location.reload(); });
  });
  // The safety net. If a page change is ever cut short, the page comes back by itself within a second or two.
  function rescue() {
    if (document.hidden || !view || root.classList.contains('bare')) return;
    if (flood && performance.now() > flood.due) flood.done();
    if (!flood && (root.classList.contains('flooding') || $('.flood'))) uncover();
    if (view.hidden || views().some(x => x !== view && !x.hidden)) { views().forEach(x => { x.hidden = x !== view; }); gather(); theme(true); }
    $$('.rv:not(.in)', view).forEach(el => { const b = el.getBoundingClientRect(); if (b.top < H * .6 && b.bottom > 0) el.classList.add('in'); });
  }
  setInterval(rescue, 700); addEventListener('pageshow', rescue); document.addEventListener('visibilitychange', rescue);
  const ours = a => { if (!a || a.target || a.classList.contains('skip') || a.origin !== location.origin) return false; const h = a.getAttribute('href'); return one ? h[0] === '#' : !/\.\w+$/.test(a.pathname); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!ours(a) || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); go(a.href, { x: e.clientX || W / 2, y: e.clientY || H / 2 });
  });
  if (!one) ['pointerover', 'touchstart', 'focusin'].forEach(t => addEventListener(t, e => { const a = e.target.closest && e.target.closest('a[href]'); if (ours(a)) pageAt(tidy(a.pathname)).catch(() => {}); }, { passive: true }));   // a head start
  const backB = $('.goback'); backB.addEventListener('click', e => back({ x: e.clientX || 40, y: e.clientY || 40 }));
  let sw = null;                                                                 // swipe right to go back
  addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length === 1 && t.clientX > 24 && !(e.target.closest && e.target.closest('input,textarea,select,.pad,.loose,.open-cube,iframe')) ? { x: t.clientX, y: t.clientY, t: performance.now() } : null; }, { passive: true });
  addEventListener('touchend', e => { if (!sw || !view || view.id === 'home') return; const t = e.changedTouches[0], dx2 = t.clientX - sw.x, dy2 = t.clientY - sw.y; if (dx2 > 84 && Math.abs(dy2) < 44 && performance.now() - sw.t < 700) back({ x: 0, y: t.clientY }); sw = null; }, { passive: true });

  /* The dock wears the colours of whatever you're looking at */
  const dock = $('.dock'), dl = $$('.dock a'), dp = $('.dock path'); let dx = 0, dw = 0, themed = null, topped = null, active = -1;
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722; }, ratio = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) || 1; };
  function theme(force) {
    locate(); const mid = scrollY + H * .72, s = scenes.filter(x => x.top <= mid).pop() || scenes[0]; if (!s) return;
    const up = scenes.filter(x => x.top <= scrollY + 36).pop() || scenes[0]; if (up !== topped || force) { topped = up; root.style.setProperty('--t-ink', up.ink); root.style.setProperty('--t-bg', up.bg); }
    if (s !== themed || force) { themed = s; root.style.setProperty('--d-ink', s.ink); root.style.setProperty('--d-bg', s.bg); root.style.setProperty('--d-pop', [s.pop, s.line].sort((a, z) => ratio(z, s.ink) - ratio(a, s.ink)).find(c => ratio(c, s.ink) >= 4.5) || s.bg); if (!root.classList.contains('bare')) body.style.backgroundColor = s.bg; $('meta[name=theme-color]').content = s.bg; }
    let n = -1; const id = view && view.id;
    if (id === 'home') { const y = scrollY + H * .5; ['work', 'weekly', 'words', 'ask', 'hello'].forEach((k, i) => { const el = document.getElementById(k); if (el) { const r = el.getBoundingClientRect(); if (r.top + scrollY <= y && r.bottom + scrollY > y) n = i; } }); }
    else if (view && view.dataset.dock) n = +view.dataset.dock;
    if (n !== active || force) { active = n; dl.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); knot(); }
  }
  function knot() {                                                             // a small loop in the line sits under where you are
    const w = dock.clientWidth, a = dl[active], x = a ? a.offsetLeft + a.offsetWidth / 2 : -40, from = dx || x, t0 = performance.now(); dw = w;
    const draw = v => dp.setAttribute('d', v < 0 ? `M26 3H${w - 26}` : `M26 3H${v - 12}C${v + 4} 3 ${v + 10} 13 ${v} 13S${v - 4} 3 ${v + 12} 3H${w - 26}`);
    dx = x; if (calm || from < 0 || x < 0) { draw(x); return; }
    (function go(t) { const e = clamp((t - t0) / 420); draw(mix(from, x, 1 - Math.pow(1 - e, 3))); if (e < 1 && dx === x) requestAnimationFrame(go); })(t0);
  }
  let lastY = scrollY, run = 0;                                                  // the round buttons step aside while you read down, and come back when you look up
  const aside = () => { const y = scrollY, d = y - lastY; lastY = y; run = d * run < 0 ? d : run + d; if (y < 140 || run < -24) root.classList.remove('down'); else if (run > 60) root.classList.add('down'); };
  addEventListener('scroll', () => { theme(); alive(); peekRow(); aside(); }, { passive: true });
  const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (x) { /* already let go */ } };

  /* 7. The parts of the page. setup() runs once for each page, whenever it turns up. */
  const tEl = $('.toast'); let tT = 0;
  function toast(s, ms = 3600) { tEl.textContent = s; tEl.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => tEl.classList.remove('on'), ms + s.length * 22); }

  // Quotes as strings
  const strummed = {};
  function twang(s, x, v = 1) {
    s.a = 17 * v; s.t = 0; s.x = clamp(x / W * 1000, 60, 940); note(.06 + (strings.length - 1 - s.i) * .1, .8); strummed[s.i] = Date.now();
    if (strings.length > 3 && strings.every(q => Date.now() - (strummed[q.i] || 0) < 6000)) found('chord', 'That’s a chord. You’re hired.');
    if (!s.on && !calm) { s.on = true; let l = performance.now(); (function go(t) { const dt = Math.min(.05, (t - l) / 1000); l = t; s.t += dt; s.a *= Math.exp(-dt * 2.3); const y = 20 + s.a * Math.cos(s.t * (38 + s.i * 7)); s.path.setAttribute('d', `M0 20Q${s.x} ${y.toFixed(1)} 1000 20`); if (s.a > .25) requestAnimationFrame(go); else { s.on = false; s.path.setAttribute('d', 'M0 20Q500 20 1000 20'); } })(l); }
  }
  function strum(x0, y0, x1, y1) {
    if (!strings.length || !view || view.id !== 'home') return; if (y0 === y1) return;
    const lo = Math.min(y0, y1), hi = Math.max(y0, y1), box = strings[0].d.parentElement.getBoundingClientRect(); if (box.top + scrollY > hi || box.bottom + scrollY < lo) return;
    strings.forEach(s => { const r = s.svg.getBoundingClientRect(), y = r.top + scrollY + r.height / 2; if (lo < y && hi >= y) twang(s, x1, clamp((hi - lo) / 16, .4, 1)); });
  }
  let rowNow = null;
  function peekRow() {                                                           // on a phone the list drives the line as you scroll
    if (!view || view.id !== 'all' || hoverable) return;
    const y = H * .5; let best = null, bd = 1e9;
    $$('.rows a', view).forEach(a => { const r = a.getBoundingClientRect(); if (!r.height) return; const d = Math.abs(r.top + r.height / 2 - y); if (d < bd) { bd = d; best = a; } });
    if (best && best !== rowNow) { if (rowNow) rowNow.classList.remove('at'); rowNow = best; best.classList.add('at'); peek(scenes[0], best.dataset.peek); }
  }

  // Hover or focus anything with data-peek and the line becomes it
  const hoverable = matchMedia('(hover: hover)').matches;
  function setup(v) {
  const $ = (s, r0 = v) => r0.querySelector(s), $$ = (s, r0 = v) => [...r0.querySelectorAll(s)];
  $$('iframe[src]').forEach(f2 => { f2.dataset.src = f2.getAttribute('src'); if (v !== view) f2.removeAttribute('src'); });
  if ($('.hero')) { hero = $('.hero'); }
  $$('[data-peek]').forEach(el => {
    const go = () => { const s = sceneOf(el); if (s) peek(s, el.dataset.peek); };
    if (hoverable) el.addEventListener('mouseenter', go); el.addEventListener('focus', go);
  });
  $$('.svc button').forEach(b => {
    const open = () => { const li = b.closest('li'); $$('.svc li').forEach(x => { x.toggleAttribute('data-on', x === li); $('button', x).setAttribute('aria-expanded', x === li); }); const s = sceneOf(b); if (s) peek(s, b.dataset.peek); };
    b.addEventListener('click', open);
  });
  const fi = $('.filter input');
  if (fi) fi.addEventListener('input', () => {
    const q = fi.value.trim().toLowerCase(); let first = null;
    $$('.rows a').forEach(a => { const ok = !q || q.split(/\s+/).every(w => a.dataset.find.includes(w)); a.parentElement.hidden = !ok; if (ok && !first) first = a; });
    $$('.group').forEach(gp => { gp.hidden = !$$('.rows li', gp).some(l => !l.hidden); });
    peek(scenes[0], first ? first.dataset.peek : 'question'); docH = pageH(); measureAll();
  });

  if ($('.strings')) strings = $$('.strings details').map((d, i) => ({ d, i, svg: $('.string', d), path: $('path', d), a: 0, t: 0, x: 500 }));
  if ($('.strings')) strings.forEach(s => { s.d.addEventListener('toggle', () => { docH = pageH(); measureAll(); if (s.d.open) twang(s, W / 2); }); });
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => measureAll()));

  // Ask
  const ask = $('.ask');
  if (ask) {
    const say = $('.reply'), inp = $('input', ask), F = window.FIND || [];
    const dull = new Set('a an the is are do does did can could you your i me my we us our to of for in on it its this that with and or how what who when where why will would be have has need get make fix help about long'.split(' '));
    const near = { afford: 'cost', expensive: 'cost', price: 'cost', pricing: 'cost', budget: 'cost', excel: 'spreadsheet', sheets: 'spreadsheet', timeline: 'long', fast: 'time', quickly: 'time', testimonial: 'quote', reviews: 'quote', logo: 'brand', truck: 'truck', kids: 'museum', museum: 'museum', chatgpt: 'ai', gpt: 'ai', hire: 'hire', game: 'game', music: 'instrument', blog: 'blog', training: 'training', app: 'app' };
    const words = s => s.toLowerCase().replace(/[^a-z0-9$% ]+/g, ' ').split(/\s+/).filter(Boolean);
    const answer = q => {
      const raw = words(q), w = raw.filter(x => !dull.has(x)).flatMap(x => near[x] ? [x, near[x]] : [x]); if (/how long/.test(q.toLowerCase())) w.push('timeline');
      const hits = F.map(e => { const n = words(e.name), t = words(e.tags), b = words(e.text); let s = 0; w.forEach(x => { const m = l => l.some(y => y === x || (x.length > 3 && y.startsWith(x.slice(0, Math.max(4, x.length - 2))))); if (m(t)) s += 3; if (m(n)) s += 3; if (m(b)) s += 1; }); return { e, s: s + (s && e.kind === 'answer' ? 1.5 : 0) }; }).filter(h => h.s > 1).sort((a, b) => b.s - a.s);
      say.textContent = '';
      const p = document.createElement('p'); p.className = 'a'; const top = hits[0];
      p.textContent = top ? top.e.text : /love|marry|joke|meaning|weather/.test(q) ? 'Above my pay grade. I mostly do lines.' : 'I don’t have a good line for that one yet. Ask me directly and it may end up on this page.'; say.append(p);
      const add = (h, t) => { const a = document.createElement('a'); a.href = h; a.innerHTML = '<span class="go"></span>'; a.firstChild.textContent = t; a.style.cssText = 'text-decoration:underline;text-underline-offset:5px'; say.append(a); };
      const seen = new Set(); if (top) [top, ...hits.slice(1, 4)].forEach(h => { if (h.e.link && !seen.has(h.e.link) && seen.size < 2) { seen.add(h.e.link); add(h.e.link, 'See ' + h.e.linkName); } });
      if (!top) add(one ? '#hello' : '/#hello', 'Ask Brian'); measureAll();
      const s = sceneOf(ask); if (s && B === s) for (let i = LEAD; i < N; i += 60) pluck(i, 0, i % 120 ? 14 : -14, false); note(.4, .5);
    };
    ask.addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim()) { answer(inp.value.trim()); } else inp.focus(); });
    $$('.chips button').forEach(b => b.addEventListener('click', () => { inp.value = b.textContent; answer(b.textContent); }));
  }

  // Draw me a line
  let drawn = null;
  const pad = $('.pad');
  if (pad) {
    const said = $('.said'); let P2 = null;
    const judge = p => {
      let L = 0, turns = 0, prev = null, minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (let i = 0; i < p.length; i += 2) { minx = Math.min(minx, p[i]); maxx = Math.max(maxx, p[i]); miny = Math.min(miny, p[i + 1]); maxy = Math.max(maxy, p[i + 1]); if (i) { const a = Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]); L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (prev !== null) { let d = a - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; turns += Math.abs(d); } prev = a; } }
      const ends = Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]), box = Math.max(maxx - minx, maxy - miny);
      if (box < 14) return 'A dot. A person of few words. I respect that.';
      if (ends / L > .965) return 'Straight to the point. We’ll get along.';
      if (L > box * 6.5 || turns > 30) { found('scribble', null); return 'Ah. That’s a 39-tab spreadsheet. I know a guy.'; }
      if (ends < box * .2 && turns < 11) return 'A closed loop. You already know how this ends, don’t you?';
      if (turns > 12) return 'Lots of turns, one line. That’s most good projects.';
      return ['Nice hand. That’s a better brief than most.', 'I’d frame that.', 'Bold. Slightly wobbly. Perfect.'][Math.floor(Math.random() * 3)];
    };
    const down = e => { busy = true; P2 = [e.pageX, e.pageY]; sketch = { s: sceneOf(pad), p: P2 }; capture(pad, e); e.preventDefault(); };
    const move = e => { if (!P2) return; const n = P2.length; if (Math.hypot(e.pageX - P2[n - 2], e.pageY - P2[n - 1]) > 3) P2.push(e.pageX, e.pageY); };
    const up = e => {
      if (!P2) return; busy = false; sketch = null; const p = P2; P2 = null; const s = sceneOf(pad);
      const goneX = p[p.length - 2] - p[0], goneY = p[p.length - 1] - p[1];
      if (e && e.pointerType === 'touch' && Math.abs(goneY) > 70 && Math.abs(goneX) < 36 && p.length < 80) { scrollBy({ top: -goneY * 2.2, behavior: calm ? 'instant' : 'smooth' }); return; }   // that was a scroll, not a drawing
      said.textContent = judge(p);
      if (p.length < 6) { p.push(p[0] + 5, p[1] + 5, p[0] + 9, p[1]); }
      if (p[0] > p[p.length - 2]) { const r = []; for (let i = p.length - 2; i >= 0; i -= 2) r.push(p[i], p[i + 1]); p.splice(0, p.length, ...r); }
      const q = [], r = pad.getBoundingClientRect(); for (let i = 0; i < p.length; i += 2) q.push(((p[i] - r.left) / r.width * 1000).toFixed(1) + ',' + ((p[i + 1] - r.top - scrollY) / r.width * 1000).toFixed(1));
      const sm = LineCore.sample(q.join(' '), M); s.custom = measure(sm); const k = r.width / 1000;
      Object.assign(s.custom, { x0: 50, x1: 950, y0: 0, y1: r.height / k }); fit(s);
      for (let i = 0; i < N; i++) { cur[i * 2] = s.pts[i * 2]; cur[i * 2 + 1] = s.pts[i * 2 + 1]; } pluck(N / 2 | 0, 0, 12);
      drawn = Array.from(sm); if (!$('.hang')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'go hang'; b.style.textDecoration = 'underline'; b.textContent = 'Hang it on the front page'; $('.say').append(b); b.addEventListener('click', () => { const c = s.custom; store.set('hung', Array.from(c.p, v => Math.round(v * 10) / 10)); const top = scenes.find(x => x.el === hero); if (top) { top.custom = measure(c.p); fit(top); } go(one ? '#home' : '/', { x: W / 2, y: H / 2 }); toast('It’s up there now. Only on your screen, but still. Tap the sun’s old spot to take it down.', 5200); }); }
    };
    pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  }
  const form = $('.drop');
  if (form) {
    const cheer = () => { for (let i = LEAD; i < N; i += 40) pluck(i, 0, 18, false); note(.2); setTimeout(() => note(.5), 140); setTimeout(() => note(.8), 280); };
    const picture = () => new Promise(res => {                                   // the visitor's own line, as a small picture
      if (!drawn) { res(null); return; } const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 760; x.fillStyle = '#d8f25f'; x.fillRect(0, 0, 1200, 760);
      let y0 = 1e9, y1 = -1e9; for (let i = 1; i < drawn.length; i += 2) { y0 = Math.min(y0, drawn[i]); y1 = Math.max(y1, drawn[i]); } const k = Math.min(1.1, 680 / Math.max(1, y1 - y0)); x.translate(600, 380); x.scale(k, k); x.translate(-500, -(y0 + y1) / 2);
      x.beginPath(); for (let i = 0; i < drawn.length; i += 2) x.lineTo(drawn[i], drawn[i + 1]); x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#17210a'; x.stroke(); c.toBlob(res, 'image/png');
    });
    form.addEventListener('submit', e => {
      e.preventDefault(); const bad = $$('input[required]', form).find(i => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value.trim())));
      if (bad) { bad.focus(); toast(bad.type === 'email' ? 'I need a real address, or I’ll be writing to the void.' : 'Who’s this? A first name will do.'); return; }
      const name = form.elements.name.value.trim().split(' ')[0].replace(/[^\p{L}\p{N}’'-]+$/u, '') || 'friend';
      if (one) { toast(`Lovely to meet you, ${name}. This is the private copy, so nothing was sent.`, 5200); cheer(); return; }
      const btn = $('.pill', form), was = btn.textContent, old = $('.oops', form); if (old) old.remove(); form.classList.add('busy'); btn.textContent = 'Sending';
      picture().then(pic => { const fd = new FormData(form); fd.delete('drawing'); if (pic) fd.append('drawing', pic, 'their-line.png'); return fetch('/', { method: 'POST', body: fd }); }).then(x => {
        if (!x.ok) throw x; const d = document.createElement('div'); d.className = 'sent'; d.setAttribute('role', 'status'); d.tabIndex = -1;
        const h = document.createElement('h3'), p = document.createElement('p'); h.className = 't-big'; h.textContent = `Got your line, ${name}.`; p.className = 'lede'; p.textContent = 'It’s on its way up the mountain. I’ll write back within 48 hours.'; d.append(h, p); form.replaceWith(d); d.focus({ preventScroll: true }); measureAll(); d.scrollIntoView({ block: 'center' }); cheer();
      }).catch(() => {
        const p = document.createElement('p'); p.className = 'oops'; p.setAttribute('role', 'alert'); p.innerHTML = 'The line went dead before that got through. Nothing you wrote is lost, so try once more, or <a href="https://www.linkedin.com/in/brianwcislo/" target="_blank" rel="noopener" style="text-decoration:underline">find me on LinkedIn</a>.';
        form.append(p); measureAll();
      }).finally(() => { form.classList.remove('busy'); btn.textContent = was; });
    });
  }

  // The logo film plays itself when it fills the screen
  $$('[data-film]').forEach(box => {
    const bt = $('button', box); let fm = null, run = 0;
    const play = () => { if (!window.GI) return; if (!fm) fm = GI.film(box); const id = ++run; box.classList.remove('over'); if (calm) { fm.render(fm.D); box.classList.add('over'); return; } const t0 = performance.now(); let rung = false;
      (function go(t) { if (id !== run) return; const s = Math.max(0, (t - t0) / 1000); fm.render(Math.min(s, fm.D)); if (!rung && s > fm.D - 1.2) { rung = true; pick(98, .7); pick(196, .6); pick(392, .35); } if (s < fm.D) requestAnimationFrame(go); else box.classList.add('over'); })(t0); };
    bt.addEventListener('click', play);
    if (window.IntersectionObserver) { let seen = false; new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && x.intersectionRatio >= .45 && !seen) { seen = true; play(); } if (!x.isIntersecting) { run++; if (seen && fm && !box.classList.contains('over')) seen = false; } }), { threshold: [0, .45] }).observe(box); } else play();
  });
  $$('[data-cube]').forEach(box => { if (!window.GI) return; const c = GI.cube(box), l = $('label', box), i = $('input', box); box.append(l); let top = false; i.addEventListener('input', () => { const u = i.value / 100; c.set(u); alive(); if (u > .97 && !top) { top = true; pick(196, .7); pick(98, .5); } if (u < .9) top = false; }); });
  // Numbers: written stroke by stroke, and each digit plays its own note. Touch one and it rings.
  $$('.facts dt').forEach(dt => {
    const text = dt.textContent, sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; dt.textContent = ''; dt.append(sr);
    const digits = []; let line = null; const group = () => { line = document.createElement('span'); line.className = 'num-g'; line.setAttribute('aria-hidden', 'true'); dt.append(line); return line; }; group(); dt.play = () => digits.forEach((d, i) => setTimeout(() => d.write(), calm ? 0 : i * 170));
    text.split(/([$]?[\d][\d,.]*[+%]?)/).filter(t => t.trim()).forEach(t => {
      if (!/\d/.test(t)) { const word = v => { v = v.trim(); if (!v) return; const w = document.createElement('span'); w.className = 'num-w'; w.textContent = v; line.append(w); }, cut = t.search(/\bto\b/); if (cut < 0) { word(t); return; } word(t.slice(0, cut)); group(); word(t.slice(cut)); return; }
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'num'); svg.setAttribute('aria-hidden', 'true'); let x = 6; const mine = [];
      [...t].forEach(c => {
        const gl = GLYPHS[c]; if (!gl) return; const strokes = gl.slice(1).map(s => { const p = LineCore.sample(s, 44), el = document.createElementNS(NS, 'path'); svg.append(el); return { p, el, n: 44 }; }), at = x; x += gl[0] + 11;
        const draw = (k, a = 0, ph = 0) => strokes.forEach((s, m) => { const u = clamp(k * strokes.length - m), to = Math.max(2, Math.ceil(s.n * u)); if (u <= 0) { s.el.setAttribute('d', ''); return; } let d = ''; for (let i = 0; i < to; i++) d += (i ? 'L' : 'M') + (at + s.p[i * 2] + a * Math.sin(i * .5 + ph)).toFixed(1) + ' ' + (s.p[i * 2 + 1] + a * .5 * Math.cos(i * .42 + ph * 1.1)).toFixed(1); s.el.setAttribute('d', d); });
        const n = /\d/.test(c) ? +c : 11; let run = 0, done = false;
        const go2 = (T, amp) => { const id = ++run, t0 = performance.now(); (function f2(now) { if (id !== run) return; const e = (now - t0) / 1000, k = T ? clamp(e / T) : 1, w = amp * Math.exp(-Math.max(0, e - T) * 3.6); draw(ease(k), w, e * 34); if (k < 1 || w > .12) requestAnimationFrame(f2); else draw(1); })(t0); };
        const d = { x: at, write() { if (done) return; done = true; if (calm) { draw(1); return; } go2(.55, 3.4); note((n + .5) / SCALE.length, .3); }, ring() { note((n + .5) / SCALE.length, .55); if (!calm) { done = true; go2(0, 5.5); } } };
        draw(calm || !window.IntersectionObserver ? 1 : 0); digits.push(d); mine.push(d);
      });
      svg.setAttribute('viewBox', `0 -6 ${x} 112`); svg.style.width = (x / 112 * .8).toFixed(3) + 'em'; line.append(svg);
      const at2 = e => { const r = svg.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * x; return mine.filter(m => m.x <= u).pop() || mine[0]; }; let over = null;
      svg.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const m = at2(e); if (m !== over) { over = m; m.ring(); } }); svg.addEventListener('pointerleave', () => { over = null; }); svg.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') at2(e).ring(); });
    });
  });

  // Words rise, pictures open, the important bit gets underlined
  if (!calm && window.IntersectionObserver) {
    const split = el => { let i = 0; [...el.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f3 = document.createDocumentFragment(); n.textContent.split(/([ \n\t]+)/).forEach(w => { if (!w) return; if (/^[ \n\t]+$/.test(w)) { f3.append(' '); return; } const o = document.createElement('span'), q = document.createElement('span'); o.className = 'wd'; q.textContent = w; q.style.setProperty('--i', i++); o.append(q); f3.append(o); }); n.replaceWith(f3); }); };
    $$('.tale .say h2, .block > .answer, .bigquote blockquote').forEach(split); $$('.glance tr').forEach((t, i) => t.style.setProperty('--i', i));
    const io = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; io.unobserve(x.target); x.target.classList.add('in'); $$('dt', x.target).forEach((d, i) => d.play && setTimeout(d.play, i * 420)); }), { rootMargin: '0px 0px -14% 0px', threshold: .08 });
    $$('.tale .say, .tale .shots, .block > .answer, .facts, .bigquote, .glance').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
  // The mockup leans toward you
  $$('[data-tilt]').forEach(m => { if (calm) return; const set = (x, y) => { m.style.setProperty('--rx', x.toFixed(3)); m.style.setProperty('--ry', y.toFixed(3)); };
    m.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = m.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
    if (!hoverable) addEventListener('scroll', () => { if (m.offsetParent === null) return; const r = m.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) { const u = clamp((r.top + r.height / 2 - H / 2) / H, -1, 1); set(u * 1.3, u * .8); } }, { passive: true });
  });
  $$('[data-robot]').forEach(b2 => b2.addEventListener('click', robot));
  }                                                                              // end of setup

  /* The sky on the first screen runs on mountain time: UTC-6, all year */
  const SKY = { dawn: ['#ffc9b8', '#2b0f1c', '#d5203f', '#ffe9b0'], day: ['#cfe8d5', '#0d2a20', '#e5391f', '#ffd84d'], dusk: ['#ff8f61', '#2a0a1c', '#5a0d46', '#ffd27a'], night: ['#10261f', '#eef3e6', '#ff8fa8', '#4b7563'] };
  const local = () => new Date(Date.now() - 6 * 36e5);
  const part = h => h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16.5 ? 'day' : h >= 16.5 && h < 18.5 ? 'dusk' : 'night';
  // Tap the clock and it walks through the numbers that mean something
  const STOPS = [
    [4, 1, '4:01 am. The best number on the clock. Long story, ask me.', ['#1a1440', '#f4ecff', '#ffd24a', '#6b50cf']],
    [6, 18, '6:18. The golden ratio, right on time for sunrise.'],
    [11, 11, '11:11. Make a wish, then make a website.'],
    [13, 8, '1:08. A hundred and eight beads on a mala, and one of them is lunch.', ['#ffe07a', '#241a02', '#c72b12', '#fff6d0']],
    [16, 32, '4:32. Golden hour, tuned to the good A.'],
    [20, 8, '8:08. Drop the bass.']]; let at = -1;
  const hourNow = () => { if (at >= 0) return STOPS[at][0] + STOPS[at][1] / 60 + .001; const d = local(); return d.getUTCHours() + d.getUTCMinutes() / 60; };
  const clockB = $('.clock');
  function sky() {
    const h = hourNow(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60), k = (at >= 0 && STOPS[at][3]) || SKY[part(h)];
    clockB.innerHTML = `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'} <span class="place">on the mountain</span>`;
    if (!hero) return; hero.style.setProperty('--bg', k[0]); hero.style.setProperty('--ink', k[1]); hero.style.setProperty('--line', k[2]); hero.style.setProperty('--pop', k[2]); sunFill = k[3];
    if (h < 5 && at < 0) $('.hint', hero).textContent = 'It’s the middle of the night up here, so I’m asleep. The line isn’t. Give it a pluck.';
    if (view) { measureAll(); headFor(); theme(true); }
  }
  clockB.addEventListener('click', () => {
    at = at + 1 >= STOPS.length ? -1 : at + 1; sky(); found('sun', null);
    if (at === 0) found('401', null);
    [0, 1, 2].forEach(i => setTimeout(() => note((Math.max(0, at) * 1.6 + i * 2 + .5) / SCALE.length, .4), i * 110));
    toast(at < 0 ? 'And back to right now.' : STOPS[at][2] + (hero && hero.offsetParent ? '' : ' The front page is that colour now.'));
  });
  setInterval(sky, 30000);
  let sunB = null, breath = null, loose = null;
  function placeExtras() {
    const s = scenes.find(x => x.el === hero);
    if (s) {
      const u = s.sunAt || { x: 742 * s.k, y: 168 * s.k, r: 74 * s.k }, r = u.r; s.sun = { x: s.ox + u.x, y: s.oy + u.y, r };
      if (!sunB) { sunB = document.createElement('button'); sunB.type = 'button'; sunB.className = 'sun'; sunB.setAttribute('aria-label', 'The sun'); breath = document.createElement('p'); breath.className = 'breath'; breath.setAttribute('role', 'status'); s.el.append(sunB, breath); sunB.addEventListener('click', breathe); }
      const R = Math.max(26, r * 1.1); sunB.style.cssText = `width:${R * 2}px;height:${R * 2}px;left:${s.sun.x - R}px;top:${s.sun.y - s.top - R}px`; breath.style.left = s.sun.x + 'px'; breath.style.top = s.sun.y - s.top + 'px';
    }
    const e = scenes.find(x => x.el.id === 'end');
    if (e) { if (!loose) { loose = document.createElement('button'); loose.type = 'button'; loose.className = 'loose'; loose.setAttribute('aria-label', 'The loose end. Pull it to go back to the start.'); e.el.append(loose); wire(loose); } loose.style.top = e.pts[N * 2 - 1] - e.top + 'px'; }
  }

  /* 8. Hidden things. Stop reading here if you'd rather find them. */
  const ALL = ['breathe', 'chord', 'ufo', '401', 'still', 'rewind', 'scribble', 'sun']; let got = new Set(store.get('eggs') || []);
  function dots() { const d = $('.dots'); if (!d) return; d.innerHTML = ALL.map((_, i) => `<i class="${i < got.size ? 'got' : ''}"></i>`).join(''); $('.count').textContent = got.size === ALL.length ? 'You found all of them. Tell me, and I’ll hide more.' : `Hidden things found so far: ${got.size} of ${ALL.length}`; }
  function found(k, line) { const fresh = !got.has(k); got.add(k); store.set('eggs', [...got]); dots(); if (line) toast(line + (fresh && got.size === ALL.length ? ' And that was the last one.' : '')); }

  let br = 0;
  function breathe() {
    const s = scenes.find(x => x.el === hero); if (s && s.custom) { store.set('hung', null); s.custom = null; fit(s); stir(); toast('Back to the mountain.'); return; }
    if (br) { br = 0; return; } br = performance.now(); found('breathe', null);
    const cyc = [['In', 4], ['Hold', 4], ['Out', 6]], id = br; breath.classList.add('on'); breath.style.color = '#1b1408';
    (function go(t) {
      const e = (t - id) / 1000; if (br !== id || e > 42) { br = 0; sunR = 1; breath.classList.remove('on'); if (e > 42) toast('Better. Carry on.'); return; }
      let q = e % 14, i = 0; while (q > cyc[i][1]) { q -= cyc[i][1]; i++; } const u = ease(clamp(q / cyc[i][1])); sunR = i === 0 ? mix(1, 1.55, u) : i === 1 ? 1.55 : mix(1.55, 1, u);
      if (breath.textContent !== cyc[i][0]) breath.textContent = cyc[i][0]; requestAnimationFrame(go);
    })(br);
  }

  function ufo() {
    const s = scenes[0], h = $('h1', s.el); found('ufo', null); scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
    if (!h.dataset.cut) { const t = h.textContent; h.dataset.cut = t; h.setAttribute('aria-label', t); h.innerHTML = t.split(' ').map(w => `<span style="white-space:nowrap" aria-hidden="true">${[...w].map(c => `<span class="abductee">${c}</span>`).join('')}</span>`).join(' '); }
    const L = $$('.abductee', h), pick = L.map((l, i) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]);
    setTimeout(() => { const cx = s.ox + 500 * s.k, cy = s.oy + 200 * s.k; pick.forEach((l, i) => { const r = l.getBoundingClientRect(); l.style.setProperty('--tx', cx - r.left + 'px'); l.style.setProperty('--ty', cy - r.top - scrollY + 'px'); l.style.setProperty('--r', (Math.random() * 500 - 250) + 'deg'); l.style.transitionDelay = i * .13 + 's'; l.classList.add('up'); }); [.2, .4, .3, .6].forEach((u, i) => setTimeout(() => note(u), i * 220)); }, 900);
    setTimeout(() => { pick.slice(1).forEach(l => { l.style.transitionDelay = '0s'; l.classList.remove('up'); }); toast('They brought the letters back. Well, most of them.'); }, 4600);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-egg]'); if (!b) return; if (b.dataset.egg === 'ufo') ufo(); else four(); });
  function four() { const s = B; const was = s && s.draw; found('401', '+401 points. Redeemable nowhere.'); if (s) { peek(s, 'egg401'); setTimeout(() => { if (s.draw === 'egg401') peek(s, was); }, 5200); } }
  let typed = ''; addEventListener('keydown', e => { alive(); if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.key.length > 1) return; typed = (typed + e.key.toLowerCase()).slice(-12); if (/4[o0]1$/.test(typed)) { typed = ''; four(); } if (typed.endsWith('birthday')) candle(); if (typed.endsWith('ufo') && $('[data-egg=ufo]', view)) ufo(); });
  function candle() { const s = scenes[0]; if (s) { s.custom = null; peek(s, 'candle'); toast('Make a wish. I’ll wait.'); scrollTo({ top: 0 }); } }

  let quiet = 0, still = null;
  function alive() { quiet = performance.now(); if (still) { const s = still; still = null; peek(s.s, s.was); tEl.classList.remove('on'); } }
  setInterval(() => {
    if (document.hidden || still || !B || calm || busy || /INPUT|TEXTAREA|SELECT|IFRAME/.test((document.activeElement || {}).tagName || '')) return;
    if (performance.now() - quiet > 45000 && P > .9 && !B.custom) { still = { s: B, was: B.draw }; B.draw = 'mantis'; fit(B); stir(); found('still', null); toast('You’ve gone very still. So has this one.', 9000); }
  }, 1500);

  function wire(b) {                                                             // the loose end
    let y0 = null;
    const run = () => { held = null; found('rewind', null); toast('Oh no. You’ve undone the whole thing.', 2600); if (calm) { scrollTo0(0); return; } const from = scrollY, t0 = performance.now(), T = 2600; root.style.scrollBehavior = 'auto'; (function go(t) { const e = clamp((t - t0) / T); scrollTo0(from * (1 - (e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2))); if (Math.random() < .3) note(1 - e, .25); if (e < 1) requestAnimationFrame(go); })(t0); };
    b.addEventListener('pointerdown', e => { if (calm) return; y0 = [e.pageX, e.pageY]; capture(b, e); held = { i: N - 40, x: e.pageX, y: e.pageY }; });
    b.addEventListener('pointermove', e => { if (y0) { held = { i: N - 40, x: e.pageX, y: e.pageY }; } });
    b.addEventListener('pointerup', () => { y0 = null; letGo(); }); b.addEventListener('click', run);
  }

  let kept = '';
  document.addEventListener('visibilitychange', () => { if (document.hidden) { kept = document.title; document.title = 'Hold the line.'; } else if (kept) document.title = kept; last = performance.now(); });

  // See it the way a crawler does: no styles, no line, only the words
  function robot() {
    const back = document.createElement('button'), hid = views().filter(v => v.hidden), sheets = $$('link[rel=stylesheet], style'), y = scrollY;
    sheets.forEach(s => { s.disabled = true; if (s.sheet) s.sheet.disabled = true; }); hid.forEach(v => { if (v.id !== 'workshop' && v.id !== 'all') v.hidden = false; }); under.hidden = over.hidden = true; cancelAnimationFrame(raf);
    const old = body.getAttribute('style'); root.classList.add('bare'); body.setAttribute('style', 'max-width:44em;margin:0 auto;padding:16px;background:#fff;color:#000;color-scheme:light;font:16px/1.5 ui-monospace,Menlo,monospace'); $$('img').forEach(i => { i.style.width = '160px'; i.style.height = 'auto'; }); $$('svg').forEach(s => { s.style.display = 'none'; });
    const note2 = document.createElement('p'); note2.textContent = 'This is what a search engine or an AI reads. Same words, no costume.'; const pre = document.createElement('pre'); pre.style.whiteSpace = 'pre-wrap'; pre.textContent = $$('script[type="application/ld+json"]').map(s => JSON.stringify(JSON.parse(s.textContent), null, 1)).join('\n');
    back.textContent = 'Put its clothes back on'; back.style.cssText = 'position:fixed;right:12px;bottom:12px;padding:14px 20px;font:inherit;background:#000;color:#fff;border:0;border-radius:99px;z-index:99'; $('main').prepend(note2); body.append(pre, back); scrollTo0(0); back.focus({ preventScroll: true });
    back.addEventListener('click', () => { root.classList.remove('bare'); [back, note2, pre].forEach(x => x.remove()); sheets.forEach(s => { s.disabled = false; if (s.sheet) s.sheet.disabled = false; }); hid.forEach(v => { v.hidden = true; }); under.hidden = over.hidden = false; if (old) body.setAttribute('style', old); else body.removeAttribute('style'); $$('img').forEach(i => i.removeAttribute('style')); $$('svg').forEach(s => { s.style.display = ''; }); requestAnimationFrame(() => { measureAll(); scrollTo0(y); theme(true); last = performance.now(); raf = requestAnimationFrame(step); }); });
  }
  function arrivedAt() { dots(); rowNow = null; peekRow(); }

  /* Begin */
  if (!calm) root.style.scrollBehavior = 'auto';
  if (one) { views().forEach(setup); sky(); where = location.hash; find(location.href).then(([v, el]) => { land(v, el, null, hist && history.state && ys[history.state.n] != null ? ys[history.state.n] : null); begin(); }); }
  else { const v = $('main > .view'); keep(v, document); pages[tidy(location.pathname)] = Promise.resolve(v); setup(v); sky(); where = location.pathname + location.hash; const id = decodeURIComponent(location.hash.slice(1)); land(v, id ? document.getElementById(id) : null, null, ys[stop] != null && stop + 1 && performance.getEntriesByType && (performance.getEntriesByType('navigation')[0] || {}).type !== 'navigate' ? ys[stop] : null); begin(); }
  function begin() {
  locate(); if (B) for (let i = 0; i < N; i++) { cur[i * 2] = i / N * (W + 60) - 30; cur[i * 2 + 1] = B.pts[LEAD * 2 + 1]; }
  const d = local(); if (d.getUTCMonth() === 11 && d.getUTCDate() === 11 && scenes[0] && scenes[0].el === hero) { peek(scenes[0], 'candle'); toast('It’s my birthday. You’re the first line of the day.'); }
  dots(); alive(); last = performance.now(); raf = requestAnimationFrame(step);
  }
  addEventListener('pagehide', mark); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (root.clientWidth !== W || Math.abs(innerHeight - H) > 120) { measureAll(); theme(true); } else { H = innerHeight; if (dock.clientWidth !== dw) knot(); } }, 120); });
  addEventListener('load', () => measureAll()); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureAll(); theme(true); });
  if (window.ResizeObserver) { let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(pageH() - docH) > 2) measureAll(); }, 80); }).observe($('main')); }
  console.log('%cHello, you. ', 'font:28px Didot,serif', 'One line, no libraries. If you read source for fun we should probably talk.');
  window.__line = { cur, scenes: () => scenes, state: () => ({ A: A && A.draw, B: B && B.draw, P, shown, energy }), pluck };
})();
