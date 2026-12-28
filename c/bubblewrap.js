// Bubble wrap: a sheet of bubbles over the words. Pop them all to read what is underneath. Fires "popped" at the end.
import { rig, css, calm, print, paint, linesOf, knock } from './play.js';

export default function bubblewrap(el, { size = 52, refill = 1.5, sound = false } = {}) {
  css('bubblewrap-css', `.bubblewrap { position: relative; touch-action: none; cursor: pointer; } .bubblewrap canvas { position: absolute; inset: 0; width: 100%; height: 100%; }`);
  const r = rig(el), lines = linesOf(el), cs = getComputedStyle(el);
  el.classList.add('bubblewrap');
  el.innerHTML = '<canvas role="img"></canvas>';
  const cv = el.firstChild, g = cv.getContext('2d');
  cv.setAttribute('aria-label', lines.join(' '));
  let W = 1, H = 1, bs = [], down = false, hand = null, full = 0, nextShow = 0, tint;
  r.resize(() => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    tint = paint(el, '--accent', '#fff'); bs = []; full = 0;
    const cols = Math.max(2, Math.round(W / size)), s = W / (cols + .5), row = s * .87, rows = Math.max(1, Math.floor((H - s) / row) + 1), y0 = (H - (rows - 1) * row) / 2;
    for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) bs.push({ x: s * (.5 + c + (q % 2 ? .5 : 0)), y: y0 + q * row, r: s * .46, up: 1, v: 0, popped: false, seed: (c * 7 + q * 13) % 10 });
  });
  const pop = b => { if (b.popped) return; b.popped = true; b.v = -14; if (sound) knock(500 + b.seed * 40, .5, .045); if (bs.every(q => q.popped)) { full = performance.now() / 1000; el.dispatchEvent(new CustomEvent('popped', { bubbles: true })); } };
  const hit = p => bs.find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r * 1.05);
  r.on('pointerdown', e => { down = true; hand = r.at(e); const b = hit(hand); if (b) pop(b); el.setPointerCapture(e.pointerId); });
  r.on('pointermove', e => { const p = r.at(e); if (down && hand) { const n = Math.ceil(Math.hypot(p.x - hand.x, p.y - hand.y) / 15); for (let i = 1; i <= n; i++) { const b = hit({ x: hand.x + (p.x - hand.x) * i / n, y: hand.y + (p.y - hand.y) * i / n }); if (b) pop(b); } } hand = p; });
  const end = () => { down = false; }; r.on('pointerup', end); r.on('pointercancel', end); r.on('pointerleave', () => { hand = null; });
  let walk = null;
  r.loop((t, dt) => {
    if (r.idle(1.5) && !full && t > nextShow) { // wander from bubble to nearest full neighbour
      nextShow = t + .1;
      const left = bs.filter(b => !b.popped), near = walk && left.sort((a, b) => Math.hypot(a.x - walk.x, a.y - walk.y) - Math.hypot(b.x - walk.x, b.y - walk.y)).slice(0, 2);
      walk = near ? near[Math.floor(Math.random() * near.length)] : left[Math.floor(Math.random() * left.length)];
      if (walk) pop(walk);
    }
    if (full && t - full > refill) { bs.forEach(b => { b.popped = false; b.back = t + b.x / W * .5 + b.y / H * .2; }); full = 0; walk = null; nextShow = t + 1.8; }
    g.clearRect(0, 0, W, H);
    print(g, lines, W, H, cs);
    for (const b of bs) {
      const near = hand && Math.hypot(b.x - hand.x, b.y - hand.y) < b.r, goal = b.popped ? 0 : b.back > t ? 0 : near ? .72 : 1;
      b.v += ((goal - b.up) * 420 - b.v * (b.popped ? 30 : 16)) * dt; b.up += b.v * dt;
      if (calm()) { b.up = goal; b.v = 0; }
      const k = Math.max(0, b.up);
      g.globalAlpha = .16 + .74 * Math.min(k, 1); g.fillStyle = tint;
      g.beginPath(); g.arc(b.x, b.y, b.r * (.94 + .06 * k), 0, 7); g.fill();
      g.globalAlpha = 1;
      if (k > .15) {
        g.lineCap = 'round'; g.strokeStyle = `rgb(255 255 255 / ${.9 * Math.min(k, 1)})`; g.lineWidth = b.r * .15;
        g.beginPath(); g.arc(b.x, b.y, b.r * .66 * k, 3.5, 4.5); g.stroke();
        g.strokeStyle = `rgb(0 0 0 / ${.2 * Math.min(k, 1)})`; g.lineWidth = b.r * .12;
        g.beginPath(); g.arc(b.x, b.y, b.r * .84, .3, 1.7); g.stroke();
      } else { // a limp, creased skin
        g.strokeStyle = tint; g.globalAlpha = .7; g.lineWidth = 1.5; g.beginPath();
        for (let i = 0; i < 3; i++) { const a = b.seed + i * 2.2; g.moveTo(b.x + Math.cos(a) * b.r * .8, b.y + Math.sin(a) * b.r * .8); g.quadraticCurveTo(b.x + Math.cos(a + 1) * b.r * .3, b.y + Math.sin(a + 1) * b.r * .3, b.x + Math.cos(a + 2) * b.r * .6, b.y + Math.sin(a + 2) * b.r * .6); }
        g.stroke(); g.globalAlpha = 1;
      }
    }
  });
  return r.stop;
}
