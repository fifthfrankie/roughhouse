// Deck: a stack of cards. Drag the top one away, click it or use the arrow keys to see the next. Fires "deal".
import { rig, css, calm } from './play.js';

export default function deck(el, { tilt = 4 } = {}) {
  css('deck-css', `.deck { position: relative; margin: 0; padding: 0; list-style: none; touch-action: pan-y; cursor: grab; user-select: none; -webkit-user-select: none; }
.deck:active { cursor: grabbing; }
.deck > li { position: absolute; left: 0; top: 0; margin: 0; padding: 7% 8%; display: grid; place-items: center; text-align: center; line-height: 1.06; font-size: clamp(18px, min(6.2cqw, 8.4cqh), 36px); font-weight: 850; color: inherit; list-style: none; background: color-mix(in srgb, var(--bg, #fff) 90%, var(--ink, #000)); border: 2px solid color-mix(in srgb, var(--ink, #000) 36%, transparent); border-radius: 18px; box-shadow: 0 10px 22px rgb(0 0 0 / .18); overflow: hidden; transition: transform .38s cubic-bezier(.2, 1, .3, 1), opacity .3s, visibility .3s; will-change: transform; }`);
  const r = rig(el), items = [...el.children], n = items.length;
  el.classList.add('deck'); el.tabIndex = 0;
  let W = 1, H = 1, cw = 1, ch = 1, front = 0, flying = null, held = null, nextShow = 0;

  const draw = () => items.forEach((li, i) => {
    if (i === flying) return;
    const d = (i - front + n) % n;
    li.style.zIndex = n - d;
    if (d > 2) { li.style.visibility = 'hidden'; li.style.opacity = 0; return; }
    li.style.visibility = 'visible'; li.style.opacity = 1;
    li.style.pointerEvents = d ? 'none' : 'auto';
    const fan = d ? (d % 2 ? 1 : -1) * tilt * .6 * d : 0;
    li.style.transform = `translate(${d ? (d % 2 ? -1 : 1) * d * 5 : 0}px, ${d * 10}px) scale(${1 - d * .055}) rotate(${fan}deg)`;
  });

  r.resize(() => {
    W = el.clientWidth; H = el.clientHeight;
    cw = Math.round(W * .84); ch = Math.round(H * .8);
    items.forEach(li => { Object.assign(li.style, { width: cw + 'px', height: ch + 'px', left: (W - cw) / 2 + 'px', top: (H - ch) / 2 + 'px' }); });
    draw();
  });

  const fling = (dir, from = { x: 0, y: 0 }) => {
    if (flying !== null || n < 2) return;
    const old = items[front], start = old.style.transform || `translate(${from.x}px, ${from.y}px) rotate(0deg)`;
    flying = front;
    Object.assign(old.style, { transition: 'none', zIndex: n + 1, visibility: 'visible', opacity: 1, pointerEvents: 'none' });
    front = (front + 1) % n;
    draw();
    const anim = old.animate([
      { transform: start, opacity: 1 },
      { transform: `translate(${dir * (W * .9 + cw)}px, ${from.y - 26}px) rotate(${dir * 24}deg)`, opacity: .9 },
    ], { duration: calm() ? 1 : 340, easing: 'cubic-bezier(.3, .7, .4, 1)' });
    el.dispatchEvent(new CustomEvent('deal', { bubbles: true, detail: items[front].textContent.trim() }));
    anim.finished.then(() => {
      anim.cancel(); flying = null; draw();
    });
  };

  r.on('pointerdown', e => {
    if (held || flying !== null) return;
    const top = items[front];
    if (!top.contains(e.target)) return;
    held = { x: r.at(e).x, y: r.at(e).y, dx: 0, dy: 0, t: e.timeStamp, vx: 0, moved: false };
    top.style.transition = 'none'; top.style.zIndex = n + 1;
    try { el.setPointerCapture(e.pointerId); } catch {}
  });
  r.on('pointermove', e => {
    if (!held) return;
    const p = r.at(e), dx = p.x - held.x, dy = p.y - held.y, dt = Math.max((e.timeStamp - held.t) / 1000, .008);
    if (dt) held.vx = held.vx * .6 + .4 * ((dx - held.dx) / dt);
    held.t = e.timeStamp; held.dx = dx; held.dy = dy;
    if (Math.hypot(dx, dy) > 6) held.moved = true;
    if (held.moved) items[front].style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / cw * 16}deg)`;
  });
  const release = () => {
    if (!held) return;
    const h = held; held = null; const top = items[front];
    const far = Math.abs(h.dx) > cw * .22 || Math.abs(h.vx) > 520;
    if (!h.moved) { top.style.transition = ''; fling(-1); }
    else if (far) fling(Math.sign(h.dx || h.vx) || 1, { x: h.dx, y: h.dy });
    else { top.style.transition = ''; draw(); } // springs back
  };
  r.on('pointerup', release); r.on('pointercancel', release);
  r.on('keydown', e => {
    if (held || flying !== null) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); fling(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); fling(1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fling(-1); }
  });

  r.loop((t, dt) => {
    if (flying === null && !held && r.idle(2.4) && t > nextShow) { nextShow = t + 2.9; fling(front % 2 ? 1 : -1); }
  });
  return r.stop;
}
