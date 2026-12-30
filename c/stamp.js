// Stamp: press the rubber stamp and it thumps an ink mark onto the sheet. Fires "stamp".
import { rig, css, calm, knock } from './play.js';

export default function stamp(el, { again = 3, sound = false } = {}) {
  css('stamp-css', `.stamp { position: relative; overflow: hidden; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.stamp > .sheet { position: absolute; inset: 8% 8% 24%; rotate: -1.4deg; border: 2px solid color-mix(in srgb, var(--ink, #222) 30%, transparent); border-radius: 6px; background: color-mix(in srgb, var(--bg, #fff) 91%, var(--ink, #222)); }
.stamp > .sheet > .mark { position: absolute; left: 50%; top: 50%; padding: .12em .3em; border: .085em solid currentColor; border-radius: .14em; color: var(--accent, #c33); font-size: clamp(26px, min(10cqw, 19cqh), 84px); font-weight: 900; line-height: 1; letter-spacing: .02em; text-align: center; text-transform: uppercase; opacity: 0; transform: translate(-50%, -50%) rotate(-9deg) scale(2.3); transition: opacity .35s, transform .35s; }
.stamp > .sheet > .mark::before { content: ""; position: absolute; inset: .04em .06em; border: .03em solid currentColor; border-radius: .08em; opacity: .8; }
.stamp[data-ink] > .sheet > .mark { opacity: .94; transform: translate(-50%, -50%) rotate(-9deg) scale(1); transition: opacity .1s, transform .22s cubic-bezier(.2, 1.5, .4, 1); }
.stamp > button { position: absolute; z-index: 2; left: 50%; bottom: 7%; margin: 0; padding: .4em 1.15em; translate: -50% 0; border: 0; border-radius: .46em; background: var(--accent, #c33); color: var(--bg, #fff); font: inherit; font-weight: 850; line-height: 1.15; cursor: pointer; box-shadow: 0 .24em 0 color-mix(in srgb, var(--accent, #c33) 55%, #000); transition: translate .09s, box-shadow .09s, font-stretch .3s; }
.stamp > button:is(:hover, :focus-visible) { font-stretch: 125%; }
.stamp > button:active { translate: -50% .16em; box-shadow: 0 .08em 0 color-mix(in srgb, var(--accent, #c33) 55%, #000); }`);
  const r = rig(el), button = el.querySelector('button');
  el.classList.add('stamp');
  const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.setAttribute('aria-hidden', 'true');
  const mark = document.createElement('div'); mark.className = 'mark'; mark.textContent = button.textContent.trim();
  sheet.append(mark); el.insertBefore(sheet, button);
  let inked = '', next = 0, nextShow = 0;

  const unink = () => { inked = ''; delete el.dataset.ink; };
  const hit = who => {
    if (inked === 'visitor') return; // a visitor's press still counts over a demo mark
    inked = who; next = performance.now() / 1000 + again;
    mark.style.transition = calm() ? 'none' : '';
    el.dataset.ink = '';
    if (sound) knock(130, .55, .13);
    r.fire('stamp');
  };
  r.on('click', () => hit('visitor'), button);
  r.loop(t => {
    if (inked && t > next) unink();
    if (!inked && r.idle(2) && t > nextShow) { nextShow = t + again + 1.4; hit('demo'); }
  });
  return r.stop;
}
