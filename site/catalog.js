// Every component: what it is for, its sample content and its controls. After a change run: npm run index
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lines = s => esc(s).split('/').map(x => x.trim()).join('<br>');
const text = (key, label) => ({ key, label, type: 'text' });
const range = (key, label, min, max, step = 1) => ({ key, label, min, max, step, type: 'range' });

const items = s => s.words.split(',').filter(w => w.trim()).map(w => `<li>${esc(w.trim())}</li>`).join('');
const sound = { key: 'sound', label: 'Sound', type: 'checkbox' };

// `kind` matches the buckets you'd see in a component library (heroes, controls, lists, reveals).
// `text` controls fill the markup. Every other control is an option of the component itself.
export const all = [
  { id: 'slice', find: 'hero banner image title break cut split', name: 'Slice', verb: 'Swipe through it', kind: 'Headlines', w: 620, colors: ['#ff4f2e', '#1d0a3a', '#1d0a3a'],
    use: 'one big headline or image people should not scroll past', skip: 'the text is long, or the page already uses it once',
    text: { words: 'Fresh cut' }, opts: { gap: 16, heal: 1.4 },
    controls: [text('words', 'Words'), range('gap', 'Gap', 4, 50), range('heal', 'Seconds before it heals', .3, 5, .1)],
    html: s => esc(s.words) },
  { id: 'wheel', find: 'menu nav navigation picker spinner roulette random', name: 'Wheel', verb: 'Drag or flick it', kind: 'Controls', w: 430, colors: ['#f4f1ff', '#231a4d', '#d5202a'],
    use: 'choosing one of 4 to 16 short options', skip: 'people need to compare the options side by side', fires: ['pick', 'the chosen text'],
    text: { words: 'Ramen, Tacos, Pierogi, Dosa, Pho, Pizza, Laksa, Falafel' }, opts: { friction: .9 },
    controls: [text('words', 'Options, split by commas'), range('friction', 'Friction', .2, 3, .1)],
    tag: 'ul', html: items },
  { id: 'squeeze', find: 'hero giant display stretch fill big', name: 'Squeeze', verb: 'Move across the letters', kind: 'Headlines', w: 430, colors: ['#ffc400', '#17130f', '#17130f'],
    use: 'a short word or two that should fill a whole area', skip: 'the words must be read quickly, or have more than about 8 letters a line',
    text: { words: 'More / room' }, opts: { strength: 5, spread: .2, gap: 6 },
    controls: [text('words', 'Words, / for a new line'), range('strength', 'Strength', 0, 14, .5), range('spread', 'Spread', .05, .6, .01), range('gap', 'Gap', 0, 24)],
    html: s => lines(s.words.toUpperCase()) },
  { id: 'flipdots', find: 'board departure status clock time display sign led', name: 'Flip dots', verb: 'Brush it, then click', kind: 'Headlines', w: 430, colors: ['#141414', '#ffffff', '#ffffff'],
    use: 'a few short words that take turns, such as a status or next stop', skip: 'a word is over about 10 letters, or uses anything beyond A to Z and 0 to 9',
    text: { words: 'Hello, 21:45, Go home' }, opts: { hold: 2.6, brush: 2.4, off: '#333333' },
    controls: [text('words', 'Words, split by commas'), range('hold', 'Seconds per word', 1, 8, .2), range('brush', 'Brush size', 1, 8, .2), { key: 'off', label: 'Unlit discs', type: 'color' }],
    html: s => esc(s.words) },
  { id: 'cloth', find: 'fabric flag banner sale announcement wind', name: 'Cloth', verb: 'Grab it and yank', kind: 'Headlines', w: 560, colors: ['#ffb3d0', '#fff6e6', '#1f3dff'],
    use: 'one announcement, sale or event name', skip: 'the space is small, or people need to copy the text',
    text: { words: 'Wash / day' }, opts: { wind: 1, gravity: 1 },
    controls: [text('words', 'Words, / for a new line'), range('wind', 'Wind', 0, 4, .1), range('gravity', 'Gravity', .1, 3, .1)],
    html: s => lines(s.words), dark: '#3a0b22' },
  { id: 'peel', find: 'sticker reveal surprise before after flip corner offer', name: 'Peel', verb: 'Pull any corner', kind: 'Reveals', w: 430, colors: ['#7fd4c1', '#0c2f2a', '#ff7a4d'],
    use: 'a before and after, an offer or an answer to reveal', skip: 'what is underneath is something everyone must see',
    text: { front: 'Peel / me', under: 'Oh, / hi' }, opts: { back: '#fffaf0', restick: 2 },
    controls: [text('front', 'On top'), text('under', 'Underneath'), { key: 'back', label: 'Back of the sticker', type: 'color' }, range('restick', 'Seconds before it returns', .5, 6, .1)],
    html: s => `<div class="front">${lines(s.front)}</div><div class="behind">${lines(s.under)}</div>` },
  { id: 'keys', find: 'keyboard typing type press letters', name: 'Keys', verb: 'Type or run across them', kind: 'Headlines', w: 560, colors: ['#2b3a67', '#22180f', '#f4e8d0'], dark: '#eef1ff',
    use: 'a short phrase about typing, making or shortcuts', skip: 'the phrase is over about 16 letters',
    text: { words: 'Press any key' }, opts: { travel: .16, speed: .16, sound: false },
    controls: [text('words', 'Words'), range('speed', 'Seconds between keys', .04, .6, .02), sound],
    html: s => esc(s.words) },
  { id: 'sand', find: 'dig grains particles hero beach', name: 'Sand', verb: 'Dig through it', kind: 'Headlines', w: 560, colors: ['#5b2a86', '#ffd9a0', '#ff8a3d'],
    use: 'one or two short words in a hero or on an empty page', skip: 'the words must stay readable at every moment',
    text: { words: 'Dig / here' }, opts: { grain: 4, brush: 5, rebuild: 3.5 },
    controls: [text('words', 'Words, / for a new line'), range('grain', 'Grain size', 2, 10), range('brush', 'Brush size', 1, 16), range('rebuild', 'Seconds before it rebuilds', 1, 10, .5)],
    html: s => lines(s.words) },
  { id: 'zip', find: 'zipper reveal open jacket fly', name: 'Zip', verb: 'Pull the slider', kind: 'Reveals', w: 430, colors: ['#f7d6e0', '#1c1c2b', '#2f7d5b'],
    use: 'something new to unveil, such as a collection or a date', skip: 'what is inside is something everyone must see',
    text: { words: 'New / coats' }, opts: { teeth: 6 },
    controls: [text('words', 'Inside'), range('teeth', 'Tooth size', 3, 14)],
    html: s => `<div class="inside">${lines(s.words)}</div>` },
  { id: 'tear', find: 'ticket stub rip perforation admit event', name: 'Tear', verb: 'Rip off the stub', kind: 'Controls', w: 500, colors: ['#3b1fa8', '#1a0d4f', '#ffe14d'],
    use: 'one main action, such as claiming a ticket or a code', skip: 'people repeat the action often', fires: ['tear'],
    text: { title: 'Night train', note: 'Platform 4, 23:10', stub: 'Admit one' }, opts: { tooth: 9, again: 1.3 },
    controls: [text('title', 'Title'), text('note', 'Small print'), text('stub', 'Stub'), range('tooth', 'Raggedness', 3, 18), range('again', 'Seconds until a new ticket', 1, 5, .1)],
    html: s => `<div><strong>${esc(s.title)}</strong><span>${esc(s.note)}</span></div><button type="button">${esc(s.stub)}</button>`, dark: '#f3efff' },
  { id: 'marbles', find: 'tags chips topics skills pills keywords bubbles', name: 'Marbles', verb: 'Throw them around', kind: 'Lists & data', w: 560, colors: ['#ffe9c9', '#0f3d3e', '#ef5b2a'],
    use: '6 to 16 short tags, such as skills or topics', skip: 'the order of the items matters',
    text: { words: 'Jazz, Funk, Soul, Dub, Bossa nova, House, Folk, Punk, Techno, Blues, Ska' }, opts: { bounce: .45, gravity: 1, size: 1 },
    controls: [text('words', 'Tags, split by commas'), range('bounce', 'Bounce', 0, .95, .05), range('gravity', 'Gravity', 0, 3, .1), range('size', 'Size', .4, 1.4, .1)],
    tag: 'ul', html: items },
  { id: 'iris', find: 'eye camera lens aperture photo reveal peek', name: 'Iris', verb: 'Look around, then hold', kind: 'Reveals', w: 430, colors: ['#d9f24f', '#14210f', '#26324d'],
    use: 'a photo or line worth a closer look', skip: 'people need to read the whole content at once',
    text: { words: 'Look / closer' }, opts: { blades: 9, size: .26 },
    controls: [text('words', 'Behind the blades'), range('blades', 'Blades', 4, 18), range('size', 'Opening', 0, .6, .01)],
    html: s => `<div class="inside">${lines(s.words)}</div>` },
  { id: 'strings', find: 'list rows table menu hover guitar pluck tune', name: 'Strings', verb: 'Strum across the lines', kind: 'Lists & data', w: 560, colors: ['#0a4a3a', '#ffe9f1', '#ff8fba'],
    use: 'any list with dividers, such as a menu, a set list or opening hours', skip: 'there are fewer than 3 rows',
    text: { words: 'Monday: 7 to 4, Tuesday: 7 to 4, Wednesday: closed, Thursday: 7 to 6, Friday: 7 till late' }, opts: { pull: 34, ring: 2.6, sound: false },
    controls: [text('words', 'Rows, split by commas. A colon makes two columns'), range('pull', 'Stretch', 8, 80), range('ring', 'How fast it settles', .5, 8, .1), sound],
    tag: 'ul', html: s => s.words.split(',').filter(w => w.trim()).map(w => `<li>${w.split(':').map(x => `<span>${esc(x.trim())}</span>`).join('')}</li>`).join('') },
  { id: 'cradle', find: 'newton balls pendulum steps numbers swing', name: 'Cradle', verb: 'Pull a ball and let go', kind: 'Lists & data', w: 500, colors: ['#cfe8ff', '#10243f', '#e23d54'],
    use: '4 to 7 very short items, such as steps, years or numbers', skip: 'an item is longer than about 5 letters',
    text: { words: '1, 2, 3, 4, 5' }, opts: { damping: .12, sound: false },
    controls: [text('words', 'Balls, split by commas'), range('damping', 'Damping', 0, 1.5, .02), sound],
    tag: 'ul', html: items },
  { id: 'cord', find: 'lamp light switch pull toggle dark', name: 'Cord', verb: 'Tug the cord', kind: 'Controls', w: 430, colors: ['#1b1b3a', '#f6f1e4', '#ffd84d'],
    use: 'a switch between two states, such as light and dark', skip: 'there are more than two states', fires: ['toggle', 'true or false'],
    text: { words: 'Good / night' }, opts: { on: true, sound: false },
    controls: [text('words', 'Under the lamp'), { key: 'on', label: 'Start switched on', type: 'checkbox' }, sound],
    html: s => `<div>${lines(s.words)}</div>` },
  { id: 'domino', find: 'knock steps chain reaction fall tip', name: 'Domino', verb: 'Tip one over', kind: 'Headlines', w: 620, colors: ['#ff9d5c', '#2a1036', '#2a1036'],
    use: 'one word of 4 to 9 letters about causes, steps or momentum', skip: 'the word is over about 10 letters',
    text: { words: 'Knock on' }, opts: { pause: 1.4, sound: false },
    controls: [text('words', 'Word'), range('pause', 'Seconds lying down', .2, 5, .1), sound],
    html: s => esc(s.words) },
  { id: 'puddle', find: 'water ripple wave calm background band pond', name: 'Puddle', verb: 'Stir the water', kind: 'Headlines', w: 560, colors: ['#0b6e8f', '#eafcff', '#0b6e8f'],
    use: 'a calm headline, or a wide band between two sections', skip: 'the page already has another moving background',
    text: { words: 'Come on in' }, opts: { depth: 1, calmness: .985 },
    controls: [text('words', 'Words, / for a new line'), range('depth', 'Depth', .2, 3, .1), range('calmness', 'How long ripples last', .9, .998, .002)],
    html: s => lines(s.words) },
  { id: 'dice', find: 'random roll chance pick die gamble', name: 'Dice', verb: 'Click to throw it', kind: 'Controls', w: 430, colors: ['#f2b8c6', '#3a0d1e', '#fff8ee'],
    use: 'letting chance pick one of up to 6 short options', skip: 'people should pick for themselves', fires: ['roll', 'the option it landed on'],
    text: { words: 'Cook, Order in, Eat out, Leftovers, Toast, Skip it' }, opts: { sound: false },
    controls: [text('words', 'Up to 6 options, split by commas'), sound],
    tag: 'ul', html: s => items({ words: s.words.split(',').filter(w => w.trim()).slice(0, 6).join() }) },
  { id: 'balance', find: 'scales weigh compare versus vs chart', name: 'Balance', verb: 'Push one side down', kind: 'Lists & data', w: 500, colors: ['#e4dfd3', '#22333b', '#c8553d'],
    use: 'two amounts in the same unit, where one outweighs the other', skip: 'there are more than two amounts, or the units differ',
    text: { left: 'Meetings', right: 'Work', a: 31, b: 9 }, opts: { swing: 1 },
    controls: [text('left', 'Left'), range('a', 'Left amount', 0, 100), text('right', 'Right'), range('b', 'Right amount', 0, 100)],
    html: s => `<div data-weight="${s.a}">${esc(s.left)}<br>${s.a} h</div><div data-weight="${s.b}">${esc(s.right)}<br>${s.b} h</div>` },
  { id: 'bubblewrap', find: 'pop bubbles reward stress sheet wrap', name: 'Bubble wrap', verb: 'Pop them all', kind: 'Reveals', w: 430, colors: ['#ff6fae', '#4a0428', '#ffe3ef'],
    use: 'a small reward, a wait or an empty state', skip: 'the message underneath is urgent', fires: ['popped'],
    text: { words: 'All / gone' }, opts: { size: 52, refill: 1.5, sound: false },
    controls: [text('words', 'Underneath'), range('size', 'Bubble size', 24, 110), range('refill', 'Seconds before a new sheet', .5, 6, .1), sound],
    html: s => lines(s.words) },
  { id: 'map', find: 'fold brochure accordion panels itinerary', name: 'Map', verb: 'Drag it open and shut', kind: 'Lists & data', w: 620, colors: ['#3f7d4e', '#17301d', '#f3f0dc'], dark: '#f3f0dc',
    use: '3 to 6 steps or places in a fixed order', skip: 'a panel needs more than a few words',
    text: { words: 'Harbour, Old town, Hill, Beach' }, opts: { closed: 76 },
    controls: [text('words', 'Panels, split by commas'), range('closed', 'Fold angle', 40, 88)],
    html: s => s.words.split(',').filter(w => w.trim()).map((w, i) => `<div><b>${i + 1}</b>${esc(w.trim())}</div>`).join('') },
  { id: 'fridge', find: 'magnets letters tiles scramble', name: 'Fridge', verb: 'Drag and throw the letters', kind: 'Headlines', w: 560, colors: ['#f4f7f7', '#0077b6', '#e63946'],
    use: 'a playful headline or a page-not-found message', skip: 'the text is over about 20 letters',
    text: { words: 'Buy more milk' }, opts: { tidy: 4, tilt: 9 },
    controls: [text('words', 'Words'), range('tidy', 'Seconds before it tidies up', .5, 15, .5), range('tilt', 'Crookedness', 0, 30)],
    html: s => esc(s.words) },
  { id: 'jelly', find: 'button cta call to action wobble squish', name: 'Jelly', verb: 'Poke it, pull it', kind: 'Controls', w: 430, colors: ['#b8e0a8', '#ffffff', '#c2185b'], dark: '#1d3a12',
    use: 'the one button that matters most on a page', skip: 'there are several buttons in a row',
    text: { words: 'Join in' }, opts: { wobble: 1 },
    controls: [text('words', 'Button'), range('wobble', 'Wobble', .2, 3, .1)],
    html: s => `<button type="button">${esc(s.words)}</button>` },
  { id: 'tightrope', find: 'slider range input number budget walk rope', name: 'Tightrope', verb: 'Roll the ball', kind: 'Controls', w: 560, colors: ['#ffd9c2', '#3d1f5c', '#6a3fd1'],
    use: 'picking a rough number, such as a budget or a group size', skip: 'people must enter an exact number',
    text: { label: 'Guests', min: 1, max: 60, value: 24 }, opts: { sag: .5, prefix: '', suffix: '' },
    controls: [text('label', 'Label'), range('max', 'Highest number', 5, 500, 5), range('sag', 'Slack', 0, 1, .05), text('prefix', 'Before the number'), text('suffix', 'After the number')],
    html: s => `<input type="range" aria-label="${esc(s.label)}" min="${s.min}" max="${s.max}" value="${Math.min(s.value, s.max)}">` },
  { id: 'scratch', find: 'foil reveal prize code coupon win uncover hidden', name: 'Scratch', verb: 'Scratch the foil off', kind: 'Reveals', w: 430, colors: ['#20303d', '#f6f1e4', '#ffcf5c'],
    use: 'a code, prize or surprise people should uncover themselves', skip: 'the message must be read straight away', fires: ['scratch'],
    text: { words: '10% / off' }, opts: { brush: 46, again: 4 },
    controls: [text('words', 'Under the foil, / for a new line'), range('brush', 'Brush size', 16, 90), range('again', 'Seconds before a new foil', 1, 10, .5)],
    html: s => `<div>${lines(s.words)}</div>` },
  { id: 'stamp', find: 'approve confirmed booked sold seal mark rubber ink', name: 'Stamp', verb: 'Stamp it down', kind: 'Controls', w: 430, colors: ['#f5efe2', '#1f2a33', '#c8322b'],
    use: 'confirming one action, such as booking, sending or approving', skip: 'the action can be undone, or happens again and again', fires: ['stamp'],
    text: { words: 'Booked' }, opts: { again: 3, sound: false },
    controls: [text('words', 'Words on the stamp'), range('again', 'Seconds the ink stays', .5, 8, .5), sound],
    html: s => `<button type="button">${esc(s.words)}</button>` },
  { id: 'deck', find: 'cards swipe stack carousel slides testimonial flip shuffle', name: 'Deck', verb: 'Flick the cards', kind: 'Reveals', w: 430, colors: ['#f3e8d8', '#231a12', '#d9542b'],
    use: 'a short stack of cards, such as steps, tips or testimonials, read one at a time', skip: 'there are more than about 8 cards, or people need to compare them side by side', fires: ['deal', 'the text of the card now on top'],
    text: { words: 'Pick a card, Read it twice, Pass it on, Start again' }, opts: { tilt: 4 },
    controls: [text('words', 'Cards, split by commas'), range('tilt', 'Fan tilt', 0, 12, .5)],
    tag: 'ul', html: items },
];

/** Whole brands built from the components. Each entry is a page in brands/. */
export const brands = [
  { id: 'hull', name: 'Hull', line: 'Scroll down a ship', bg: '#14211d', ink: '#fff', uses: ['flipdots', 'tear'] },
  { id: 'darn', name: 'Darn', line: 'Sew your way sideways', bg: '#1c1633', ink: '#fff', uses: ['slice', 'cloth', 'peel'] },
  { id: 'dial', name: 'Dial', line: 'Turn a wheel, one screen', bg: '#a30d22', ink: '#ffe0ec', uses: ['wheel', 'squeeze', 'strings', 'peel'] },
];

// What each component looked like before anyone played with it, so "Reset" can put it back.
const original = new Map(all.map(c => [c.id, JSON.parse(JSON.stringify({ text: c.text, opts: c.opts, colors: c.colors, dark: c.dark ?? null }))]));
export function reset(c) {
  const d = original.get(c.id);
  for (const k of ['text', 'opts']) { for (const key in c[k]) delete c[k][key]; Object.assign(c[k], structuredClone(d[k])); }
  c.colors.splice(0, c.colors.length, ...d.colors);
  if (d.dark === null) delete c.dark; else c.dark = d.dark;
}

/** How an AI adds one component. `base` is the address of the folder that holds c/. */
export const recipe = (c, base) => `Copy ${base}c/${c.id}.js and ${base}c/play.js into the project, side by side, unchanged.
Markup: <${c.tag ?? 'div'}>${c.html(c.text)}</${c.tag ?? 'div'}>
Start: import ${c.id} from './${c.id}.js'; const stop = ${c.id}(element, ${JSON.stringify(c.opts)});${c.fires ? `
Event: '${c.fires[0]}' on the element, once the visitor has done it${c.fires[1] ? `. event.detail is ${c.fires[1]}` : ''}.` : ''}`;
export const rules = `Call stop() when the element is removed. Give the element a size.
Left alone, a component plays by itself to show what it does. Put data-demo="off" on the element to prevent that, and always when the page acts on its event.
Font and text colour come from the page. Set --accent and --bg on the element to the site's own colours.
Use real words from the page, never the sample text.`;
