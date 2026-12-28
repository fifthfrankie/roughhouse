// Tightrope: a real <input type="range"> whose ball rolls along a sagging rope. All normal input events still fire.
import { rig, css, calm } from './play.js';

export default function tightrope(el, { sag = .5, ball = .3, prefix = '', suffix = '' } = {}) {
  css('tightrope-css', `.tightrope { position: relative; touch-action: pan-y; }
.tightrope > input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: grab; } .tightrope > input:active { cursor: grabbing; }
.tightrope > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.tightrope > input:focus-visible + svg circle { stroke: currentColor; stroke-width: 5; }
.tightrope text { text-anchor: middle; dominant-baseline: central; fill: var(--bg, #fff); }`);
  const r = rig(el), input = el.querySelector('input');
  el.classList.add('tightrope');
  input.insertAdjacentHTML('afterend', '<svg aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g><circle fill="var(--accent,currentColor)"/><path fill="none" stroke="var(--bg,#fff)" stroke-width="4" stroke-linecap="round" opacity=".55"/></g><text></text></svg>');
  const svg = input.nextElementSibling, [rope, g, label] = svg.children, [disc, marks] = g.children;
  let W = 1, H = 1, R = 1, x = null, vx = 0, dip = 0, vd = 0, hop = 0, vh = 0, roll = 0, nextShow = 0;
  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight; R = Math.min(H * ball, W * .12) / 1.2;
    disc.setAttribute('r', R); label.style.fontSize = R * .72 + 'px';
    marks.setAttribute('d', [0, 120, 240].map(d => { const a = d * Math.PI / 180, b = a + .7; return `M${R * .84 * Math.cos(a)} ${R * .84 * Math.sin(a)}A${R * .84} ${R * .84} 0 0 1 ${R * .84 * Math.cos(b)} ${R * .84 * Math.sin(b)}`; }).join(''));
  });
  r.on('pointerdown', () => { vd += H * 1.5; });
  r.loop((t, dt) => {
    const lo = Number(input.min || 0), hi = Number(input.max || 100), k = (input.value - lo) / (hi - lo || 1), pad = R + 8, goal = pad + k * (W - 2 * pad);
    x ??= goal;
    if (r.idle(2) && t > nextShow) { nextShow = t + 1.9; vh = H * 2.4; } // hop on the spot; the value is the visitor's to change
    vx += ((goal - x) * 240 - vx * 22) * dt; let move = vx * dt;
    if (calm()) { move = goal - x; vx = 0; }
    x += move; roll += move / R;
    vh -= H * 9 * dt; hop += vh * dt; if (hop < 0) { if (vh < -H * .4) { vd += -vh * .9; vh *= -.35; } else vh = 0; hop = 0; }
    vd += (-dip * 170 - vd * 5) * dt; dip += vd * dt;
    if (calm()) vd = vh = dip = hop = 0;
    const p = x / W, y0 = H * .42, load = H * sag * 1.6 * p * (1 - p), y = y0 + (hop ? load * .35 : load) + dip * .5;
    const side = (a, b, ya, yb) => { const bow = Math.max(0, 1 - load / (H * .4)) * 10 + Math.abs(b - a) * .015; return `Q${(a + b) / 2} ${(ya + yb) / 2 + bow} ${b} ${yb}`; };
    rope.setAttribute('d', `M0 ${y0}${side(0, x, y0, y)}${side(x, W, y, y0)}`);
    const by = y - R - 2 - hop;
    g.setAttribute('transform', `translate(${x} ${by}) rotate(${roll * 57.3})`);
    label.setAttribute('x', x); label.setAttribute('y', by); label.textContent = prefix + input.value + suffix;
  });
  return r.stop;
}
