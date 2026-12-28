// Dice: six options on a cube. Click to throw it or spin it by hand; it lands on one. Fires "roll".
import { rig, css, calm, knock } from './play.js';

const faces = [[0, 0], [0, -90], [0, 180], [0, 90], [-90, 0], [90, 0]]; // the turn that brings each face to the front
export default function dice(el, { sound = false } = {}) {
  css('dice-css', `.dice { position: relative; perspective: 900px; margin: 0; padding: 0; list-style: none; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; }
.dice:active { cursor: grabbing; }
.dice > .cube { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
.dice li { position: absolute; display: grid; place-items: center; text-align: center; line-height: .95; list-style: none; background: color-mix(in srgb, var(--accent, #eee) var(--lit), #000); border-radius: 12%; padding: 6%; backface-visibility: hidden; }
.dice > .floor { position: absolute; left: 50%; top: 90%; height: 16px; border-radius: 50%; background: #000; }`);
  const r = rig(el), items = [...el.children].slice(0, 6), n = items.length;
  el.classList.add('dice'); el.tabIndex = 0;
  const cube = document.createElement('div'), floor = document.createElement('div');
  cube.className = 'cube'; floor.className = 'floor'; cube.append(...items); el.replaceChildren(floor, cube);
  let S = 1, H = 1, x = -20, y = 25, vx = 0, vy = 0, up = 0, vu = 0, held = null, goal = null, nextShow = 0, told = true;
  r.resize(() => {
    H = el.clientHeight; S = Math.min(H * .5, el.clientWidth * .42);
    items.forEach((li, i) => {
      Object.assign(li.style, { width: S + 'px', height: S + 'px', left: -S / 2 + 'px', top: -S / 2 + 'px', fontSize: S * Math.min(.3, 1.3 / Math.max(...li.textContent.split(/\s+/).map(w => w.length))) + 'px' });
      li.style.setProperty('--lit', [100, 86, 78, 86, 94, 70][i] + '%');
      li.style.transform = `rotateY(${-faces[i][1]}deg) rotateX(${-faces[i][0]}deg) translateZ(${S / 2 - 1}px)`;
    });
  });
  const settle = () => { // the nearest resting turn that shows a real face the right way up
    const px = x + vx * .45, py = y + vy * .45; let best = 1e9;
    for (let i = 0; i < n; i++) { const gx = faces[i][0] + Math.round((px - faces[i][0]) / 360) * 360, gy = faces[i][1] + Math.round((py - faces[i][1]) / 360) * 360, d = Math.hypot(gx - px, gy - py); if (d < best) { best = d; goal = { x: gx, y: gy, i }; } }
    told = false;
  };
  const toss = () => { vx = (Math.random() < .5 ? -1 : 1) * (900 + Math.random() * 900); vy = (Math.random() < .5 ? -1 : 1) * (900 + Math.random() * 900); vu = H * 2.6; settle(); };
  r.on('pointerdown', e => { held = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 }; goal = null; el.setPointerCapture(e.pointerId); });
  r.on('pointermove', e => {
    if (!held) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y, dt = Math.max((e.timeStamp - held.t) / 1000, .004);
    x -= dy * .6; y += dx * .6; vx = -dy * .6 / dt; vy = dx * .6 / dt; held = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: held.far + Math.hypot(dx, dy) };
  });
  const end = () => { if (!held) return; const speed = Math.hypot(vx, vy); if (held.far < 6) toss(); else { if (speed > 300) vu = Math.min(speed, 1800) / 1800 * H * 2.4; settle(); } held = null; };
  r.on('pointerup', end); r.on('pointercancel', end);
  r.on('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toss(); } });
  r.loop((t, dt) => {
    if (r.idle(2) && t > nextShow) { nextShow = t + 3.4; toss(); }
    if (goal && !held) {
      vx += ((goal.x - x) * 42 - vx * 7.5) * dt; vy += ((goal.y - y) * 42 - vy * 7.5) * dt;
      if (calm()) { x = goal.x; y = goal.y; vx = vy = vu = 0; }
      x += vx * dt; y += vy * dt;
      if (!told && Math.abs(goal.x - x) + Math.abs(goal.y - y) < 1 && Math.abs(vx) + Math.abs(vy) < 20) { told = true; el.dispatchEvent(new CustomEvent('roll', { bubbles: true, detail: items[goal.i].textContent.trim() })); }
    }
    vu -= H * 9 * dt; up += vu * dt;
    if (up < 0) { up = 0; if (vu < -H * .5) { if (sound) knock(320, .4, .07); vu *= -.42; } else vu = 0; }
    // A slight constant angle keeps it reading as a cube.
    cube.style.transform = `translateY(${-up}px) translateZ(${-S / 2}px) rotateX(-14deg) rotateY(-18deg) rotateX(${x}deg) rotateY(${y}deg)`;
    const k = 1 / (1 + up / H * 1.6);
    Object.assign(floor.style, { width: S * 1.25 * k + 'px', marginLeft: -S * .625 * k + 'px', opacity: .28 * k });
  });
  return r.stop;
}
