import { calm } from '../c/play.js';
import { all, brands, recipe, rules, reset } from './catalog.js';

const app = document.getElementById('app'), root = document.documentElement, told = document.getElementById('say');
const base = location.origin + location.pathname.replace(/[^/]*$/, '');
const kinds = ['', ...new Set(all.map(c => c.kind))];
const start = new URLSearchParams(location.search);
let stops = [], filter = { kind: '', words: '' };
// Filters can be shared or bookmarked: ?kind=Reveals&q=peel (old ?job= links still work)
const asked = start.get('kind') ?? start.get('job') ?? '';
if (kinds.includes(asked)) filter.kind = asked;
filter.words = start.get('q') ?? '';

const paint = (el, c) => {
  const [bg, ink, accent] = c.colors;
  el.style.cssText += `;--bg:${bg};--ink:${ink};--accent:${accent};`;
};
// Returns a stop function at once, even though the component's file may still be loading.
function mount(stage, c) {
  const el = document.createElement(c.tag ?? 'div');
  el.className = `d-${c.id}`;
  el.style.color = 'var(--ink)';
  el.innerHTML = c.html(c.text);
  stage.replaceChildren(el);
  let stop = null, dead = false;
  import(`../c/${c.id}.js`).then(m => { if (!dead) stop = m.default(el, c.opts); });
  return () => { dead = true; stop?.(); };
}

const brandsHtml = `<section class="brands" aria-labelledby="brands-h">
<div class="brands-head"><h2 id="brands-h">Brands</h2><p>Whole pages built from these components.</p><a href="brands/">All brands</a></div>
<div class="brand-row">${brands.map(b => `<a class="brand-card" href="brands/${b.id}.html" style="--c:${b.bg};--t:${b.ink}"><iframe src="brands/${b.id}.html" title="" tabindex="-1" aria-hidden="true" loading="lazy"></iframe><span><b>${b.name}</b>${b.line}</span></a>`).join('')}</div>
</section>`;

const wordsOf = c => `${c.name} ${c.verb} ${c.use} ${c.kind} ${c.skip} ${c.find ?? ''}`.toLowerCase();

function wall() {
  root.style.cssText = ''; document.title = 'Roughhouse';
  app.className = 'home';
  const groups = kinds.filter(Boolean);
  app.innerHTML = `<div class="tools"><input id="find" type="search" placeholder="Find one, try hero" aria-label="Find a component">
<div class="jobs" role="group" aria-label="Category">${kinds.map(j => { const n = j ? all.filter(c => c.kind === j).length : all.length; return `<button type="button" data-kind="${j}" aria-label="${j || 'All'}, ${n} components">${j || 'All'} <span class="n">${n}</span></button>`; }).join('')}</div>
<button class="btn" id="choose" type="button">Copy: let my AI choose</button></div>
<p id="count" role="status"></p>
${brandsHtml}
<p id="none" hidden>Nothing matches. <button class="btn" id="clear" type="button">Clear filters</button></p>
<div class="library">${groups.map(kind => {
  const list = all.filter(c => c.kind === kind);
  return `<section class="group" data-group="${kind}"><div class="group-head"><h2>${kind}</h2><span class="group-n">${list.length}</span></div><div class="wall">${list.map((c, i) => {
    const gi = all.indexOf(c);
    return `<article class="tile" data-id="${c.id}" style="--w:${c.w};--n:${Math.min(gi, 8)}"><div class="stage"></div><a class="cap" href="#${c.id}"${c.dark ? ` style="color:${c.dark}"` : ''}><b>${c.name}</b><span>${c.verb}</span><em>Open</em></a></article>`;
  }).join('')}</div></section>`;
}).join('')}</div>`;
  const find = app.querySelector('#find');
  // Paint tiles (needs catalog color values) then start when they come near the screen.
  for (const t of app.querySelectorAll('.tile')) paint(t, all.find(c => c.id === t.dataset.id));
  // Tiles start when they come near the screen; off-screen ones pause themselves.
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); stops.push(mount(e.target.firstChild, all.find(c => c.id === e.target.dataset.id))); } }), { rootMargin: '400px' });
  for (const t of app.querySelectorAll('.tile')) near.observe(t);
  stops = [() => near.disconnect()];
  const sift = () => {
    const words = filter.words.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let left = 0;
    for (const t of app.querySelectorAll('.tile')) {
      const c = all.find(x => x.id === t.dataset.id), hay = wordsOf(c);
      const ok = (!filter.kind || c.kind === filter.kind) && words.every(w => hay.includes(w));
      t.hidden = !ok; left += ok;
    }
    for (const g of app.querySelectorAll('.group')) g.hidden = !g.querySelector('.tile:not([hidden])');
    app.querySelector('#none').hidden = left > 0;
    app.querySelector('#count').textContent = filter.kind || words.length ? `Showing ${left} of ${all.length}` : `All ${all.length} components, live`;
    app.querySelectorAll('[data-kind]').forEach(b => { b.ariaPressed = String(b.dataset.kind === filter.kind); });
    const p = new URLSearchParams();
    if (filter.kind) p.set('kind', filter.kind);
    if (filter.words.trim()) p.set('q', filter.words.trim());
    const qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  };
  find.value = filter.words;
  find.oninput = () => { filter.words = find.value; sift(); };
  find.onkeydown = e => { if (e.key === 'Escape' && find.value) { find.value = ''; filter.words = ''; sift(); e.preventDefault(); } };
  app.querySelector('.jobs').onclick = e => { if (e.target.closest('[data-kind]')) { filter.kind = e.target.closest('[data-kind]').dataset.kind; sift(); } };
  app.querySelector('#clear').onclick = () => { filter = { kind: '', words: '' }; find.value = ''; sift(); find.focus(); };
  copyFrom(app.querySelector('#choose'), () => `Read ${base}c/index.md. It lists ${all.length} animated components by category (headlines, controls, lists & data, reveals), each with when to use it and when not to.
Pick at most two that suit: <page or section>
Tell me which and why, then add them the way the file says.`);
  sift();
}

function copyFrom(button, get, fallback) {
  const label = button.textContent;
  button.onclick = async () => {
    try { await navigator.clipboard.writeText(get()); button.textContent = 'Copied'; }
    catch { if (fallback) getSelection().selectAllChildren(fallback); button.textContent = fallback ? 'Selected, now press Cmd+C' : 'Copying is blocked here'; }
    setTimeout(() => { button.textContent = label; }, 1800);
  };
}

const prompt = c => `Add the ${c.name} component to: <page or section>

${recipe(c, base)}

${rules}
Good for ${c.use}. Tell me instead of adding it if ${c.skip}.`;

function one(c) {
  root.style.cssText = ''; paint(root, c); if (c.dark) root.style.setProperty('--ink', c.dark);
  document.title = `${c.name} | Roughhouse`;
  app.className = 'one';
  const i = all.indexOf(c), next = all[(i + 1) % all.length], prev = all.at(i - 1);
  const used = brands.filter(b => b.uses.includes(c.id));
  app.innerHTML = `<div class="stage"></div>
<section class="info">
  <div><p class="eyebrow">${c.kind}</p><h1 tabindex="-1">${c.name}</h1><p><b>${c.verb}.</b></p><p>Good for ${c.use}.</p><p>Skip it if ${c.skip}.</p>${used.length ? `<p class="used">Used in: ${used.map(b => `<a href="brands/${b.id}.html">${b.name}</a>`).join(', ')}</p>` : ''}</div>
  <div><div class="sub"><h2>Change it</h2><button class="btn reset" type="button">Reset</button></div><div class="controls"></div>
    <h2>Give it to your AI</h2><pre></pre><button class="btn copy" type="button">Copy prompt</button>
    <nav class="next" aria-label="Other components"><a href="#${prev.id}">Back to ${prev.name}</a><a href="#${next.id}">Next: ${next.name}</a></nav></div>
</section>`;
  const stage = app.querySelector('.stage'), pre = app.querySelector('pre'), copy = app.querySelector('.copy');
  const draw = () => {
    stops.forEach(f => f());
    paint(stage, c);
    stops = [mount(stage, c)];
    pre.textContent = prompt(c);
  };
  const colors = ['Background', 'Text', 'Accent'].map((label, k) => ({ key: k, label, type: 'color', in: c.colors }));
  app.querySelector('.controls').append(...[...c.controls, ...colors].map(d => {
    const store = d.in ?? (d.key in c.text ? c.text : c.opts);
    const label = document.createElement('label'), name = document.createElement('span'), input = document.createElement('input');
    const say = () => { name.textContent = d.type === 'range' ? `${d.label}: ${store[d.key]}` : d.label; };
    Object.assign(input, { type: d.type, min: d.min ?? '', max: d.max ?? '', step: d.step ?? '' });
    if (d.type === 'text') input.maxLength = 120;
    if (d.type === 'checkbox') { input.checked = store[d.key]; label.className = 'tick'; } else input.value = store[d.key];
    input.oninput = () => {
      if (d.type === 'text' && !d.key.endsWith('fix') && !input.value.replace(/[\s,/]/g, '')) return; // nothing to show
      store[d.key] = d.type === 'checkbox' ? input.checked : d.type === 'range' ? Number(input.value) : input.value;
      if (d.in) { root.style.setProperty(['--bg', '--ink', '--accent'][d.key], input.value); if (d.key < 2) c.dark = undefined; if (d.key === 0) root.style.setProperty('--ink', c.colors[1]); }
      say(); draw();
    };
    say(); label.append(name, input);
    return label;
  }));
  copyFrom(copy, () => pre.textContent, pre);
  // Put the sample back the way it was when the page opened, then redraw the controls to match.
  app.querySelector('.reset').onclick = () => { stops.forEach(f => f()); reset(c); one(c); app.querySelector('.reset').focus({ preventScroll: true }); told.textContent = `${c.name} reset to its original sample.`; };
  stops = [];
  draw();
}

let shown = null, lastOne = null, firstRun = true;
function route() {
  const c = all.find(x => '#' + x.id === location.hash) ?? null;
  const stageOf = x => x && (app.className === 'one' ? app.querySelector('.stage') : app.querySelector(`[data-id=${x.id}]`));
  const swap = () => {
    stops.forEach(f => f()); c ? one(c) : wall(); shown = c; scrollTo(0, c ? 0 : back);
    // Say where we are and put keyboard focus there, so the hash change is not a silent swap.
    const first = firstRun; firstRun = false;
    if (c && !first) { lastOne = c.id; app.querySelector('h1')?.focus({ preventScroll: true }); told.textContent = `${c.name} component: ${c.verb}.`; }
    if (!c && !first) { const cap = (lastOne && app.querySelector(`[data-id="${lastOne}"]:not([hidden]) .cap`)) || app.querySelector('.tile:not([hidden]) .cap'); cap?.focus({ preventScroll: true }); told.textContent = `All ${all.length} components.`; }
  };
  const hero = c ?? shown, wasOne = !!shown;
  if (!wasOne) back = scrollY;
  if (!document.startViewTransition || calm() || root.dataset.motion === 'off' || !app.children.length) return swap();
  const old = wasOne === !c || !wasOne ? stageOf(hero) : null;
  if (old) old.style.viewTransitionName = 'hero';
  const vt = document.startViewTransition(() => { swap(); const now = stageOf(hero); if (now) now.style.viewTransitionName = 'hero'; });
  vt.finished.finally(() => { const now = stageOf(hero); if (now) now.style.viewTransitionName = ''; });
}
let back = 0;

const motion = document.getElementById('motion'), less = matchMedia('(prefers-reduced-motion: reduce)');
// This is a test bench for motion, so it starts on even if the computer asks for less, and says so. A choice to stop it is remembered.
const setMotion = on => {
  root.dataset.motion = on ? 'on' : 'off';
  motion.textContent = on ? 'Stop motion' : 'Start motion';
  document.getElementById('calm').hidden = !(on && less.matches);
};
let saved = null; try { saved = localStorage.getItem('anim-motion'); } catch {}
setMotion(saved !== 'off');
motion.onclick = () => { const on = root.dataset.motion !== 'on'; setMotion(on); try { localStorage.setItem('anim-motion', on ? 'on' : 'off'); } catch {} };

// Press / on the gallery to jump to the search box.
addEventListener('keydown', e => {
  if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
  const find = document.getElementById('find');
  if (!find) return;
  const t = e.target;
  if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  e.preventDefault(); find.focus(); find.select();
});

document.getElementById('logo').innerHTML = [...'Roughhouse'].map((ch, i) => `<i style="--i:${i}" aria-hidden="true">${ch}</i>`).join('');
await document.fonts.load('900 20px Anybody');
addEventListener('hashchange', route);
route();
