// Preview strip for these samples only. Never copy it into a real site.
{
  const root = document.documentElement, all = { hull: 'Hull', darn: 'Darn', dial: 'Dial' }, me = root.dataset.style;
  const less = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A test bench for motion: it starts on even if the computer asks for less, and says so.
  root.dataset.motion = 'on';
  const start = () => {
    if (self !== top) return;
    const bar = document.createElement('nav');
    bar.id = 'bench'; bar.ariaLabel = 'Brand preview';
    bar.innerHTML = `<style>
#bench { position: fixed; z-index: 99; left: 50%; bottom: 10px; translate: -50%; display: flex; align-items: center; background: #fff; color: #111; font: 600 15px/1 system-ui, sans-serif; box-shadow: 0 3px 14px rgb(0 0 0/.35); max-width: calc(100vw - 16px); }
#bench :is(a, button) { min-height: 44px; padding: 0 14px; display: grid; place-items: center; border: 0; background: none; color: inherit; font: inherit; text-decoration: none; cursor: pointer; white-space: nowrap; }
#bench :is(a, button):hover { background: #e6e6e6; } #bench [aria-current] { background: #111 !important; color: #fff; }
#bench :focus-visible { outline: 3px solid #0a58ff; outline-offset: -3px; }
@media (max-width: 560px) { #bench { font-size: 14px; } #bench :is(a, button) { padding: 0 9px; } #bench .wide { display: none; } }</style>
<a class="wide" href="./">All brands</a>${Object.entries(all).map(([k, v]) => `<a href="${k}.html"${k === me ? ' aria-current="page"' : ''}>${v}</a>`).join('')}
<button type="button" id="b-move"></button><button type="button" id="b-copy">Copy prompt</button>`;
    document.body.append(bar);
    const move = bar.querySelector('#b-move'), copy = bar.querySelector('#b-copy');
    const label = () => { move.textContent = root.dataset.motion === 'on' ? 'Stop motion' : 'Start motion'; };
    if (less) move.title = 'Your computer asks for less motion. It is switched on here so you can test.';
    move.onclick = () => { root.dataset.motion = root.dataset.motion === 'on' ? 'off' : 'on'; label(); };
    label();
    copy.onclick = async () => {
      const here = new URL('.', location.href).href, up = new URL('..', location.href).href;
      const used = [...new Set([...document.querySelectorAll('[data-c]')].map(e => e.dataset.c))];
      const text = `Build this page in the ${all[me]} brand: <which page, and what it is for>

1. Read ${here}${me}.css first. The comment at the top holds the rules for layout, movement and words. Follow them.
2. Copy these files unchanged. Keep c/ and brands/ next to each other:
   brands/: ${here}${me}.css  ${here}start.js  and the fonts named in the first lines of ${me}.css, from ${here}fonts/
   c/: ${up}c/play.js  ${used.map(c => `${up}c/${c}.js`).join('  ')}
3. Use ${here}${me}.html as the worked example of the markup. Leave out its bench.js line.
4. Write for my site. Never keep the sample's business, names, prices or drawings.`;
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Copy blocked'; console.log(text); }
      setTimeout(() => { copy.textContent = 'Copy prompt'; }, 1800);
    };
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
}
