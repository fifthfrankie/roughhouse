// Balance: two children with data-weight hang from a beam, which tips towards the heavier one. Push either side.
import { rig, css, calm } from './play.js';

export default function balance(el, { swing = 1 } = {}) {
  css('balance-css', `.balance { position: relative; touch-action: none; cursor: pointer; user-select: none; -webkit-user-select: none; }
.balance > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.balance > .pan { position: absolute; left: 0; top: 0; text-align: center; line-height: 1; will-change: transform; transform-origin: 50% 0; }
.balance > .pan::before { content: ""; display: block; margin: 0 auto .35em; width: var(--w); height: var(--w); border-radius: 12%; background: var(--accent, currentColor); }`);
  const r = rig(el), pans = [...el.children].slice(0, 2), weights = pans.map(p => Math.max(Number(p.dataset.weight) || 0, 0));
  el.classList.add('balance'); pans.forEach(p => p.classList.add('pan'));
  el.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true"><path fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path fill="none" stroke="currentColor" stroke-width="2.5"/></svg>');
  const [stand, beam, ropes] = el.firstChild.children;
  const max = Math.max(...weights, 1), sum = weights[0] + weights[1] || 1, rest = (weights[1] - weights[0]) / sum * .5;
  let W = 1, H = 1, arm = 1, a = 0, v = 0, push = 0, nextShow = 0;
  const hang = [{ s: 0, v: 0 }, { s: 0, v: 0 }];
  r.resize(() => { W = el.clientWidth; H = el.clientHeight; arm = Math.min(W * .34, H * .56); pans.forEach((p, i) => p.style.setProperty('--w', Math.sqrt(weights[i] / max) * Math.min(H * .22, W * .24) + 'px')); });
  const aim = e => { const p = r.at(e); push = Math.max(-1, Math.min(1, (p.x - W / 2) / arm)); };
  let down = false;
  r.on('pointerdown', e => { down = true; el.setPointerCapture(e.pointerId); aim(e); }); r.on('pointermove', e => { if (down) aim(e); });
  const end = () => { down = false; push = 0; }; r.on('pointerup', end); r.on('pointercancel', end);
  r.loop((t, dt) => {
    if (r.idle(2) && t > nextShow) { nextShow = t + 3.2; v += (Math.random() < .5 ? -1 : 1) * 3.4; }
    const was = v;
    v += ((rest - a) * 22 + push * 26 - v * 1.5) * dt; a += v * dt;
    if (Math.abs(a) > .56) { a = Math.sign(a) * .56; v *= -.35; }
    if (calm()) { a = rest + push * .3; v = 0; }
    const px = W / 2, py = H * .24, force = (v - was) / Math.max(dt, .004);
    let rope = '';
    hang.forEach((h, i) => {
      const side = i ? 1 : -1, x = px + side * arm * Math.cos(a), y = py + side * arm * Math.sin(a), l = H * .13;
      h.v += (-h.s * 40 - h.v * 1.6 - side * Math.sin(a) * force * .5 * swing + v * side * 1.6 * swing) * dt; h.s += h.v * dt;
      if (calm()) h.s = h.v = 0;
      h.s = Math.max(-.8, Math.min(.8, h.s));
      const ex = x + Math.sin(h.s) * l, ey = y + Math.cos(h.s) * l, w = parseFloat(pans[i].style.getPropertyValue('--w')) / 2 || 1, c = Math.cos(h.s), s = Math.sin(h.s);
      rope += `M${x} ${y}L${ex - w * .8 * c} ${ey + w * .8 * s}M${x} ${y}L${ex + w * .8 * c} ${ey - w * .8 * s}`;
      pans[i].style.transform = `translate(${ex}px,${ey}px) translateX(-50%) rotate(${-h.s}rad)`;
    });
    stand.setAttribute('d', `M${px - 5} ${py}h10V${H * .95}h${H * .12}v${H * .03}H${px - 5 - H * .12}v${-H * .03}H${px - 5}ZM${px - 15} ${py}a15 15 0 1 0 30 0a15 15 0 1 0-30 0`);
    beam.setAttribute('d', `M${px - arm * Math.cos(a)} ${py - arm * Math.sin(a)}L${px + arm * Math.cos(a)} ${py + arm * Math.sin(a)}`);
    ropes.setAttribute('d', rope);
  });
  return r.stop;
}
