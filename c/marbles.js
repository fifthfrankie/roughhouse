// Marbles: a list of tags becomes a heap of marbles. Throw them, stir them, pile them up.
import { rig, css, calm } from './play.js';

export default function marbles(el, { bounce = .45, gravity = 1, size = 1 } = {}) {
  css('marbles-css', `.marbles { position: relative; overflow: hidden; margin: 0; padding: 0; list-style: none; user-select: none; -webkit-user-select: none; }
.marbles > li { position: absolute; left: 0; top: 0; display: grid; place-items: center; border-radius: 50%; background: currentColor; line-height: 1; cursor: grab; touch-action: none; will-change: transform; }
.marbles > li:active { cursor: grabbing; } .marbles > li:nth-child(3n+1) { background: var(--accent, currentColor); }
.marbles > li > span { color: var(--bg, #fff); white-space: nowrap; }`);
  const r = rig(el), bs = [...el.children].map((node, i) => {
    const text = node.textContent.trim(); node.innerHTML = '<span></span>'; node.firstChild.textContent = text;
    return { node, text, x: 0, y: -99, vx: 0, vy: 0, a: 0, i };
  });
  el.classList.add('marbles');
  let W = 1, H = 1, held = null, hand = null, nextShow = 0, ready = false, settled = false;
  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight;
    const unit = Math.sqrt(W * H * .5 * size / bs.reduce((s, b) => s + (2.2 + b.text.length * .62) ** 2, 0) / Math.PI * 1.1);
    bs.forEach(b => {
      b.r = Math.min(unit * (2.2 + b.text.length * .62), H * .4);
      b.node.style.width = b.node.style.height = b.r * 2 + 'px'; b.node.style.fontSize = Math.min(b.r * 2.7 / Math.max(b.text.length, 3), b.r) + 'px';
      if (!ready) { b.x = b.r + ((b.i * .37) % 1) * Math.max(W - 2 * b.r, 1); b.y = calm() ? H - b.r : -b.r - b.i * H * .22; b.vx = (b.i % 3 - 1) * 60; }
    });
    ready = true;
  });
  bs.forEach(b => r.on('pointerdown', e => { held = b; hand = r.at(e); b.node.setPointerCapture(e.pointerId); }, b.node));
  r.on('pointermove', e => {
    const p = r.at(e);
    if (!held && hand) bs.forEach(b => { if (Math.hypot(b.x - p.x, b.y - p.y) < b.r) { b.vx += (p.x - hand.x) * 7; b.vy += (p.y - hand.y) * 7; } });
    hand = p;
  });
  const end = () => { held = null; }; r.on('pointerup', end); r.on('pointercancel', end); r.on('pointerleave', () => { if (!held) hand = null; });
  r.loop((t, dt) => {
    if (r.idle(3) && t > nextShow) { if (nextShow) { const x = Math.random() * W; bs.forEach(b => { const k = Math.exp(-(((b.x - x) / (W * .3)) ** 2)); b.vy -= H * 3.1 * k * (.7 + Math.random() * .5); b.vx += (b.x - x) * 2 * k; }); } nextShow = t + 3.6; }
    const jump = calm() && !settled, steps = jump ? 1500 : 6, h = jump ? 1 / 360 : dt / steps; // less motion: start with the heap at rest
    settled = true;
    for (let s = 0; s < steps; s++) {
      for (const b of bs) {
        if (b === held) { b.vx = (hand.x - b.x) * 16; b.vy = (hand.y - b.y) * 16; } else b.vy += 2200 * gravity * h;
        b.vx *= 1 - .25 * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.vx / b.r * h;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * bounce; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * bounce; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy = b.vy > 60 ? -b.vy * bounce : 0; b.vx *= 1 - 1.2 * h; }
      }
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.r + b.r - d;
        if (over <= 0) continue;
        const nx = dx / d, ny = dy / d, ma = a.r ** 2, mb = b.r ** 2, m = ma + mb;
        a.x -= nx * over * mb / m; a.y -= ny * over * mb / m; b.x += nx * over * ma / m; b.y += ny * over * ma / m;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (v < 0) { const k = -(1 + (v < -80 ? bounce : 0)) * v / m; a.vx -= nx * k * mb; a.vy -= ny * k * mb; b.vx += nx * k * ma; b.vy += ny * k * ma; }
      }
    }
    bs.forEach(b => { b.node.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}rad)`; });
  });
  return r.stop;
}
