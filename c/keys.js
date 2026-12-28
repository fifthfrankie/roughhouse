// Keys: every letter is a chunky key. Press them with the pointer or type on a real keyboard.
import { rig, css, calm, knock } from './play.js';

export default function keys(el, { travel = .16, speed = .16, sound = false } = {}) {
  css('keys-css', `.keys { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: .14em .1em; line-height: 1; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.keys > span { display: flex; gap: .1em; margin: 0 .22em; }
.keys b { position: relative; display: grid; place-items: center; min-width: 1.45em; height: 1.45em; margin-bottom: .3em; padding: 0 .2em; border-radius: .2em; background: var(--accent, currentColor); cursor: pointer; transform: translateY(calc(var(--down, 0) * .26em)); box-shadow: 0 calc((1 - var(--down, 0)) * .28em + .02em) 0 color-mix(in srgb, var(--accent, #888) 62%, #000), inset 0 .05em 0 rgb(255 255 255/.45); }`);
  const r = rig(el), text = el.textContent.trim();
  el.classList.add('keys'); el.role = 'img'; el.ariaLabel = text;
  el.innerHTML = text.split(/\s+/).map(w => `<span aria-hidden="true">${[...w].map(() => '<b></b>').join('')}</span>`).join('');
  const chars = [...text.replace(/\s+/g, '')], ks = [...el.querySelectorAll('b')].map((node, i) => { node.textContent = chars[i]; return { node, c: chars[i].toLowerCase(), d: 0, v: 0, until: 0, held: false }; });
  const press = (k, t, hold) => { k.until = t + travel; k.held = hold; if (sound) knock(1100 + Math.random() * 300, .35, .03); };
  ks.forEach(k => {
    r.on('pointerdown', () => press(k, performance.now() / 1000, true), k.node);
    r.on('pointerenter', e => { if (e.pointerType === 'mouse') press(k, performance.now() / 1000, e.buttons > 0); }, k.node); // run a finger along the row
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) r.on(t, () => { k.held = false; }, k.node);
  });
  r.on('keydown', e => { if (e.repeat || e.target.closest?.('input, textarea')) return; r.touch(); ks.filter(k => k.c === e.key.toLowerCase()).forEach(k => press(k, performance.now() / 1000, true)); }, window);
  r.on('keyup', e => ks.filter(k => k.c === e.key.toLowerCase()).forEach(k => { k.held = false; }), window);
  let next = 0, i = 0;
  r.loop((t, dt) => {
    if (r.idle(1.8) && t > next) { if (i < ks.length) { press(ks[i++], t, false); next = t + speed * (.7 + Math.random() * .7); } else { i = 0; next = t + 1.1; } }
    for (const k of ks) {
      const goal = k.held || k.until > t ? 1 : 0;
      k.v += ((goal - k.d) * 1500 - k.v * 46) * dt; k.d += k.v * dt;
      if (calm()) { k.d = goal; k.v = 0; }
      k.node.style.setProperty('--down', Math.max(-.2, Math.min(1.05, k.d)).toFixed(3));
    }
  });
  return r.stop;
}
