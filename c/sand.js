// Sand: the words are built from grains. Dig through them, watch them pour into a heap, then rebuild.
import { rig, css, calm, print, paint, linesOf } from './play.js';

export default function sand(el, { grain = 4, brush = 5, rebuild = 3.5 } = {}) {
  css('sand-css', `.sand { position: relative; touch-action: pan-y; cursor: crosshair; } .sand canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }`);
  const r = rig(el), lines = linesOf(el), cs = getComputedStyle(el);
  el.classList.add('sand');
  el.innerHTML = '<canvas role="img"></canvas>';
  const cv = el.firstChild, g = cv.getContext('2d', { willReadFrequently: true });
  cv.setAttribute('aria-label', lines.join(' '));
  let C = 1, R = 1, grid, grains = [], img, last = null, dug = 0, back = 0, show = null, tones;
  const rgb = color => { g.fillStyle = color; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
  function build() {
    C = cv.width = Math.max(20, Math.floor(el.clientWidth / grain)); R = cv.height = Math.max(20, Math.floor(el.clientHeight / grain));
    const base = rgb(cs.color), warm = rgb(paint(el, '--accent', cs.color));
    tones = Array.from({ length: 8 }, (_, i) => base.map((v, k) => k === 3 ? 255 : v + (warm[k] - v) * (i / 7) * .85));
    g.clearRect(0, 0, C, R); print(g, lines, C, R, cs, '#000');
    const px = g.getImageData(0, 0, C, R).data;
    grid = new Int32Array(C * R).fill(-1); grains = []; img = g.createImageData(C, R); back = 0; dug = 0;
    for (let i = 0; i < C * R; i++) if (px[i * 4 + 3] > 120) { grid[i] = grains.length; grains.push({ i, home: i, loose: false, tone: Math.floor(Math.random() * 8), wait: 0 }); }
  }
  r.resize(build); document.fonts.ready.then(() => grid && build());
  const dig = (x, y, dx = 0) => {
    if (back) return;
    for (let q = -brush; q <= brush; q++) for (let c = -brush; c <= brush; c++) {
      const X = Math.round(x + c), Y = Math.round(y + q);
      if (c * c + q * q > brush * brush || X < 0 || X >= C || Y < 0 || Y >= R) continue;
      const k = grid[Y * C + X];
      if (k >= 0) { grains[k].loose = true; grains[k].push = Math.sign(dx) * (Math.random() < .6); dug = performance.now() / 1000; }
    }
  };
  const cell = e => { const p = r.at(e); return { x: p.x / grain, y: p.y / grain }; };
  r.on('pointermove', e => {
    const p = cell(e);
    if (last) { const n = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 3); for (let i = 1; i <= n; i++) dig(last.x + (p.x - last.x) * i / n, last.y + (p.y - last.y) * i / n, p.x - last.x); }
    last = p;
  });
  r.on('pointerdown', e => { last = cell(e); dig(last.x, last.y); }); r.on('pointerleave', () => { last = null; });
  let debt = 0;
  function fall() {
    for (let i = C * R - 1; i >= 0; i--) {
      const k = grid[i]; if (k < 0) continue;
      const q = grains[k]; if (!q.loose) continue;
      const x = i % C, below = i + C;
      let to = -1;
      if (q.push && x + q.push >= 0 && x + q.push < C && grid[i + q.push] < 0) { to = i + q.push; q.push = 0; }
      if (below < C * R) {
        const s = Math.random() < .5 ? -1 : 1;
        if (grid[below] < 0) to = below;
        else for (const d of [s, -s]) if (x + d >= 0 && x + d < C && grid[below + d] < 0) { to = below + d; break; }
      }
      if (to >= 0) { grid[to] = k; grid[i] = -1; q.i = to; }
    }
  }
  r.loop((t, dt) => {
    if (r.idle(2) && !back && !show && !dug) show = { t, y: R * (.3 + Math.random() * .3), d: Math.random() < .5 ? 1 : -1 };
    if (show) { const k = (t - show.t) / 1.6; dig(show.d > 0 ? k * C : C - k * C, show.y + Math.sin(k * 9) * R * .12, show.d); if (k > 1 || !r.idle(1)) show = null; }
    if (!back) { debt = Math.min(debt + dt, .05); while (debt > 1 / 90) { fall(); debt -= 1 / 90; } }
    if (dug && !back && !show && t - dug > rebuild) { // every grain flies home
      back = t; grains.forEach(q => { q.x0 = q.i % C; q.y0 = Math.floor(q.i / C); q.wait = (q.home % C) / C * .5 + Math.random() * .25; });
    }
    img.data.fill(0);
    const put = (x, y, tone) => { const o = (y * C + x) * 4; if (y >= 0 && y < R && x >= 0 && x < C) img.data.set(tones[tone], o); };
    if (back) {
      const span = calm() ? .01 : .7;
      grains.forEach(q => {
        const k = Math.max(0, Math.min(1, (t - back - q.wait) / span)), s = k * k * (3 - 2 * k), hx = q.home % C, hy = Math.floor(q.home / C);
        put(Math.round(q.x0 + (hx - q.x0) * s + Math.sin(s * Math.PI) * (q.tone - 4) * 2), Math.round(q.y0 + (hy - q.y0) * s - Math.sin(s * Math.PI) * 6), q.tone);
      });
      if (t - back > span + .8) { grid.fill(-1); grains.forEach((q, k) => { q.i = q.home; q.loose = false; grid[q.home] = k; }); back = dug = 0; }
    } else grains.forEach(q => put(q.i % C, Math.floor(q.i / C), q.tone));
    g.putImageData(img, 0, 0);
  });
  return r.stop;
}
