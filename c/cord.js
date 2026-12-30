// Cord: a lamp with a pull cord. Tug it and the light goes on or off. Fires "toggle" with true or false.
import { rig, css, calm, knock } from './play.js';

export default function cord(el, { on = true, sound = false } = {}) {
  css('cord-css', `.cord { position: relative; overflow: hidden; touch-action: none; }
.cord > .beam { position: absolute; inset: 0; background: var(--accent, #ffd); transition: opacity .12s; }
.cord:not([data-on=true]) > .beam { opacity: 0; }
.cord > :first-child { position: absolute; left: 0; right: 0; bottom: 5%; z-index: 1; transition: color .12s; }
.cord[data-on=true] > :first-child { color: var(--bg, #111); }
.cord > svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; pointer-events: none; }
.cord > button { position: absolute; z-index: 3; left: 0; top: 0; width: 56px; height: 56px; margin: -28px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: grab; touch-action: none; }
.cord > button:active { cursor: grabbing; }`);
  const r = rig(el);
  el.classList.add('cord');
  el.insertAdjacentHTML('beforeend', `<div class="beam"></div><svg aria-hidden="true"><path fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="3"/><circle r="11" fill="currentColor"/></svg><button type="button" role="switch" aria-label="Light"></button>`);
  const [, beam, svg, knob] = el.children, [shade, line, bead] = svg.children;
  let W = 1, H = 1, ps = [], seg = 1, hand = null, far = 0, armed = false, nextShow = 0, tug = 0, swing = 0, vs = 0;
  const show = () => { el.dataset.on = on; knob.ariaChecked = String(on); };
  const flip = () => { on = !on; show(); vs += 1.2; if (sound) knock(1500, .4, .04); r.fire('toggle', on); };
  show();
  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight; seg = H * .36 / 11;
    ps = Array.from({ length: 12 }, (_, i) => { const x = W / 2 + H * .1, y = H * .2 + i * seg; return { x, y, px: x, py: y }; });
  });
  r.on('pointerdown', e => { hand = r.at(e); far = 0; armed = false; knob.setPointerCapture(e.pointerId); }, knob);
  r.on('pointermove', e => { if (hand) { const p = r.at(e); far += Math.hypot(p.x - hand.x, p.y - hand.y); hand = p; } }, knob);
  const end = () => { hand = null; armed = false; }; r.on('pointerup', end, knob); r.on('pointercancel', end, knob);
  r.on('click', e => { if (!e.detail || far < 6) { tug = performance.now() / 1000; flip(); } }, knob); // a plain click, tap or key press tugs it too
  let debt = 0;
  r.loop((t, dt) => {
    if (r.idle(2.5) && t > nextShow) { nextShow = t + 2.8; tug = t; setTimeout(() => el.contains(knob) && r.idle(1) && flip(), 180); }
    vs += (-swing * 30 - vs * 1.4) * dt; swing += vs * dt;
    const top = { x: W / 2 + H * .1 * Math.cos(swing) - H * .2 * Math.sin(swing), y: H * .2 };
    debt = Math.min(debt + dt, .05);
    while (debt > 1 / 120) {
      debt -= 1 / 120;
      ps.forEach(p => { const x = p.x + (p.x - p.px) * .992, y = p.y + (p.y - p.py) * .992 + .16; p.px = p.x; p.py = p.y; p.x = x; p.y = y; });
      const e = ps.at(-1);
      if (t - tug < .18) e.y += 2.4;
      for (let k = 0; k < 12; k++) {
        Object.assign(ps[0], top);
        if (hand) { const dx = hand.x - top.x, dy = hand.y - top.y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, seg * 11 * 1.28 / d); e.x = top.x + dx * m; e.y = top.y + dy * m; }
        for (let i = 0; i < 11; i++) { const a = ps[i], b = ps[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d * .5; a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f; }
      }
    }
    if (hand) { const d = Math.hypot(hand.x - top.x, hand.y - top.y); if (d > seg * 11 * 1.22 && !armed) { armed = true; flip(); } if (d < seg * 11 * 1.05) armed = false; }
    if (calm() && !hand) ps.forEach((p, i) => { p.x = p.px = W / 2 + H * .1; p.y = p.py = H * .2 + i * seg; });
    const turn = `rotate(${swing * 57.3} ${W / 2} 0)`, w = H * .2;
    shade.setAttribute('transform', turn);
    shade.setAttribute('d', `M${W / 2 - 3} 0H${W / 2 + 3}V${H * .06}H${W / 2 + w * .4}L${W / 2 + w} ${H * .2}H${W / 2 - w}L${W / 2 - w * .4} ${H * .06}H${W / 2 - 3}Z`);
    const cx = W / 2 - Math.sin(swing) * H * .2, lean = -Math.sin(swing) * H * 1.2;
    beam.style.clipPath = `polygon(${cx - w}px ${H * .2}px,${cx + w}px ${H * .2}px,${cx + lean + W * .46}px 100%,${cx + lean - W * .46}px 100%)`;
    const e = ps.at(-1);
    line.setAttribute('d', 'M' + ps.map(p => `${p.x} ${p.y}`).join('L'));
    bead.setAttribute('cx', e.x); bead.setAttribute('cy', e.y);
    knob.style.transform = `translate(${e.x}px,${e.y}px)`;
  });
  return r.stop;
}
