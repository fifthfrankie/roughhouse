import { calm } from '../c/play.js';
import logo from './logo.js';
import { all, recipe, rules } from './catalog.js';

const app = document.getElementById('app'), root = document.documentElement;
const base = location.origin + location.pathname.replace(/[^/]*$/, '');
let stops = [], filter = { job: '', words: '' };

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

function wall() {
  root.style.cssText = ''; document.title = 'Roughhouse';
  app.className = 'home';
  app.innerHTML = `<div class="tools"><input id="find" type="search" placeholder="Find one" aria-label="Find a component">
<div class="jobs" role="group" aria-label="What it is for">${['', ...new Set(all.map(c => c.job))].map(j => `<button type="button" data-job="${j}">${j || 'All ' + all.length}</button>`).join('')}</div>
<button class="btn" id="choose" type="button">Copy: let my AI choose</button></div><p id="none" hidden>Nothing matches. Try a shorter word.</p><div class="wall"></div>`;
  const grid = app.querySelector('.wall'), find = app.querySelector('#find');
  // Tiles start when they come near the screen; off-screen ones pause themselves.
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); stops.push(mount(e.target.firstChild, all.find(c => c.id === e.target.dataset.id))); } }), { rootMargin: '400px' });
  grid.append(...all.map((c, i) => {
    const t = document.createElement('article');
    t.className = 'tile'; t.dataset.id = c.id; paint(t, c);
    t.style.setProperty('--w', c.w); t.style.setProperty('--n', Math.min(i, 8));
    t.innerHTML = `<div class="stage"></div><a class="cap" href="#${c.id}"${c.dark ? ` style="color:${c.dark}"` : ''}><b>${c.name}</b><span>${c.verb}</span><em>Open</em></a>`;
    near.observe(t);
    return t;
  }));
  stops = [() => near.disconnect()];
  const sift = () => {
    const q = filter.words.trim().toLowerCase();
    let left = 0;
    for (const t of grid.children) {
      const c = all.find(x => x.id === t.dataset.id), ok = (!filter.job || c.job === filter.job) && `${c.name} ${c.verb} ${c.use} ${c.job}`.toLowerCase().includes(q);
      t.hidden = !ok; left += ok;
    }
    app.querySelector('#none').hidden = left > 0;
    app.querySelectorAll('[data-job]').forEach(b => { b.ariaPressed = String(b.dataset.job === filter.job); });
  };
  find.value = filter.words;
  find.oninput = () => { filter.words = find.value; sift(); };
  app.querySelector('.jobs').onclick = e => { if (e.target.dataset.job !== undefined) { filter.job = e.target.dataset.job; sift(); } };
  copyFrom(app.querySelector('#choose'), () => `Read ${base}c/index.md. It lists ${all.length} animated components, each with when to use it and when not to.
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
  root.style.cssText = ''; paint(root, c); root.style.setProperty('--hit', 'currentColor'); if (c.dark) root.style.setProperty('--ink', c.dark);
  document.title = `${c.name} | Roughhouse`;
  app.className = 'one';
  const i = all.indexOf(c), next = all[(i + 1) % all.length], prev = all.at(i - 1);
  app.innerHTML = `<div class="stage"></div>
<section class="info">
  <div><h1>${c.name}</h1><p><b>${c.verb}.</b></p><p>Good for ${c.use}.</p><p>Skip it if ${c.skip}.</p></div>
  <div><h2>Change it</h2><div class="controls"></div>
    <h2>Give it to your AI</h2><pre></pre><button class="btn" type="button">Copy prompt</button>
    <nav class="next" aria-label="Other components"><a href="#${prev.id}">Back to ${prev.name}</a><a href="#${next.id}">Next: ${next.name}</a></nav></div>
</section>`;
  const stage = app.querySelector('.stage'), pre = app.querySelector('pre'), copy = app.querySelector('.btn');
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
  stops = [];
  draw();
}

let shown = null;
function route() {
  const c = all.find(x => '#' + x.id === location.hash) ?? null;
  const stageOf = x => x && (app.className === 'one' ? app.querySelector('.stage') : app.querySelector(`[data-id=${x.id}]`));
  const swap = () => { stops.forEach(f => f()); c ? one(c) : wall(); shown = c; scrollTo(0, c ? 0 : back); };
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
// This is a test bench for motion, so it starts on even if the computer asks for less, and says so.
const setMotion = on => {
  root.dataset.motion = on ? 'on' : 'off';
  motion.textContent = on ? 'Stop motion' : 'Start motion';
  document.getElementById('calm').hidden = !(on && less.matches);
};
motion.onclick = () => setMotion(root.dataset.motion !== 'on');
setMotion(true);

logo(document.getElementById('logo'), { pin: true });
await document.fonts.load('900 20px Anybody');
addEventListener('hashchange', route);
route();
