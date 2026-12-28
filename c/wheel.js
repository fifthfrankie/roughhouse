// Wheel: a list on a big wheel. Drag or flick it; it clacks past a pointer and settles on one item. Fires "pick".
import { rig, css, calm } from './play.js';

export default function wheel(el, { friction = .9, spokes = 16 } = {}) {
  css('wheel-css', `.wheel { position: relative; overflow: hidden; touch-action: pan-x; cursor: grab; user-select: none; -webkit-user-select: none; margin: 0; padding: 0; list-style: none; }
.wheel:active { cursor: grabbing; }
.wheel > .words { position: absolute; opacity: 0; pointer-events: none; }
.wheel > .disc, .wheel > .disc > * { position: absolute; }
.wheel > .disc > b { left: 0; top: 0; white-space: nowrap; line-height: 1; transform-origin: 0 50%; margin-top: -.5em; }
.wheel > .disc > b.on { color: var(--accent, currentColor); }
.wheel > .disc > i { border-radius: 50%; background: currentColor; }
.wheel > .disc > i::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: repeating-conic-gradient(from calc(90deg - .8deg), var(--bg, #fff) 0 1.6deg, transparent 0 calc(360deg / var(--n))); mask: radial-gradient(closest-side, transparent 86%, #000 0 96%, transparent 0); }
.wheel > .flap { position: absolute; width: 46px; height: 26px; margin-top: -13px; background: var(--accent, currentColor); clip-path: polygon(0 50%, 100% 0, 100% 100%); transform-origin: 100% 50%; }`);
  const r = rig(el), words = [...el.children].map(c => c.textContent.trim());
  el.classList.add('wheel');
  el.tabIndex = 0;
  const n = Math.ceil(spokes / words.length) * words.length, step = 2 * Math.PI / n;
  const hidden = document.createElement('div'), disc = document.createElement('div'), flap = document.createElement('div');
  hidden.className = 'words'; hidden.append(...el.childNodes);
  disc.className = 'disc'; flap.className = 'flap'; disc.ariaHidden = flap.ariaHidden = 'true';
  disc.style.setProperty('--n', n);
  const names = Array.from({ length: n }, (_, i) => Object.assign(document.createElement('b'), { textContent: words[i % words.length] }));
  disc.append(document.createElement('i'), ...names);
  el.append(hidden, disc, flap);
  let R = 1, cx = 0, cy = 0, turn = 0, speed = 0, held = null, bend = 0, on = -1, settled = true, nextShow = 0;
  r.resize(() => {
    const W = el.clientWidth, H = el.clientHeight;
    R = Math.min(H * .56, W * .8); cx = Math.max(-R * .45, W / 2 - R * 1.3); cy = H / 2;
    disc.style.left = cx + 'px'; disc.style.top = cy + 'px';
    Object.assign(disc.firstChild.style, { left: -R + 'px', top: -R + 'px', width: 2 * R + 'px', height: 2 * R + 'px' });
    flap.style.top = cy + 'px'; flap.style.left = cx + R * .95 + 'px';
  });
  const angle = e => { const p = r.at(e); return Math.atan2(p.y - cy, p.x - cx); };
  r.on('pointerdown', e => { held = { a: angle(e), t: e.timeStamp }; speed = 0; el.setPointerCapture(e.pointerId); });
  r.on('pointermove', e => {
    if (!held) return;
    const a = angle(e), d = Math.atan2(Math.sin(a - held.a), Math.cos(a - held.a)), dt = Math.max((e.timeStamp - held.t) / 1000, .004);
    turn += d; speed = speed * .6 + d / dt * .4; held = { a, t: e.timeStamp }; settled = false;
  });
  const end = () => { held = null; };
  r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => {
    const d = { ArrowDown: -1, ArrowRight: -1, ArrowUp: 1, ArrowLeft: 1 }[e.key];
    if (d) { e.preventDefault(); turn = (Math.round(turn / step) + d * .95) * step; speed = 0; settled = false; }
  });
  r.loop((t, dt) => {
    if (!held) {
      if (r.idle(3) && t > nextShow) { nextShow = t + 5; speed = (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 4); settled = false; }
      speed *= Math.exp(-friction * dt);
      if (Math.abs(speed) < 1) speed += ((Math.round(turn / step) * step - turn) * 120 - speed * 12) * dt;
      if (calm()) { turn = Math.round(turn / step) * step; speed = 0; }
      turn += speed * dt;
    }
    const k = turn / step, near = ((-Math.round(k) % n) + n) % n, part = k - Math.floor(k);
    if (near !== on) { on = near; names.forEach((b, i) => b.classList.toggle('on', i === on)); }
    // The flap is pushed by each peg, then springs back.
    const push = Math.abs(speed) > .15 || held ? Math.sin(part * Math.PI) * (speed < 0 ? 1 : -1) * .7 : 0;
    bend += (push - bend) * Math.min(1, dt * 30);
    flap.style.transform = `rotate(${bend}rad)`;
    disc.firstChild.style.transform = `rotate(${turn}rad)`;
    names.forEach((b, i) => {
      const a = i * step + turn, close = Math.max(0, Math.cos(a)) ** 14;
      b.style.transform = `rotate(${a}rad) translateX(${R + 52 + close * 8}px) scale(${.62 + .5 * close})`;
    });
    if (!settled && !held && Math.abs(speed) < .02) { settled = true; el.dispatchEvent(new CustomEvent('pick', { bubbles: true, detail: words[on % words.length] })); }
  });
  return r.stop;
}
