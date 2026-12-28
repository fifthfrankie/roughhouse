// Domino: every letter stands on its own tile. Tip one and the rest go down with it, then they stand back up.
import { rig, css, calm, knock } from './play.js';

export default function domino(el, { pause = 1.4, sound = false } = {}) {
  css('domino-css', `.domino { position: relative; user-select: none; -webkit-user-select: none; }
.domino > b { position: absolute; bottom: 14%; display: grid; place-items: center; line-height: 1; background: currentColor; border-radius: .12em; cursor: pointer; will-change: transform; box-shadow: inset 0 0 0 2px var(--bg, #fff); touch-action: pan-y; }
.domino > b > i { font-style: normal; color: var(--bg, #fff); }
.domino::after { content: ""; position: absolute; left: 0; right: 0; bottom: calc(14% - 6px); height: 6px; background: var(--accent, currentColor); }`);
  const r = rig(el), text = el.textContent.trim();
  el.classList.add('domino'); el.role = 'img'; el.ariaLabel = text;
  el.innerHTML = [...text.replace(/\s+/g, '')].map(() => '<b aria-hidden="true"><i></i></b>').join('');
  const b = [...el.children].map((node, i) => { node.firstChild.textContent = [...text.replace(/\s+/g, '')][i]; return { node, a: 0, v: 0 }; }), n = b.length;
  let w = 1, h = 1, gap = 1, lean = 1, hit = 1, dir = 0, down = 0, rise = 0, nextShow = 0;
  r.resize(() => {
    const W = el.clientWidth, H = el.clientHeight;
    h = Math.min(H * .56, W / (n * .72 + 1.8)); w = h * .44; gap = w * .62;
    lean = Math.acos(w / (w + gap)); hit = Math.asin(gap / h);
    const x0 = (W - n * w - (n - 1) * gap) / 2;
    b.forEach((q, i) => Object.assign(q.node.style, { left: x0 + i * (w + gap) + 'px', width: w + 'px', height: h + 'px', fontSize: w * .95 + 'px' }));
  });
  const tip = (i, d) => { if (dir || calm()) return; dir = d; down = rise = 0; b[i].v = 1.6; };
  b.forEach((q, i) => r.on('pointerdown', e => { const p = e.offsetX / w; tip(i, i === n - 1 ? -1 : i === 0 ? 1 : p < .5 ? 1 : -1); }, q.node));
  r.loop((t, dt) => {
    if (r.idle(2) && !dir && t > nextShow) { nextShow = t + 2; Math.random() < .5 ? tip(0, 1) : tip(n - 1, -1); }
    if (dir && !rise) {
      let moving = false;
      const order = dir > 0 ? b : [...b].reverse();
      for (let s = 0; s < 4; s++) for (let i = n - 1; i >= 0; i--) {
        const q = order[i], next = order[i + 1];
        if (!q.v && !q.a) continue;
        q.v += (Math.sin(q.a) * 38 + 3) * dt / 4; q.a += q.v * dt / 4;
        const limit = next ? hit + (lean - hit) * Math.min(1, next.a / lean) : Math.PI / 2;
        if (q.a >= limit) {
          if (next && !next.v && !next.a) { next.v = Math.max(1.6, q.v * .8); if (sound) knock(700 + i * 90, .3, .05); }
          else if (!next && q.v > 1.5 && sound) knock(260, .4, .1);
          q.a = limit; q.v = next ? Math.min(q.v, next.v) : q.v > 1.5 ? -q.v * .22 : 0;
        }
        moving ||= Math.abs(q.v) > .05 && q.a < (next ? lean : Math.PI / 2) - .01;
      }
      down = moving ? 0 : down + dt;
      if (down > pause) rise = t;
    }
    if (rise) {
      let left = 0;
      const order = dir > 0 ? [...b].reverse() : b; // the last to fall gets up first
      order.forEach((q, i) => { if (t - rise > i * .07) { q.a += (0 - q.a) * Math.min(1, dt * 11); q.v = 0; } if (q.a < .004) q.a = 0; left += q.a; });
      if (!left) { dir = rise = 0; nextShow = t + 1.6; }
    }
    b.forEach(q => { q.node.style.transformOrigin = dir < 0 ? '0 100%' : '100% 100%'; q.node.style.transform = `rotate(${q.a * (dir || 1)}rad)`; });
  });
  return r.stop;
}
