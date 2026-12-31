/* line-core.js: turns a drawing written as plain text into one even string of points.
   Shared by the browser and the build script, so a new drawing is only ever a line of text.

   A drawing lives in a 1000 x 600 box and always runs left to right:
     120,300        a point the line glides through
     120,300!       a sharp corner
     @500,220,100,180,450        an arc: centre x, y, radius, start angle, end angle (degrees)
     @500,220,100,60,180,450     the same with separate x and y radii                        */
(function (root) {
  'use strict';
  function parse(text) {
    const pts = [];
    text.trim().split(/\s+/).forEach(tok => {
      if (tok[0] === '@') {
        const a = tok.slice(1).split(',').map(Number);
        const [cx, cy, rx] = a, ry = a.length > 5 ? a[3] : rx;
        const a0 = a[a.length - 2], a1 = a[a.length - 1];
        const n = Math.max(3, Math.round(Math.abs(a1 - a0) / 18));
        for (let i = 0; i <= n; i++) {
          const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
          pts.push({ x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t), c: false });
        }
      } else {
        const c = tok.endsWith('!'), p = tok.replace('!', '').split(',').map(Number);
        pts.push({ x: p[0], y: p[1], c });
      }
    });
    return pts;
  }
  // Centripetal Catmull-Rom between corners: no overshoot, no kinks.
  function smooth(pts) {
    const out = [], n = pts.length;
    const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    for (let i = 0; i < n - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1];
      const p0 = i === 0 || p1.c ? { x: 2 * p1.x - p2.x, y: 2 * p1.y - p2.y } : pts[i - 1];
      const p3 = i === n - 2 || p2.c ? { x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y } : pts[i + 2];
      const d = (a, b) => Math.max(1e-3, Math.pow(Math.hypot(b.x - a.x, b.y - a.y), .5));
      const t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
      const steps = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 5));
      for (let s = 0; s < steps; s++) {
        const t = t1 + (t2 - t1) * s / steps;
        const A1 = lerp(p0, p1, t / t1), A2 = lerp(p1, p2, (t - t1) / (t2 - t1)), A3 = lerp(p2, p3, (t - t2) / (t3 - t2));
        const B1 = lerp(A1, A2, t / t2), B2 = lerp(A2, A3, (t - t1) / (t3 - t1));
        out.push(lerp(B1, B2, (t - t1) / (t2 - t1)));
      }
    }
    out.push(pts[n - 1]);
    return out;
  }
  // N evenly spaced points, as a flat array [x0, y0, x1, y1, ...]
  function sample(text, N) {
    const p = smooth(parse(text)), L = [0];
    for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
    const total = L[L.length - 1], out = new Float32Array(N * 2);
    for (let i = 0, j = 0; i < N; i++) {
      const want = total * i / (N - 1);
      while (j < L.length - 2 && L[j + 1] < want) j++;
      const t = (want - L[j]) / Math.max(1e-6, L[j + 1] - L[j]);
      out[i * 2] = p[j].x + (p[j + 1].x - p[j].x) * t;
      out[i * 2 + 1] = p[j].y + (p[j + 1].y - p[j].y) * t;
    }
    return out;
  }
  root.LineCore = { parse, smooth, sample };
})(typeof window !== 'undefined' ? window : globalThis);
