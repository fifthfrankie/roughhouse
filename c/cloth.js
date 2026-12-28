// Cloth: the text becomes a printed banner. Brush it, drag it, or yank it off its pins and it hangs itself back up.
import { rig, css, calm, print, paint, linesOf } from './play.js';

export default function cloth(el, { wind = 1, gravity = 1, cols = 25, rows = 15 } = {}) {
  css('cloth-css', `.cloth { position: relative; touch-action: none; cursor: grab; } .cloth:active { cursor: grabbing; } .cloth canvas { position: absolute; inset: 0; width: 100%; height: 100%; }`);
  const r = rig(el), lines = linesOf(el), cs = getComputedStyle(el);
  el.classList.add('cloth');
  el.innerHTML = '<canvas role="img"></canvas>';
  const cv = el.firstChild, g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio, 2);
  cv.setAttribute('aria-label', lines.join(' '));
  const sheet = document.createElement('canvas'), art = document.createElement('canvas'), shade = document.createElement('canvas');
  shade.width = cols; shade.height = rows;
  const sg = shade.getContext('2d'), sheetG = sheet.getContext('2d'), tone = sg.createImageData(cols, rows);
  let W, H, step, pts = [], hand = null, held = null, loose = 0;
  const at = (c, q) => pts[q * cols + c];

  function printText() {
    const p = art.getContext('2d');
    p.fillStyle = paint(el, '--accent', '#2340ff'); p.fillRect(0, 0, art.width, art.height);
    print(p, lines, art.width, art.height, cs);
  }
  function hang() {
    W = el.clientWidth; H = el.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    step = Math.min(W * .8 / (cols - 1), H * .64 / (rows - 1));
    const x0 = (W - step * (cols - 1)) / 2, y0 = H * .1;
    pts = Array.from({ length: cols * rows }, (_, i) => {
      const c = i % cols, q = Math.floor(i / cols), x = W / 2 + (x0 + c * step - W / 2) * .95, y = y0 + q * step;
      const pin = q === 0 && (c % 6 === 0 || c === cols - 1);
      return { x, y, z: 0, px: x, py: y, pz: 0, pin, on: pin, hx: x, hy: y };
    });
    art.width = sheet.width = Math.round(step * (cols - 1) * dpr); art.height = sheet.height = Math.round(step * (rows - 1) * dpr);
    printText();
    if (calm()) for (let i = 0; i < 400; i++) move(0); // less motion: start at rest
  }
  r.resize(hang); document.fonts.ready.then(() => art.width && printText());

  r.on('pointerdown', e => {
    hand = r.at(e); el.setPointerCapture(e.pointerId);
    held = pts.reduce((a, b) => Math.hypot(b.x - hand.x, b.y - hand.y) < Math.hypot(a.x - hand.x, a.y - hand.y) ? b : a);
    if (Math.hypot(held.x - hand.x, held.y - hand.y) > step * 3) held = null;
  });
  r.on('pointermove', e => {
    const p = r.at(e);
    if (hand && !held) for (const q of pts) { // brushing past pushes it
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < 90) { const k = (1 - d / 90) * .22; q.px -= (p.x - hand.x) * k; q.py -= (p.y - hand.y) * k * .5; q.pz += 9 * k; }
    }
    hand = p;
  });
  const drop = () => { held = null; };
  r.on('pointerup', drop); r.on('pointercancel', drop); r.on('pointerleave', () => { if (!held) hand = null; });

  function move(t) {
    const h = 1 / 60;
    for (const p of pts) {
      if (p.on) { p.x += (p.hx - p.x) * .12; p.y += (p.hy - p.y) * .12; p.z *= .88; p.px = p.x; p.py = p.y; p.pz = p.z; continue; }
      const gust = calm() ? 0 : wind * (Math.sin(t * 1.7 + p.x * .012) + Math.sin(t * 2.9 + p.y * .02 + p.x * .02) * .7 + .4);
      const nx = p.x + (p.x - p.px) * .985 + gust * 45 * h * h, ny = p.y + (p.y - p.py) * .985 + 950 * gravity * h * h, nz = p.z + (p.z - p.pz) * .985 + gust * 330 * h * h;
      p.px = p.x; p.py = p.y; p.pz = p.z; p.x = nx; p.y = ny; p.z = nz;
    }
    const tie = (a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1, k = (d - step) / d;
      const fa = a.on || a === held, fb = b.on || b === held;
      if (fa && fb) return d;
      const ka = fa ? 0 : fb ? 1 : .5, kb = fb ? 0 : fa ? 1 : .5;
      a.x += dx * k * ka; a.y += dy * k * ka; a.z += dz * k * ka;
      b.x -= dx * k * kb; b.y -= dy * k * kb; b.z -= dz * k * kb;
      return d;
    };
    for (let n = 0; n < 10; n++) {
      if (held) { held.x = hand.x; held.y = hand.y; held.z = 40; }
      for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) {
        const p = at(c, q);
        if (c + 1 < cols) tie(p, at(c + 1, q));
        // A pin pops when the cloth just below it is stretched too far.
        if (q + 1 < rows && tie(p, at(c, q + 1)) > step * 1.75 && p.on && held && n === 9) { p.on = false; loose = t; }
      }
    }
    if (loose && !held && t - loose > 1.3) { pts.forEach(p => { p.on = p.pin; }); loose = 0; }
    if (held) loose &&= t;
  }
  function draw() {
    for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) { // light from the slope of the cloth
      const a = at(Math.max(c - 1, 0), q), b = at(Math.min(c + 1, cols - 1), q), u = at(c, Math.max(q - 1, 0)), d = at(c, Math.min(q + 1, rows - 1));
      const l = Math.max(-1, Math.min(1, ((b.z - a.z) * .8 + (d.z - u.z) * .35) / (step * 1.7))), i = (q * cols + c) * 4;
      tone.data[i] = tone.data[i + 1] = tone.data[i + 2] = l > 0 ? 255 : 0; tone.data[i + 3] = Math.abs(l) * (l > 0 ? 90 : 150);
    }
    sg.putImageData(tone, 0, 0);
    sheetG.drawImage(art, 0, 0); sheetG.drawImage(shade, 0, 0, sheet.width, sheet.height);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const s = step * dpr, view = p => { const k = 1 + p.z / 1400; return [(W / 2 + (p.x - W / 2) * k) * dpr, (H / 2 + (p.y - H / 2) * k) * dpr]; };
    const tri = (A, B, C, u, v, du, dv) => { // A is the right-angle corner; B is along x, C along y
      const mx = (A[0] + B[0] + C[0]) / 3, my = (A[1] + B[1] + C[1]) / 3;
      g.save(); g.beginPath();
      for (const [x, y] of [A, B, C]) { const l = Math.hypot(x - mx, y - my) || 1; g.lineTo(x + (x - mx) / l * 1.3, y + (y - my) / l * 1.3); }
      g.clip();
      const a = (B[0] - A[0]) / du, b = (B[1] - A[1]) / du, c = (C[0] - A[0]) / dv, d = (C[1] - A[1]) / dv;
      g.setTransform(a, b, c, d, A[0] - a * u - c * v, A[1] - b * u - d * v);
      const x = Math.max(0, Math.min(u, u + du) - 2), y = Math.max(0, Math.min(v, v + dv) - 2), z = s + 4;
      g.drawImage(sheet, x, y, Math.min(z, sheet.width - x), Math.min(z, sheet.height - y), x, y, Math.min(z, sheet.width - x), Math.min(z, sheet.height - y));
      g.restore();
    };
    for (let q = 0; q < rows - 1; q++) for (let c = 0; c < cols - 1; c++) {
      const a = view(at(c, q)), b = view(at(c + 1, q)), d = view(at(c, q + 1)), e = view(at(c + 1, q + 1));
      tri(a, b, d, c * s, q * s, s, s); tri(e, d, b, (c + 1) * s, (q + 1) * s, -s, -s);
    }
    g.fillStyle = cs.color;
    for (const p of pts) if (p.pin) { g.beginPath(); g.arc(p.hx * dpr, p.hy * dpr, 5 * dpr, 0, 7); g.fill(); }
  }
  let debt = 0;
  r.loop((t, dt) => { debt = Math.min(debt + dt, .05); while (debt >= 1 / 60) { move(t); debt -= 1 / 60; } draw(); });
  return r.stop;
}
