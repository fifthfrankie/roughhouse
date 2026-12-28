// Strings: the lines between list items are strings. Drag across them to pluck; they can also play notes.
import { rig, css, calm } from './play.js';

const scale = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2, 392, 440, 523.3];
let audio;
function note(freq, loud) { // Karplus-Strong: a burst of noise, averaged over and over, sounds like a string
  if (!navigator.userActivation?.hasBeenActive) return;
  audio ??= new AudioContext();
  audio.resume();
  const rate = audio.sampleRate, n = Math.round(rate / freq), buf = audio.createBuffer(1, rate * 1.6, rate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = i < n ? Math.random() * 2 - 1 : (d[i - n] + d[i - n + 1]) * .4985;
  const src = audio.createBufferSource(), gain = audio.createGain();
  src.buffer = buf; gain.gain.value = .25 * loud;
  src.connect(gain).connect(audio.destination); src.start();
}

export default function strings(el, { pull = 34, ring = 2.6, sound = false } = {}) {
  css('strings-css', `.strings { position: relative; list-style: none; margin: 0; padding: 0; touch-action: pan-x; }
.strings > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.strings > svg path { fill: none; stroke: var(--accent, currentColor); }`);
  const r = rig(el), items = [...el.children];
  el.classList.add('strings');
  el.insertAdjacentHTML('beforeend', `<svg aria-hidden="true">${'<path/>'.repeat(items.length + 1)}</svg>`);
  const lines = [...el.lastChild.children].map((path, i) => {
    path.setAttribute('stroke-width', 5 - 3.5 * i / items.length);
    return { path, y: 0, d: 0, x: 0, held: 0, amp: 0, t: 0 };
  });
  let W = 1, prev = null, nextShow = 0;
  r.resize(() => {
    W = el.clientWidth;
    lines.forEach((s, i) => { const li = items[i] ?? items.at(-1); s.y = li.offsetTop + (i < items.length ? 0 : li.offsetHeight); });
  });
  const pluck = (s, d, x, now) => {
    Object.assign(s, { held: 0, amp: Math.max(-pull, Math.min(pull, d)), x, t: now });
    if (sound) note(scale[lines.indexOf(s) % scale.length], Math.min(1, Math.abs(d) / pull + .2));
  };
  r.on('pointermove', e => {
    const p = r.at(e), now = performance.now() / 1000;
    if (prev) for (const s of lines) {
      const was = prev.y - s.y, is = p.y - s.y;
      if (!s.held && was * is <= 0 && was !== is) s.held = Math.sign(is - was);
      if (!s.held) continue;
      s.d = is; s.x = p.x;
      if (is * s.held > pull) pluck(s, is, p.x, now);
      else if (is * s.held < -2) s.held = 0;
    }
    prev = p;
  });
  r.on('pointerleave', () => { const now = performance.now() / 1000; lines.forEach(s => s.held && pluck(s, s.d, s.x, now)); prev = null; });

  r.loop(t => {
    if (r.idle(2) && t > nextShow) {
      nextShow = t + 2.8;
      const x = W * (.2 + Math.random() * .6), down = Math.random() < .5;
      lines.forEach((s, i) => Object.assign(s, { held: 0, amp: pull * .8, x, t: t + (down ? i : lines.length - i) * .09 }));
    }
    lines.forEach((s, i) => {
      let mid = s.x, d = s.d;
      if (!s.held) {
        const age = t - s.t;
        d = age < 0 || calm() ? 0 : s.amp * Math.exp(-age * ring) * Math.cos(age * (38 + i * 5));
        mid = W / 2 + (s.x - W / 2) * Math.exp(-Math.max(age, 0) * 3);
      }
      s.path.setAttribute('d', s.held ? `M0 ${s.y}L${mid} ${s.y + d}L${W} ${s.y}` : `M0 ${s.y}Q${mid} ${s.y + d * 2} ${W} ${s.y}`);
      if (items[i]) items[i].style.transform = `translateY(${d * .3}px)`;
    });
  });
  return r.stop;
}
