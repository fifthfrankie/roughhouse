// Scratch: a foil card you scratch off to uncover the words underneath. Fires "scratch".
import { rig, css } from './play.js';

export default function scratch(el, { brush = 46, again = 4 } = {}) {
  css('scratch-css', `.scratch { position: relative; overflow: hidden; display: grid; place-content: center; text-align: center; touch-action: none; cursor: crosshair; user-select: none; -webkit-user-select: none; }
.scratch > canvas { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity .45s; }
.scratch > canvas.gone { opacity: 0; pointer-events: none; }`);
  const r = rig(el), cs = getComputedStyle(el);
  el.classList.add('scratch'); el.tabIndex = 0;
  const cv = document.createElement('canvas'); cv.ariaHidden = 'true'; el.append(cv);
  const g = cv.getContext('2d');
  let W = 1, H = 1, B = brush, cols = 18, rows = 12, cells = new Set(), revealed = false, down = false, last = null, auto = null, next = 0, pass = 0;

  const foil = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#dedad0'); grad.addColorStop(.5, '#c2bdb1'); grad.addColorStop(1, '#a29d92');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = Math.max(2, W * .014);
    const step = Math.max(16, W * .05);
    for (let x = -H; x < W + step; x += step) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke(); }
    g.fillStyle = 'rgba(46,38,28,.58)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${Math.max(13, Math.min(W, H) * .08)}px ${cs.fontFamily}`;
    g.fillText('Scratch me', W / 2, H / 2);
  };
  const wipe = (a, b) => {
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = B;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.globalCompositeOperation = 'source-over';
  };
  // Count how much of a coarse grid the brush has touched, so we never need to read pixels back.
  const mark = (a, b) => {
    const R = Math.max(B * .58, Math.hypot(W / cols, H / rows) * .55), dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const id = i * 100 + j; if (cells.has(id)) continue;
      const x = (i + .5) * W / cols, y = (j + .5) * H / rows;
      const t = len ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len)) : 0;
      if (Math.hypot(a.x + dx * t - x, a.y + dy * t - y) < R) cells.add(id);
    }
  };
  const reveal = () => {
    if (revealed) return;
    revealed = true; auto = null; cv.classList.add('gone');
    next = performance.now() / 1000 + again;
    el.dispatchEvent(new CustomEvent('scratch', { bubbles: true }));
  };
  const stroke = (a, b) => { wipe(a, b); mark(a, b); if (cells.size / (cols * rows) >= .45) reveal(); };

  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight;
    B = brush * Math.max(.85, Math.min(W, H) / 320);
    const cell = Math.max(10, B * 1.05); cols = Math.max(8, Math.round(W / cell)); rows = Math.max(5, Math.round(H / cell));
    cells = new Set(); revealed = false; cv.classList.remove('gone'); auto = null;
    foil();
  });
  r.on('pointerdown', e => {
    if (revealed) return;
    down = true; auto = null; last = r.at(e); stroke(last, last);
    el.setPointerCapture?.(e.pointerId);
  });
  r.on('pointermove', e => { if (!down || revealed) return; const p = r.at(e); stroke(last, p); last = p; });
  const end = () => { down = false; last = null; };
  r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });

  r.loop((t, dt) => {
    if (revealed) {
      if (!down && t > next) { cells = new Set(); revealed = false; cv.classList.remove('gone'); foil(); }
      return;
    }
    if (r.idle(2.2)) { // show off: sweep the brush across the foil, a fresh band each time
      if (!auto) { const y0 = H * [.28, .5, .72][pass++ % 3]; auto = { t: 0, x: W * .12, y: y0, y0 }; }
      auto.t += dt;
      const k = Math.min(1, auto.t / 1.8);
      const p = { x: W * (.12 + .76 * k), y: auto.y0 + H * .07 * Math.sin(k * Math.PI * 4) };
      stroke(auto, p); if (auto) Object.assign(auto, p);
      if (k >= 1) auto = null;
    } else auto = null;
  });
  return r.stop;
}
