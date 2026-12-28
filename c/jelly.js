// Jelly: a wobbling body behind a real <button>. Poke it, squash it or pull it out of shape.
import { rig, css, calm } from './play.js';

export default function jelly(el, { wobble = 1, points = 44 } = {}) {
  css('jelly-css', `.jelly { position: relative; display: grid; place-items: center; touch-action: none; }
.jelly > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.jelly > button { position: relative; width: 100%; height: 100%; background: none; border: 0; font: inherit; color: inherit; cursor: pointer; user-select: none; -webkit-user-select: none; }`);
  const r = rig(el), button = el.querySelector('button');
  el.classList.add('jelly');
  el.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true"><path style="fill:color-mix(in srgb, var(--accent,#c33) 72%, #000)"/><path style="fill:var(--accent,#c33)"/><path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/></svg>`);
  const [under, body, shine] = el.firstChild.children;
  let W = 1, H = 1, ps = [], hand = null, held = null, squash = 0, vs = 0, nextShow = 0;
  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight;
    ps = Array.from({ length: points }, (_, i) => { // a squircle
      const a = i / points * 2 * Math.PI, f = v => Math.sign(v) * Math.abs(v) ** .5;
      const x = W / 2 + f(Math.cos(a)) * W / 2, y = H / 2 + f(Math.sin(a)) * H / 2;
      return { hx: x, hy: y, x, y, vx: 0, vy: 0 };
    });
  });
  const poke = (x, y, force) => ps.forEach(p => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, k = force * Math.exp(-((d / (H * .55)) ** 2)); p.vx += dx / d * k; p.vy += dy / d * k; });
  r.on('pointerdown', e => {
    hand = r.at(e); vs += 9;
    held = ps.reduce((a, b) => Math.hypot(b.x - hand.x, b.y - hand.y) < Math.hypot(a.x - hand.x, a.y - hand.y) ? b : a);
    held = { p: held, x: held.x - hand.x, y: held.y - hand.y };
  });
  r.on('pointermove', e => { const p = r.at(e); if (hand && !held) poke(p.x, p.y, Math.min(90, Math.hypot(p.x - hand.x, p.y - hand.y) * 5)); hand = p; });
  const drop = () => { held = null; };
  r.on('pointerup', drop, window); r.on('pointercancel', drop, window); r.on('pointerleave', () => { if (!held) hand = null; });
  r.on('pointermove', e => { if (held) { r.touch(); hand = r.at(e); } }, window);
  button.addEventListener('click', e => { if (!e.detail) vs += 9; });
  r.loop((t, dt) => {
    if (r.idle(1.5) && t > nextShow) { nextShow = t + 1.7; const a = Math.random() * 6.3; poke(W / 2 + Math.cos(a) * W * .6, H / 2 + Math.sin(a) * H * .7, 620); vs += 4; }
    vs += (-squash * 260 - vs * 9) * dt; squash += vs * dt;
    const n = ps.length, loose = calm() ? 0 : wobble;
    ps.forEach((p, i) => {
      const a = ps[(i + n - 1) % n], b = ps[(i + 1) % n];
      const gx = W / 2 + (p.hx - W / 2) * (1 + squash * .35), gy = H + (p.hy - H) * (1 - squash * .7);
      p.ax = (gx - p.x) * 70 / Math.max(loose, .2) + ((a.x - a.hx + b.x - b.hx) / 2 - (p.x - p.hx)) * 420;
      p.ay = (gy - p.y) * 70 / Math.max(loose, .2) + ((a.y - a.hy + b.y - b.hy) / 2 - (p.y - p.hy)) * 420;
    });
    ps.forEach(p => {
      p.vx = (p.vx + p.ax * dt) * Math.exp(-dt * 4.2); p.vy = (p.vy + p.ay * dt) * Math.exp(-dt * 4.2);
      if (!loose) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    });
    if (held) { const m = 1.1; held.p.x += (Math.max(-W * m, Math.min(W * (1 + m), hand.x + held.x)) - held.p.x) * .35; held.p.y += (hand.y + held.y - held.p.y) * .35; held.p.vx = held.p.vy = 0; }
    const curve = (list, close) => list.map((p, i) => { const q = list[(i + 1) % list.length], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; return i ? `Q${p.x} ${p.y} ${mx} ${my}` : `M${mx} ${my}`; }).join('') + (close ? `Q${list[0].x} ${list[0].y} ${(list[0].x + list[1].x) / 2} ${(list[0].y + list[1].y) / 2}Z` : '');
    body.setAttribute('d', curve(ps, true)); under.setAttribute('d', curve(ps, true)); under.setAttribute('transform', 'translate(0 14)');
    const cx = ps.reduce((s, p) => s + p.x, 0) / n, cy = ps.reduce((s, p) => s + p.y, 0) / n;
    shine.setAttribute('d', curve(ps.slice(Math.round(n * .56), Math.round(n * .72)).map(p => ({ x: cx + (p.x - cx) * .88, y: cy + (p.y - cy) * .78 }))));
    button.style.transform = `translate(${(cx - W / 2) * 1.6}px,${(cy - H / 2) * 1.6}px) scale(${1 + squash * .3},${1 - squash * .5})`;
  });
  return r.stop;
}
