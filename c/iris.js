// Iris: camera blades cover the content. The opening follows the pointer; hold to open it wide.
import { rig, css, calm } from './play.js';

export default function iris(el, { blades = 9, size = .26 } = {}) {
  css('iris-css', `.iris { position: relative; overflow: hidden; touch-action: pan-y; cursor: none; }
.iris > svg { position: absolute; inset: 0; width: 100%; height: 100%; }`);
  const r = rig(el);
  el.classList.add('iris'); el.tabIndex = 0;
  el.insertAdjacentHTML('beforeend', `<svg aria-hidden="true">${'<path/>'.repeat(blades)}</svg>`);
  const paths = [...el.lastChild.children];
  let W = 1, H = 1, x = .5, y = .5, aim = { x: .5, y: .5 }, open = 0, v = 0, wide = false;
  r.resize(() => { W = el.clientWidth; H = el.clientHeight; });
  const move = e => { const p = r.at(e); aim = { x: p.x / W, y: p.y / H }; };
  r.on('pointermove', move); r.on('pointerdown', e => { move(e); wide = true; });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) r.on(t, () => { wide = false; });
  r.on('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wide = !wide; aim = { x: .5, y: .5 }; } });
  r.loop((t, dt) => {
    let goal = wide ? 1.15 : size;
    if (r.idle(2)) { aim = { x: .5 + .3 * Math.sin(t * .8), y: .5 + .22 * Math.sin(t * 1.3) }; goal = size + .16 * Math.sin(t * 1.9) + (Math.sin(t * .6) > .85 ? .7 : 0); }
    const k = calm() ? 1 : 1 - Math.exp(-dt * 9);
    x += (aim.x - x) * k; y += (aim.y - y) * k;
    v += ((goal - open) * 130 - v * 15) * dt; open += v * dt;
    if (calm()) { open = goal; v = 0; }
    const R = Math.max(open, 0) * Math.hypot(W, H) * .55, far = 3 * (W + H), twist = open * 1.6, step = 2 * Math.PI / blades;
    const at = i => { const a = i * step + twist; return [x * W + R * Math.cos(a), y * H + R * Math.sin(a)]; };
    // Each blade starts at a corner of the opening and runs on along its edge.
    const out = i => { const [px, py] = at(i), a = i * step + twist + step / 2 + Math.PI / 2; return [px + far * Math.cos(a), py + far * Math.sin(a)]; };
    paths.forEach((p, i) => {
      p.setAttribute('d', `M${at(i)}L${out(i)}L${out(i - 1)}Z`);
      const light = Math.round(72 + 28 * Math.cos(i * step + twist - 2.2));
      p.style.fill = p.style.stroke = `color-mix(in srgb, var(--accent, #333) ${light}%, #000)`;
    });
  });
  return r.stop;
}
