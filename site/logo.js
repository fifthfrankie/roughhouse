// The Roughhouse wordmark: two halves that keep running into each other. Drag one half away and let go.
import { rig, css, calm } from '../c/play.js';

const REST = [58, 70, 94, 122, 150]; // letter widths in %, from the crash outwards

/** `pin` keeps the left half still, for a logo that sits at the left edge. */
export default function logo(el, { pin = false } = {}) {
  css('logo-css', `.rh { display: inline-flex; font-family: Anybody, sans-serif; font-weight: 900; line-height: 1; white-space: nowrap; text-decoration: none; cursor: grab; touch-action: pan-y; user-select: none; }
.rh:active { cursor: grabbing; } .rh span { display: flex; } .rh span + span { color: var(--hit, currentColor); margin-left: .06em; }
.rh i { font-style: normal; transform-origin: 50% 80%; }`);
  const r = rig(el);
  el.classList.add('rh');
  el.innerHTML = ['Rough', 'house'].map(w => `<span aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join('')}</span>`).join('');
  const [left, right] = el.children, sides = [[...left.children].reverse(), [...right.children]];
  // gap is the space between the halves in em. Below 0 they are crushed.
  let gap = 0, speed = 0, held = null, dragged = false, next = 1;

  const draw = () => {
    const crush = Math.min(1.7, Math.max(0, 1 - gap * 1.6));
    sides.forEach((side, s) => side.forEach((node, i) => {
      node.style.fontStretch = `${Math.max(50, Math.min(150, 100 + (REST[i] - 100) * crush)).toFixed(1)}%`;
      const tilt = i ? 0 : 9 * crush * (s ? -1 : 1), hop = Math.max(0, crush - 1) * (5 - i) * -.06;
      node.style.transform = `translateY(${hop.toFixed(3)}em) rotate(${tilt.toFixed(1)}deg)`;
    }));
    const apart = Math.max(0, gap);
    left.style.transform = `translateX(${pin ? 0 : -apart / 2}em)`;
    right.style.transform = `translateX(${pin ? apart : apart / 2}em)`;
  };
  draw();

  r.on('dragstart', e => e.preventDefault());
  r.on('pointerdown', e => { held = { x: e.clientX, way: left.contains(e.target) ? -1 : 1 }; dragged = false; });
  r.on('pointermove', e => { if (held && Math.abs(e.clientX - held.x) > 5) { dragged = true; held.to = (e.clientX - held.x) * held.way / parseFloat(getComputedStyle(el).fontSize); } }, window);
  for (const t of ['pointerup', 'pointercancel']) r.on(t, () => { held = null; }, window);
  r.on('click', e => { if (dragged) e.preventDefault(); });
  r.on('pointerenter', () => { if (!held && !calm()) speed = 5; });

  let still = false;
  r.loop((t, dt) => {
    if (calm() && !held) { if (!still) { gap = speed = 0; draw(); still = true; } return; }
    still = false;
    if (held?.to !== undefined) { gap = Math.max(-.4, Math.min(1.6, held.to)); speed = 0; return draw(); }
    if (t > next && r.idle(2)) { speed = 6; next = t + 3.6; }
    // Pulled together like a spring, but the crash itself is stiffer and loses energy.
    speed += (-(gap > 0 ? 70 : 420) * gap - (gap > 0 ? 1 : 9) * speed) * dt;
    gap += speed * dt;
    draw();
  });
  return r.stop;
}
