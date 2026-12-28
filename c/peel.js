// Peel: the first child is a sticker on top of the second. Drag any corner to fold it back or pull it off.
import { rig, css, half, area, clip, calm } from './play.js';

export default function peel(el, { back = '#ffffff', restick = 2 } = {}) {
  css('peel-css', `.peel { position: relative; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; }
.peel:active { cursor: grabbing; }
.peel > .top { position: absolute; inset: 0; }
.peel > .flap { position: absolute; inset: 0; pointer-events: none; filter: drop-shadow(0 8px 10px rgb(0 0 0 / .35)); }
.peel > .flap > i { position: absolute; inset: 0; transform-origin: 0 0; }`);
  const r = rig(el);
  el.classList.add('peel');
  el.tabIndex = 0;
  const top = el.children[0], under = el.children[1];
  top.classList.add('top'); under.style.height = '100%';
  el.append(top); // sticker above what it hides
  const flap = document.createElement('div');
  flap.className = 'flap'; flap.ariaHidden = 'true'; flap.innerHTML = '<i></i>';
  el.append(flap);
  const paper = flap.firstChild;
  let w = 1, h = 1, corner = { x: 1, y: 1 }, p = { x: 0, y: 0, vx: 0, vy: 0 }, goal = null, held = false, gone = 0;
  // p is how far the corner has been pulled from its place.

  const start = e => {
    if (gone) return;
    const q = r.at(e);
    const c = { x: q.x > w / 2 ? 1 : 0, y: q.y > h / 2 ? 1 : 0 };
    if (c.x !== corner.x || c.y !== corner.y) { corner = c; p = { x: 0, y: 0, vx: 0, vy: 0 }; }
    held = true; el.setPointerCapture(e.pointerId); drag(e);
  };
  const drag = e => { if (held) { const q = r.at(e); goal = { x: q.x - corner.x * w, y: q.y - corner.y * h }; } };
  const off = () => { gone = performance.now(); const l = Math.hypot(p.x, p.y) || 1, far = 3 * (w + h); goal = { x: p.x / l * far, y: p.y / l * far }; };
  const end = () => { if (!held) return; held = false; goal = null; if (left < .5) off(); };
  r.on('pointerdown', start); r.on('pointermove', drag); r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !gone) { e.preventDefault(); p.x = corner.x ? -9 : 9; p.y = corner.y ? -9 : 9; off(); } });
  r.resize(() => { w = el.clientWidth; h = el.clientHeight; });

  let left = 1; // share of the sticker still stuck down
  r.loop((t, dt) => {
    if (gone && performance.now() - gone > restick * 1000) { gone = 0; goal = null; }
    let aim = goal ?? { x: 0, y: 0 };
    if (!held && !gone && r.idle(1.5)) {
      const k = .5 - .5 * Math.cos(t * 1.7);
      aim = { x: (corner.x ? -1 : 1) * w * .42 * k, y: (corner.y ? -1 : 1) * h * (.5 + .12 * Math.sin(t)) * k };
    }
    if (calm()) Object.assign(p, aim, { vx: 0, vy: 0 });
    else for (const [k, v] of [['x', 'vx'], ['y', 'vy']]) {
      p[v] += ((aim[k] - p[k]) * (gone ? 30 : 260) - p[v] * (gone ? 9 : 24)) * dt; p[k] += p[v] * dt;
    }
    const box = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
    const len = Math.hypot(p.x, p.y), c = { x: corner.x * w, y: corner.y * h };
    if (len < 1) { top.style.clipPath = ''; flap.style.display = 'none'; left = 1; return; }
    // The fold is the line halfway between the corner and where it has been pulled to.
    const n = { x: p.x / len, y: p.y / len }, m = { x: c.x + p.x / 2, y: c.y + p.y / 2 };
    const stuck = half(box, m, n), loose = half(box, m, { x: -n.x, y: -n.y });
    left = stuck.length > 2 ? area(stuck) / (w * h) : 0;
    top.style.clipPath = clip(stuck);
    flap.style.display = loose.length > 2 ? '' : 'none';
    paper.style.clipPath = clip(loose);
    const d = 2 * (m.x * n.x + m.y * n.y);
    paper.style.transform = `matrix(${1 - 2 * n.x * n.x},${-2 * n.x * n.y},${-2 * n.x * n.y},${1 - 2 * n.y * n.y},${d * n.x},${d * n.y})`;
    const angle = Math.atan2(-n.x, n.y), run = Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle));
    const fold = run / 2 - ((m.x - w / 2) * n.x + (m.y - h / 2) * n.y);
    const curl = Math.min(len / 2, 70);
    paper.style.background = `linear-gradient(${angle}rad, rgb(0 0 0/.42) ${fold}px, rgb(0 0 0/.02) ${fold + curl * .45}px, rgb(0 0 0/.16) ${fold + curl}px, rgb(0 0 0/.05) ${fold + curl * 2.4}px), ${back}`;
  });
  return r.stop;
}
