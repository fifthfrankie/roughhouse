// Slice: swipe through any element and it falls into pieces, then knits back together.
import { rig, css, half, area, clip, calm } from './play.js';

export default function slice(el, { gap = 16, heal = 1.4 } = {}) {
  css('slice-css', `.slice { position: relative; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: crosshair; }
.slice > .src { opacity: 0; }
.slice > .bit { position: absolute; inset: 0; pointer-events: none; will-change: transform; }
.slice > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }`);
  const r = rig(el), html = el.innerHTML;
  el.classList.add('slice');
  el.innerHTML = `<div class="src">${html}</div><svg aria-hidden="true"><line stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0"/></svg>`;
  const blade = el.querySelector('svg line');
  let bits = [], trail = [], from = null, lastCut = 0, nextShow = 0;

  const add = (poly, o = {}) => {
    const node = document.createElement('div');
    node.className = 'bit'; node.ariaHidden = 'true'; node.inert = true; node.innerHTML = html;
    node.style.clipPath = clip(poly);
    const c = { x: poly.reduce((s, p) => s + p.x, 0) / poly.length, y: poly.reduce((s, p) => s + p.y, 0) / poly.length };
    node.style.transformOrigin = `${c.x}px ${c.y}px`;
    el.insertBefore(node, el.lastChild);
    const b = { node, poly, c, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, tx: 0, ty: 0, ta: 0, ...o };
    bits.push(b);
    return b;
  };
  const whole = () => {
    bits.forEach(b => b.node.remove()); bits = [];
    const w = el.clientWidth, h = el.clientHeight, m = 60;
    add([{ x: -m, y: -m }, { x: w + m, y: -m }, { x: w + m, y: h + m }, { x: -m, y: h + m }]);
  };
  const turn = (p, a) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });

  function cut(p, q) {
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    if (len < 40 || bits.length > 40) return;
    lastCut = performance.now() / 1000;
    for (const b of [...bits]) {
      // Bring the blade into the piece's own space, because pieces may already be moving.
      const local = s => { const t = turn({ x: s.x - b.c.x - b.x, y: s.y - b.c.y - b.y }, -b.a); return { x: t.x + b.c.x, y: t.y + b.c.y }; };
      const s = local(p), e = local(q), dir = { x: (e.x - s.x) / len, y: (e.y - s.y) / len }, n = { x: -dir.y, y: dir.x };
      const parts = [[half(b.poly, s, n), 1], [half(b.poly, s, { x: -n.x, y: -n.y }), -1]];
      if (parts.some(([poly]) => poly.length < 3 || area(poly) < 60)) continue;
      b.node.remove(); bits.splice(bits.indexOf(b), 1);
      for (const [poly, side] of parts) {
        const k = add(poly, { a: b.a, vx: b.vx, vy: b.vy, tx: b.tx, ty: b.ty, ta: b.ta });
        const moved = turn({ x: k.c.x - b.c.x, y: k.c.y - b.c.y }, b.a);
        k.x = moved.x + b.c.x + b.x - k.c.x; k.y = moved.y + b.c.y + b.y - k.c.y;
        k.tx += side * (n.x * gap + dir.x * gap * .9); k.ty += side * (n.y * gap + dir.y * gap * .9);
        k.ta += side * (Math.random() * .05);
        k.vx += side * n.x * gap * 14; k.vy += side * n.y * gap * 14;
      }
    }
  }
  const show = (p, q) => {
    for (const [k, v] of Object.entries({ x1: p.x, y1: p.y, x2: q.x, y2: q.y })) blade.setAttribute(k, v);
    if (!calm()) blade.animate({ opacity: [1, 0] }, { duration: 260 });
  };
  const finish = () => { if (from && trail.length) { cut(from, trail.at(-1)); } from = null; trail = []; };

  r.on('pointermove', e => {
    const p = { ...r.at(e), t: e.timeStamp };
    trail = trail.filter(q => p.t - q.t < 90); trail.push(p);
    const a = trail[0], speed = Math.hypot(p.x - a.x, p.y - a.y) / Math.max(p.t - a.t, 8);
    if (!from && speed > .7) from = a;
    if (from) { show(from, p); if (speed < .25) finish(); }
  });
  for (const t of ['pointerleave', 'pointerup', 'pointercancel']) r.on(t, finish);

  r.resize(whole);
  r.loop((t, dt) => {
    if (r.idle(3) && t > nextShow) {
      nextShow = t + 2.6;
      const w = el.clientWidth, h = el.clientHeight, y = h * (.3 + Math.random() * .4), a = (Math.random() - .5) * 1.5;
      const x = w * (.3 + Math.random() * .4), l = w * .6;
      const p = { x: x - Math.cos(a) * l, y: y - Math.sin(a) * l }, q = { x: x + Math.cos(a) * l, y: y + Math.sin(a) * l };
      show(p, q); cut(p, q);
    }
    const healing = t - lastCut > heal;
    let home = true;
    for (const b of bits) {
      if (healing) b.tx = b.ty = b.ta = 0;
      for (const [k, v, g] of [['x', 'vx', 'tx'], ['y', 'vy', 'ty'], ['a', 'va', 'ta']]) {
        b[v] += ((b[g] - b[k]) * 170 - b[v] * 17) * dt;
        b[k] += b[v] * dt;
      }
      home &&= Math.abs(b.x) + Math.abs(b.y) < .4 && Math.abs(b.vx) + Math.abs(b.vy) < 4;
      b.node.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.a}rad)`;
    }
    if (healing && home && bits.length > 1) whole();
  });
  return r.stop;
}
