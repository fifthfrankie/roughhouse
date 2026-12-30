// Tear: two children, a ticket and a <button> stub. Pull the stub to rip it off along the perforation. Fires "tear".
import { rig, css, calm } from './play.js';

export default function tear(el, { tooth = 9, again = 1.3 } = {}) {
  css('tear-css', `.tear { display: flex; touch-action: none; user-select: none; -webkit-user-select: none; }
.tear > :first-child { flex: 1; min-width: 0; }
.tear > button { flex: none; margin: 0; border: 0; font: inherit; cursor: grab; position: relative; touch-action: none; will-change: transform; }
.tear > button:active { cursor: grabbing; }
.tear > button::before { content: ""; position: absolute; inset: 0 auto 0 0; background: radial-gradient(circle, currentColor 1.6px, transparent 2px) 0 0 / 7px 12px repeat-y; opacity: .55; }`);
  const r = rig(el);
  el.classList.add('tear');
  const main = el.children[0], stub = el.children[1];
  let h = 1, rip = 0, vr = 0, goal = 0, from = null, free = null, auto = false, far = 0;
  stub.style.marginLeft = -tooth + 'px';
  r.resize(() => {
    h = el.clientHeight;
    const W = main.offsetWidth, n = Math.round(h / tooth);
    const edge = Array.from({ length: n + 1 }, (_, i) => [i % 2 ? tooth : (i * 37 % 5) / 5 * tooth * .4, h * i / n]); // both halves share this ragged edge
    main.style.clipPath = `polygon(0 0,${edge.map(([x, y]) => `${W - tooth + x}px ${y}px`)},0 100%)`;
    stub.style.clipPath = `polygon(100% 100%,100% 0,${edge.map(([x, y]) => `${x}px ${y}px`)})`;
  });
  const done = () => {
    free = { x: 0, y: 0, a: .3, vx: 60, vy: -120, va: 1.4, t: 0, fall: !from };
    r.fire('tear');
  };
  r.on('pointerdown', e => { if (!free) { from = { x: e.clientX, y: e.clientY }; auto = false; far = 0; stub.setPointerCapture(e.pointerId); } }, stub);
  r.on('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    far = Math.max(far, Math.hypot(dx, dy));
    if (free) { free.vx = e.movementX * 40; free.vy = e.movementY * 40; free.x = dx - free.ox; free.y = dy - free.oy; free.va = free.vx * .002; }
    else goal = Math.min(1, Math.hypot(dx, dy) / (h * 1.1));
    if (!free && goal === 1) { done(); free.ox = dx; free.oy = dy; free.fall = false; }
  }, stub);
  const end = () => { from = null; if (free) free.fall = true; else goal = 0; };
  r.on('pointerup', end, stub); r.on('pointercancel', end, stub);
  r.on('click', e => { if (!free && (!e.detail || far < 6)) auto = true; }, stub); // a plain click, tap or key press rips it too

  r.loop((t, dt) => {
    if (!free) {
      if (auto) goal = Math.min(1, goal + dt * 2.6);
      else if (!from) goal = r.idle(1.5) ? Math.max(0, Math.sin(t * 2.2)) * .55 : 0;
      vr += ((goal - rip) * 300 - vr * 26) * dt; rip = Math.max(0, rip + vr * dt);
      if (auto && goal === 1) { auto = false; done(); }
      stub.style.transformOrigin = `0 ${Math.min(rip, 1) * h}px`;
      stub.style.transform = `rotate(${.3 * rip ** 1.4}rad)`;
      return;
    }
    if (free.fall) {
      free.t += dt;
      free.vy += 2600 * dt; free.x += free.vx * dt; free.y += free.vy * dt; free.a += free.va * dt;
    } else free.a += (Math.max(-.6, Math.min(.6, .25 + free.va)) - free.a) * .12;
    stub.style.transform = `translate(${free.x}px,${free.y}px) rotate(${free.a}rad)`;
    stub.style.opacity = free.t > .9 ? 0 : 1;
    if (free.t > again) { // print a fresh ticket
      free = null; rip = vr = goal = 0; stub.style.opacity = 1;
      if (!calm()) el.animate({ transform: ['translateX(-130vw)', 'none'] }, { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  });
  return r.stop;
}
