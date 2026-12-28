// Squeeze: letters always fill the box. The ones near the pointer swell and the rest are squashed to make room.
import { rig, css, calm } from './play.js';

export default function squeeze(el, { strength = 5, spread = .2, gap = 6 } = {}) {
  css('squeeze-css', `.squeeze { touch-action: pan-y; cursor: ew-resize; }
.squeeze svg { display: block; width: 100%; height: 100%; overflow: visible; }`);
  const r = rig(el), lines = el.innerText.split('\n').map(s => s.trim()).filter(Boolean);
  el.classList.add('squeeze');
  el.innerHTML = `<svg role="img"></svg>`;
  const svg = el.firstChild, cs = getComputedStyle(el), pen = document.createElement('canvas').getContext('2d');
  svg.setAttribute('aria-label', lines.join(' '));
  let W = 1, H = 1, aim = { x: .5, y: .5 };
  const rows = lines.map(line => ({ k: 1, letters: [...line].filter(c => c.trim()).map(c => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    node.textContent = c; node.setAttribute('fill', 'currentColor');
    svg.append(node);
    return { c, node, k: 1 };
  }) }));
  const measure = () => {
    pen.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
    rows.flatMap(q => q.letters).forEach(l => {
      l.node.style.fontSize = '100px'; l.node.style.fontStretch = 'normal';
      const m = pen.measureText(l.c);
      Object.assign(l, { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, t: m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent });
    });
  };
  measure(); document.fonts.ready.then(measure);
  r.resize(() => { W = el.clientWidth; H = el.clientHeight; });
  const move = e => { const p = r.at(e); aim = { x: p.x / W, y: p.y / H }; };
  r.on('pointermove', move); r.on('pointerdown', move);

  r.loop((t, dt) => {
    if (r.idle(2)) aim = { x: .5 + .5 * Math.sin(t * 1.3), y: .5 + .5 * Math.sin(t * .9 + 1) };
    const ease = calm() ? 1 : 1 - Math.exp(-dt * 10);
    const swell = d => 1 + strength * Math.exp(-((d / spread) ** 2));
    rows.forEach((q, i) => { q.k += (swell((i + .5) / rows.length - aim.y) - q.k) * ease; });
    const sumK = rows.reduce((s, q) => s + q.k, 0);
    let y = 0;
    rows.forEach(q => {
      const n = q.letters.length, h = (H - gap * (rows.length - 1)) * q.k / sumK;
      q.letters.forEach((l, i) => { l.k += (swell((i + .5) / n - aim.x) - l.k) * ease; });
      const sum = q.letters.reduce((s, l) => s + l.k, 0);
      let x = 0;
      for (const l of q.letters) {
        const w = (W - gap * (n - 1)) * l.k / sum;
        l.node.setAttribute('transform', `translate(${x} ${y}) scale(${w / l.w} ${h / l.h}) translate(${l.l} ${l.t})`);
        x += w + gap;
      }
      y += h + gap;
    });
  });
  return r.stop;
}
