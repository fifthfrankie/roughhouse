// Fridge: letters become magnets. Drag, throw and shove them; they tidy themselves up later.
import { rig, css, calm } from './play.js';

export default function fridge(el, { tidy = 4, tilt = 9 } = {}) {
  css('fridge-css', `.fridge { position: relative; user-select: none; -webkit-user-select: none; }
.fridge > b { position: absolute; left: 0; top: 0; line-height: 1; cursor: grab; touch-action: none; will-change: transform; text-shadow: 1px 2px 0 rgb(0 0 0/.3), 2px 4px 0 rgb(0 0 0/.18); }
.fridge > b:active { cursor: grabbing; } .fridge > b:nth-of-type(3n+2) { color: var(--accent, currentColor); } .fridge > b:nth-of-type(3n) { color: var(--accent2, currentColor); }`);
  const r = rig(el), text = el.textContent.trim();
  el.classList.add('fridge'); el.role = 'img'; el.ariaLabel = text;
  el.innerHTML = [...text].filter(c => c.trim()).map(() => '<b aria-hidden="true"></b>').join('');
  const chars = [...text], bs = [...el.children].map((node, i) => {
    node.textContent = chars.filter(c => c.trim())[i];
    return { node, x: 0, y: 0, vx: 0, vy: 0, a: ((i * 37) % 11 / 5 - 1) * tilt, lift: 0, hx: 0, hy: 0 };
  });
  let W = 1, H = 1, held = null, off = { x: 0, y: 0 }, last = null, touched = -1e9, nextShow = 0;
  const lay = () => {
    W = el.clientWidth; H = el.clientHeight;
    bs.forEach(b => { b.w = b.node.offsetWidth; b.h = b.node.offsetHeight; });
    const gap = bs[0].h * .3, rows = [[]]; let x = 0, i = 0;
    for (const word of text.split(/\s+/)) { // whole words wrap
      const own = bs.slice(i, i += [...word].length), w = own.reduce((s, b) => s + b.w, 0);
      if (x && x + gap + w > W * .94) { rows.push([]); x = 0; }
      if (x) x += gap;
      own.forEach(b => { b.hx = x + b.w / 2; x += b.w; rows.at(-1).push(b); });
    }
    rows.forEach((row, q) => { const end = row.at(-1).hx + row.at(-1).w / 2; row.forEach(b => { b.hx += (W - end) / 2; b.hy = H / 2 + (q - (rows.length - 1) / 2) * b.h * .95; }); });
    bs.forEach(b => { b.x = b.hx; b.y = b.hy; });
  };
  r.resize(lay); document.fonts.ready.then(lay);
  bs.forEach(b => r.on('pointerdown', e => { const p = r.at(e); held = b; off = { x: b.x - p.x, y: b.y - p.y }; last = { ...p, t: e.timeStamp }; b.node.setPointerCapture(e.pointerId); }, b.node));
  r.on('pointermove', e => {
    if (!held) return;
    const p = r.at(e), dt = Math.max((e.timeStamp - last.t) / 1000, .004);
    held.vx = (p.x - last.x) / dt * .6; held.vy = (p.y - last.y) / dt * .6;
    held.x = p.x + off.x; held.y = p.y + off.y; last = { ...p, t: e.timeStamp }; touched = performance.now() / 1000;
  });
  const end = () => { held = null; }; r.on('pointerup', end); r.on('pointercancel', end);
  r.loop((t, dt) => {
    const home = t - touched > tidy && !held;
    if (home && r.idle(2.5) && t > nextShow && bs.length > 1) { // make a typo, then notice it
      nextShow = t + 3;
      const i = Math.floor(Math.random() * (bs.length - 1)), a = bs[i], b = bs[i + 1];
      a.goal = { x: b.hx, y: b.hy, t: t + 1.4 }; b.goal = { x: a.hx, y: a.hy, t: t + 1.4 };
    }
    for (const b of bs) {
      if (b === held) { b.lift += (1 - b.lift) * .3; b.a += (Math.max(-25, Math.min(25, b.vx * .02)) - b.a) * .2; b.vx *= .8; }
      else {
        b.lift *= .8;
        if (home) {
          const g = b.goal?.t > t ? b.goal : { x: b.hx, y: b.hy };
          if (calm()) { b.x = g.x; b.y = g.y; b.vx = b.vy = 0; }
          b.vx += ((g.x - b.x) * 90 - b.vx * 13) * dt; b.vy += ((g.y - b.y) * 90 - b.vy * 13) * dt;
        } else { b.vx *= Math.exp(-dt * 5); b.vy *= Math.exp(-dt * 5); }
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < b.w / 2 || b.x > W - b.w / 2) { b.vx *= -.6; b.x = Math.max(b.w / 2, Math.min(W - b.w / 2, b.x)); }
        if (b.y < b.h * .4 || b.y > H - b.h * .4) { b.vy *= -.6; b.y = Math.max(b.h * .4, Math.min(H - b.h * .4, b.y)); }
      }
      if (!home) for (const c of bs) { // shove whatever is in the way
        if (c === b || c === held) continue;
        const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1, min = (b.w + c.w) * .42;
        if (d < min) { const k = (min - d) / d; c.x += dx * k; c.y += dy * k; c.vx += dx * k * 9; c.vy += dy * k * 9; c.a += dx * k * .5; }
      }
      b.node.style.transform = `translate(${b.x - b.w / 2}px,${b.y - b.h / 2 - b.lift * 8}px) rotate(${b.a}deg) scale(${1 + b.lift * .12})`;
      b.node.style.zIndex = b === held ? 2 : 1;
    }
  });
  return r.stop;
}
