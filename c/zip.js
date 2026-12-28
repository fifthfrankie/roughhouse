// Zip: pull the slider down to open a jacket over the content.
import { rig, css, calm } from './play.js';

export default function zip(el, { teeth = 6 } = {}) {
  css('zip-css', `.zip { position: relative; overflow: hidden; touch-action: none; cursor: grab; }
.zip:active { cursor: grabbing; }
.zip > svg { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none; }
.zip .cloth { fill: var(--accent, #444); } .zip .teeth { fill: none; stroke: currentColor; stroke-width: 13; }
.zip .pull { fill: currentColor; stroke: var(--accent, #444); stroke-width: 3; }`);
  const r = rig(el);
  el.classList.add('zip'); el.tabIndex = 0;
  el.insertAdjacentHTML('beforeend', `<svg aria-hidden="true"><path class="cloth"/><path class="cloth"/><path class="teeth"/><path class="teeth"/>
<g class="pull"><path d="M-17-20H17L11 14H-11Z"/><g><rect x="-9" y="2" width="18" height="58" rx="7"/><circle cy="46" r="4" style="fill:var(--accent,#444)"/></g></g></svg>`);
  const svg = el.lastChild, [c1, c2, t1, t2] = svg.querySelectorAll('path'), pull = svg.querySelector('.pull'), tab = pull.querySelector('g');
  let W = 1, H = 1, y = .12, v = 0, goal = .12, held = null, swing = 0, vs = 0;
  r.resize(() => { W = el.clientWidth; H = el.clientHeight; });
  const set = g => { goal = Math.max(.06, Math.min(.93, g)); };
  r.on('pointerdown', e => { held = r.at(e).y / H - goal; el.setPointerCapture(e.pointerId); });
  r.on('pointermove', e => { if (held !== null) set(r.at(e).y / H - held); });
  const end = () => { held = null; }; r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => { const d = { ArrowDown: .15, ArrowUp: -.15 }[e.key]; if (d) { e.preventDefault(); set(goal + d); } });
  r.loop((t, dt) => {
    const sway = calm() ? 0 : 1;
    if (r.idle(2)) goal = .5 - .4 * Math.cos(t * 1.1);
    const was = v;
    v += ((goal - y) * 200 - v * 24) * dt; y += v * dt;
    if (calm()) { y = goal; v = 0; }
    vs += (-swing * 90 - vs * 5 + (v - was) * 60) * dt; swing += vs * dt;
    const s = y * H, open = W * .5 * Math.min(1, y * 1.15), left = [], right = [];
    for (let i = 0; i <= 40; i++) {
      const q = H * i / 40, k = Math.max(0, 1 - q / s), g = open * (k * .75 + k * k * .25) + Math.sin(k * 9 + t * 1.5 * sway) * k * 5;
      left.push(`${W / 2 - g} ${q}`); right.push(`${W / 2 + g} ${q}`);
    }
    c1.setAttribute('d', `M0 0L${left.join('L')}L0 ${H}Z`); c2.setAttribute('d', `M${W} 0L${right.join('L')}L${W} ${H}Z`);
    t1.setAttribute('d', `M${left.join('L')}`); t2.setAttribute('d', `M${right.join('L')}`);
    // The two dashed lines are half a step apart, so closed teeth mesh.
    t1.style.strokeDasharray = t2.style.strokeDasharray = teeth; t2.style.strokeDashoffset = teeth;
    pull.setAttribute('transform', `translate(${W / 2} ${s})`);
    tab.setAttribute('transform', `rotate(${(swing * 60 + Math.sin(t * 2) * 3) * sway})`);
  });
  return r.stop;
}
