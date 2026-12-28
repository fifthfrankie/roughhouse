// Cradle: list items hang as steel balls. Pull one back and let go; the hit travels through the row.
import { rig, css, calm, knock } from './play.js';

export default function cradle(el, { damping = .12, sound = false } = {}) {
  css('cradle-css', `.cradle { position: relative; margin: 0; padding: 0; list-style: none; touch-action: none; user-select: none; -webkit-user-select: none; }
.cradle > li { position: absolute; left: 0; top: 0; display: grid; place-items: center; border-radius: 50%; background: var(--accent, #888); color: var(--bg, #fff); cursor: grab; line-height: 1; will-change: transform; box-shadow: inset -.18em -.2em 0 rgb(0 0 0/.22); }
.cradle > li:active { cursor: grabbing; }
.cradle > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; } .cradle > svg path { fill: none; stroke: currentColor; stroke-width: 2.5; }`);
  const r = rig(el), items = [...el.children], n = items.length;
  el.classList.add('cradle');
  el.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true"><path/></svg>');
  const wire = el.firstChild.firstChild;
  let W = 1, D = 1, L = 1, top = 0, held = -1, nextShow = 0;
  const b = items.map(() => ({ a: 0, v: 0 }));
  r.resize(() => {
    W = el.clientWidth; const H = el.clientHeight;
    D = Math.min(W * .62 / n, H * .3); L = Math.min(H * .76 - D / 2, W * .7); top = (H - L - D / 2) / 2;
    items.forEach(li => { li.style.width = li.style.height = D + 'px'; li.style.fontSize = D * Math.min(.42, 1.5 / Math.max(...items.map(i => i.textContent.length))) + 'px'; });
  });
  const pivot = i => W / 2 + (i - (n - 1) / 2) * D;
  items.forEach((li, i) => r.on('pointerdown', e => { held = i; el.setPointerCapture(e.pointerId); }, li));
  r.on('pointermove', e => { if (held < 0) return; const p = r.at(e); b[held].a = Math.max(-1.2, Math.min(1.2, Math.atan2(p.x - pivot(held), Math.max(p.y - top, 20)))); b[held].v = 0; });
  const end = () => { held = -1; }; r.on('pointerup', end); r.on('pointercancel', end);
  let lift = null;
  r.loop((t, dt) => {
    const energy = Math.max(...b.map(q => Math.abs(q.a) + Math.abs(q.v) * .2));
    if (r.idle(1.5) && energy < .28 && !lift && t > nextShow) lift = { i: Math.random() < .5 ? 0 : 1, side: Math.random() < .5 ? -1 : 1, t };
    if (!r.idle(1.5)) lift = null;
    const pulled = lift ? (lift.side < 0 ? 0 : n - 1) : held;
    if (lift) { const k = Math.min(1, (t - lift.t) / .7); b[pulled].a = lift.side * .85 * (1 - (1 - k) ** 3); b[pulled].v = 0; if (k === 1) { lift = null; nextShow = t + 3; } }
    const steps = 6, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      b.forEach((q, i) => { if (i !== pulled) { q.v += -Math.sin(q.a) * 26 * h; q.v *= 1 - damping * h; q.a += q.v * h; } });
      for (let k = 0; k < n; k++) for (let i = 0; i < n - 1; i++) { // equal masses trade speed when they touch
        const p = b[i], q = b[i + 1];
        if (p.a <= q.a) continue;
        if (p.v > q.v) { const hit = p.v - q.v; [p.v, q.v] = [q.v, p.v]; if (sound && hit > .6 && k === 0) knock(2400, Math.min(.4, hit * .08), .04); }
        if (i === pulled) q.a = p.a; else if (i + 1 === pulled) p.a = q.a; else p.a = q.a = (p.a + q.a) / 2;
      }
      if (pulled >= 0) { for (let i = pulled - 1; i >= 0; i--) if (b[i].a > b[i + 1].a) b[i].a = b[i + 1].a; for (let i = pulled + 1; i < n; i++) if (b[i].a < b[i - 1].a) b[i].a = b[i - 1].a; }
    }
    if (calm() && held < 0) b.forEach(q => { q.a = q.v = 0; });
    let d = `M${pivot(-.7)} ${top}H${pivot(n - .3)}`;
    b.forEach((q, i) => {
      const x = pivot(i) + Math.sin(q.a) * L, y = top + Math.cos(q.a) * L;
      d += `M${pivot(i)} ${top}L${x} ${y - D * .4}`;
      items[i].style.transform = `translate(${x - D / 2}px,${y - D / 2}px) rotate(${-q.a * .5}rad)`;
    });
    wire.setAttribute('d', d);
  });
  return r.stop;
}
