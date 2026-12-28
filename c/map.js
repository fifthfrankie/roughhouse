// Map: the children become panels of a folded map. Drag sideways to open and close it.
import { rig, css, calm } from './play.js';

export default function map(el, { closed = 76 } = {}) {
  css('map-css', `.map { position: relative; perspective: 1400px; touch-action: pan-y; cursor: ew-resize; user-select: none; -webkit-user-select: none; }
.map > * { position: absolute; top: 0; left: 50%; height: 100%; transform-origin: 0 50%; overflow: hidden; backface-visibility: hidden; }
.map > *::after { content: ""; position: absolute; inset: 0; background: #000; opacity: var(--shade, 0); pointer-events: none; }`);
  const r = rig(el), panels = [...el.children], n = panels.length;
  el.classList.add('map'); el.tabIndex = 0;
  let W = 1, w = 1, a = 1, v = 0, goal = .15, held = null;
  r.resize(() => { W = el.clientWidth; w = W / n; panels.forEach(p => { p.style.width = w + 1 + 'px'; }); });
  r.on('pointerdown', e => { held = { x: e.clientX, g: goal, side: r.at(e).x < W / 2 ? -1 : 1 }; el.setPointerCapture(e.pointerId); });
  r.on('pointermove', e => { if (held) goal = Math.max(0, Math.min(1, held.g - held.side * (e.clientX - held.x) / (W * .45))); });
  const end = () => { held = null; }; r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => { const d = { ArrowRight: -.25, ArrowLeft: .25 }[e.key]; if (d) { e.preventDefault(); goal = Math.max(0, Math.min(1, goal + d)); } });
  r.loop((t, dt) => {
    if (r.idle(2)) goal = Math.max(0, .5 + .62 * Math.sin(t * 1.1)) ** 1.4 * .9;
    v += ((goal - a) * 110 - v * 12) * dt; a += v * dt;
    if (calm()) { a = goal; v = 0; }
    panels.forEach((p, i) => {
      // Each fold lags a little behind the one before it, like stiff paper.
      const q = Math.max(-.05, Math.min(1.02, a - v * .03 * (i - n / 2))) * closed * Math.PI / 180, x = Math.cos(a * closed * Math.PI / 180) * w;
      const back = i % 2 ? -Math.sin(q) * w : 0;
      p.style.transform = `translate3d(${(i - n / 2) * x}px,0,${back}px) rotateY(${(i % 2 ? -1 : 1) * q}rad)`;
      p.style.setProperty('--shade', Math.max(0, (i % 2 ? .55 : .2) * Math.sin(Math.max(q, 0))));
    });
  });
  return r.stop;
}
