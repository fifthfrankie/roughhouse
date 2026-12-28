// Flip dots: a bus-sign board of metal discs. Words flip in, and discs flip under the pointer.
import { rig, css, calm } from './play.js';

// 5x7 letters, one hex byte per column, top row = lowest bit.
const font = { 0:'3E5149453E',1:'00427F4000',2:'4261514946',3:'2141454B31',4:'1814127F10',5:'2745454539',6:'3C4A494930',7:'0171090503',8:'3649494936',9:'064949291E',
A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141221C',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543',
'!':'00005F0000','?':'0201510906','.':'0060600000','-':'0808080808',"'":'0005030000',':':'0036360000' };

export default function flipdots(el, { words = el.textContent.split(',').map(s => s.trim()), hold = 2.6, brush = 2.4, off = '#2b2b2b' } = {}) {
  css('flipdots-css', `.flipdots { position: relative; touch-action: pan-y; } .flipdots canvas { position: absolute; inset: 0; width: 100%; height: 100%; }`);
  const r = rig(el);
  el.classList.add('flipdots');
  el.innerHTML = '<canvas role="img"></canvas>';
  const cv = el.firstChild, g = cv.getContext('2d');
  cv.setAttribute('aria-label', words.join(', '));
  let cols, rows, size, ox, oy, dots = [], word = 0, since = 0, wave = null, now = 0;

  const paint = () => { // decide which discs the current word lights
    const text = words[word % words.length].toUpperCase(), left = Math.floor((cols - text.length * 6 + 1) / 2), up = Math.floor((rows - 7) / 2);
    dots.forEach((d, i) => {
      const x = i % cols - left, y = Math.floor(i / cols) - up;
      const hex = x >= 0 && x % 6 < 5 && y >= 0 && y < 7 && font[text[Math.floor(x / 6)]];
      d.next = hex ? parseInt(hex.substr(x % 6 * 2, 2), 16) >> y & 1 : 0;
      d.when = calm() ? 0 : now + (i % cols) * .016 + Math.random() * .1;
    });
  };
  r.resize(() => {
    const W = el.clientWidth, H = el.clientHeight, dpr = devicePixelRatio;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(...words.map(s => s.length)) * 6 + 3;
    size = Math.min(W / cols, H / 9);
    cols = Math.floor(W / size); rows = Math.floor(H / size);
    ox = (W - cols * size) / 2 + size / 2; oy = (H - rows * size) / 2 + size / 2;
    dots = Array.from({ length: cols * rows }, () => ({ a: 0, on: 0, next: 0, when: 0, until: 0 }));
    paint();
  });
  const cell = e => { const p = r.at(e); return { x: (p.x - ox) / size, y: (p.y - oy) / size }; };
  r.on('pointermove', e => {
    const p = cell(e);
    dots.forEach((d, i) => { if (Math.hypot(i % cols - p.x, Math.floor(i / cols) - p.y) < brush) d.until = now + .5 + Math.random() * .5; });
  });
  r.on('pointerdown', e => { wave = { ...cell(e), t: now }; });

  r.loop((t, dt) => {
    now = t; since += dt;
    if (since > hold && !calm() && words.length > 1) { since = 0; word++; paint(); }
    const lit = new Path2D(), dark = new Path2D();
    dots.forEach((d, i) => {
      const x = i % cols, y = Math.floor(i / cols);
      if (t >= d.when) d.on = d.next;
      if (wave && Math.abs(Math.hypot(x - wave.x, y - wave.y) - (t - wave.t) * 34) < 1.4) d.until = t + .22;
      const goal = d.until > t ? 1 - d.on : d.on;
      d.a += Math.max(-dt * 7, Math.min(dt * 7, goal - d.a));
      const cx = ox + x * size, cy = oy + y * size, path = d.a > .5 ? lit : dark;
      const rad = size * .44, flat = rad * Math.max(.1, Math.abs(1 - 2 * d.a));
      path.moveTo(cx + rad * Math.SQRT1_2, cy - rad * Math.SQRT1_2);
      path.ellipse(cx, cy, rad, flat, -Math.PI / 4, 0, 7);
    });
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = off; g.fill(dark);
    g.fillStyle = getComputedStyle(el).color; g.fill(lit);
  });
  return r.stop;
}
