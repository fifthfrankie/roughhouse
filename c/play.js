// Shared by every component. Copy it next to the component you use.

/** True when the visitor asked for less motion. <html data-motion="on"> or "off" overrides the system setting. */
export const calm = () => {
  const own = document.documentElement.dataset.motion;
  return own ? own === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/** Everything a component starts on `el`, so stop() can undo all of it. */
export function rig(el) {
  const off = new AbortController(), html = el.innerHTML, ends = [];
  const mine = ['class', 'role', 'tabindex', 'aria-label', 'data-on', 'data-ink'].map(k => [k, el.getAttribute(k)]);
  let touched = -1e9, showing = false;
  const r = {
    on: (type, fn, target = el) => target.addEventListener(type, fn, { signal: off.signal }),
    /** Tells the page what the visitor did. Silent while the component is only showing itself off. */
    fire: (type, detail) => { if (!showing) el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail })); },
    /** Pointer position inside el. */
    at(e) { const b = el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; },
    /** True when nobody has touched el for `s` seconds, so it may show itself off. data-demo="off" on el forbids it. */
    idle(s) {
      const yes = !calm() && el.dataset.demo !== 'off' && performance.now() - touched > s * 1000;
      showing ||= yes;
      return yes;
    },
    touch() { touched = performance.now(); showing = false; },
    /** Calls tick(time, delta) in seconds, only while el is on screen. */
    loop(tick) {
      let id, last;
      const run = ms => { id = requestAnimationFrame(run); const dt = Math.min((ms - (last ?? ms)) / 1000, .05); last = ms; tick(ms / 1000, dt); };
      const io = new IntersectionObserver(es => { cancelAnimationFrame(id); last = undefined; if (es.at(-1).isIntersecting) id = requestAnimationFrame(run); });
      io.observe(el);
      ends.push(() => { io.disconnect(); cancelAnimationFrame(id); });
    },
    resize(fn) { const ro = new ResizeObserver(() => { if (el.clientWidth && el.clientHeight) fn(); }); // size 0 means hidden
       ro.observe(el); ends.push(() => ro.disconnect()); },
    stop() {
      off.abort(); ends.forEach(f => f()); el.innerHTML = html;
      for (const [k, v] of mine) v === null ? el.removeAttribute(k) : el.setAttribute(k, v);
    },
  };
  // Capture, so a touch counts before the component's own listeners run. Screen readers send only a click.
  for (const t of ['pointermove', 'pointerdown', 'keydown', 'click']) el.addEventListener(t, r.touch, { signal: off.signal, capture: true });
  return r;
}

/** Adds a component's CSS once. */
export function css(id, text) {
  if (document.getElementById(id)) return;
  document.head.append(Object.assign(document.createElement('style'), { id, textContent: text }));
}

/** The part of a polygon on the side of the line through `p` that `n` points to. */
export function half(poly, p, n) {
  const side = q => (q.x - p.x) * n.x + (q.y - p.y) * n.y, out = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length], da = side(a), db = side(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
  });
  return out;
}
export const area = poly => Math.abs(poly.reduce((s, a, i) => { const b = poly[(i + 1) % poly.length]; return s + a.x * b.y - b.x * a.y; }, 0) / 2);
export const clip = poly => poly.length > 2 ? `polygon(${poly.map(q => `${q.x.toFixed(1)}px ${q.y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';

/** Prints lines of text as large as fits in w x h, in the font of `style`. */
export function print(g, lines, w, h, style, color = style.color) {
  let s = h / lines.length * .7;
  const set = () => { g.font = `${style.fontWeight} ${s}px ${style.fontFamily}`; };
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  set(); s *= Math.min(1, w * .86 / Math.max(...lines.map(l => g.measureText(l).width))); set();
  const cap = g.measureText('H').actualBoundingBoxAscent; // centre on the capitals, whatever the font
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + cap / 2 + (i - (lines.length - 1) / 2) * s * .95));
}
export const linesOf = el => el.innerText.split('\n').map(s => s.trim()).filter(Boolean);
/** A CSS variable of el, or a fallback. */
export const paint = (el, name, other) => getComputedStyle(el).getPropertyValue(name).trim() || other;

/** A short knock. Browsers only allow sound after the first click or key press. */
let audio;
export function knock(freq = 900, loud = .3, length = .05) {
  if (!navigator.userActivation?.hasBeenActive) return;
  audio ??= new AudioContext(); audio.resume();
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
  osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(freq * .4, t + length);
  gain.gain.setValueAtTime(loud, t); gain.gain.exponentialRampToValueAtTime(.001, t + length);
  osc.connect(gain).connect(audio.destination); osc.start(t); osc.stop(t + length);
}
