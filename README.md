# Roughhouse

**Web components you can grab, rip and throw.** 27 of them, in plain JavaScript, made for an AI to pick and place, so your site doesn't end up looking like everyone else's.

![The gallery: a headline sliced in half, letters that squash each other, a flip-dot board, a cloth banner being yanked, typewriter keys, sand and dominoes, all moving at once](docs/gallery.gif)

- **Physical.** You slice the headline, tug the lamp cord, rip the ticket stub, dig through the sand. No fade-ups, no glass cards.
- **Tiny.** Each component is one file of 2 to 7 KB plus one shared 5 KB file. No packages, no build step, no framework.
- **Cheap for an AI.** One [12 KB index](c/index.md) says when to use each component, when *not* to, and exactly how to add it. The AI never has to read the source.
- **Yours, not ours.** Components take the font and colours of the page they land on.

## Why it exists

Ask an AI to "make this page more interesting" and you usually get the same gradient, the same cards and the same fade-in on scroll. Component galleries help, but an AI has to read a lot of code to use one, and everyone picks the same few effects.

Roughhouse is an experiment in fixing both. Every component is a different physical object with its own behaviour, and every one comes with a reason to leave it out.

## Quick start

You need **Python 3** and a current browser. `npm` is only a shortcut here; there is nothing to install.

```sh
git clone https://github.com/fifthfrankie/roughhouse
cd roughhouse
npm start            # or: python3 serve.py
```

Open <http://localhost:4321>. If that port is busy, choose another: `python3 serve.py 4323`.

| Page | What's there |
|---|---|
| [`/`](http://localhost:4321/) | All 27 components, live. Search, filter by category, or press **Copy: let my AI choose** |
| [`/#slice`](http://localhost:4321/#slice) | One component: change its words, colours and physics, then copy a prompt for your AI |
| [`/brands/`](http://localhost:4321/brands/) | Three whole pages built from the components: Hull, Darn and Dial |
| [`/test/`](http://localhost:4321/test/) | A self-check that runs all 27 in whichever browser you open it in |

![One component's page: a yellow night train ticket on purple, with controls for its text, raggedness and colours](docs/component.png)

## The components

| Category | Components |
|---|---|
| **Headlines** | Slice, Squeeze, Flip dots, Cloth, Keys, Sand, Domino, Puddle, Fridge |
| **Controls** | Wheel, Tear, Cord, Dice, Jelly, Tightrope, Stamp |
| **Reveals** | Peel, Zip, Iris, Bubble wrap, Scratch, Deck |
| **Lists & data** | Marbles, Strings, Cradle, Balance, Map |

## Use one on your site

### With an AI

```
your page  ->  AI reads c/index.md  ->  picks 1 or 2  ->  copies 2 small files  ->  your font, your colours
```

Give your AI coding tool this folder and ask, for example:

> Read c/index.md in the roughhouse folder. Pick at most two components that suit our pricing page. Tell me which and why, then add them the way the file says.

The buttons in the gallery copy prompts like this one with the right addresses filled in.

### By hand

Copy `c/tear.js` and `c/play.js` into your site, side by side. Then:

```html
<style>
  #ticket { width: 420px; height: 160px; font: 700 24px system-ui; }
  #ticket > * { background: gold; padding: 20px; }
</style>

<div id="ticket" data-demo="off">
  <div>Night train</div>
  <button type="button">Admit one</button>
</div>

<script type="module">
  import tear from './tear.js';
  const ticket = document.querySelector('#ticket');
  const stop = tear(ticket, { tooth: 9 });
  ticket.addEventListener('tear', () => console.log('claimed'));
  // stop() puts the element back exactly as it was
</script>
```

Every component works the same way:

1. **Start it:** `const stop = component(element, options)`. The markup and options for each are in [`c/index.md`](c/index.md).
2. **Give the element a size.** Font and text colour come from your page. Set `--accent` and `--bg` on the element to your own colours.
3. **Listen, if it has something to say.** Eight components send an event when the visitor does something: `pick` (Wheel), `roll` (Dice), `toggle` (Cord), `tear`, `stamp`, `scratch`, `deal` (Deck) and `popped` (Bubble wrap).
4. **Stop it** with `stop()` when you remove the element. In React, return it from `useEffect`.

### Settings

| On | Setting | Effect |
|---|---|---|
| the element | `data-demo="off"` | Stops the component playing by itself while nobody touches it. Use it whenever your page acts on the component's event |
| `<html>` | `data-motion="on"` or `"off"` | Overrides the visitor's reduced-motion setting. Leave it out on a real site |

Without `data-motion`, components go calm for visitors whose computer asks for less motion.

## Brands

A brand is a whole page style in one CSS file. The comment at the top of the file holds its rules for layout, movement, colour and words, so an AI can build a new page that matches.

![Three brand pages side by side: Hull, a green ship with a flip-dot board; Darn, a sewing needle crossing a sliced headline; Dial, a red radio station with a wheel for a menu](docs/brands.png)

| Brand | Made-up business | How you move through it | Suits |
|---|---|---|---|
| **Hull** | Night ferry | Scroll down the side of a ship, from sky to keel | Travel, events, timetables |
| **Darn** | Clothes repair shop | Scroll sideways as a needle sews across the page | Makers, food, small shops |
| **Dial** | Radio station | Turn a wheel; everything fits on one screen | Music, studios, portfolios |

Press **Copy prompt** on a brand page to hand it to your AI.

## How it's built

```
c/               the components, one file each, plus the shared play.js
c/index.md       the only file an AI needs to read. Generated: don't edit it by hand
brands/          the three brands: a page and a CSS file each, plus fonts
site/catalog.js  what each component is for, its sample and its controls
site/            the rest of the gallery: app, styles, font, index builder
test/            the browser self-check and the script that runs it
serve.py         local server that tells the browser not to cache
```

`site/catalog.js` is the single source of truth: the gallery, the prompts and `c/index.md` are all made from it. `c/play.js` holds what every component shares, such as pausing off screen, noticing touches and cleaning up. [AGENTS.md](AGENTS.md) explains the design in more depth.

### Add a component

1. Write `c/<id>.js`: a default export that takes `(el, options)` and returns a stop function.
2. Describe it in `site/catalog.js`.
3. Give its demo a size in `site/site.css`, under the class `.d-<id>`.
4. Run `npm run index`, then `npm test`.

### Test

```sh
npm test
```

This needs Node 18 or later (checked with 22) and Chrome. It takes about 10 seconds and checks that `c/index.md` is current and that every component starts, moves by itself, reports only what a visitor does, and cleans up. If Chrome isn't in the usual place, set `CHROME` to its path. The same check runs on GitHub for every push.

### Deploy

The gallery is static files with relative links, so any static host can serve the folder as it is, including from a subfolder. There is no build step.

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page when opening `index.html` directly | Browsers block modules on `file://`. Run `npm start` |
| `Address already in use` | Something else has port 4321. Run `python3 serve.py 4323` |
| `python3` not found on Windows | Try `python serve.py` or `py serve.py` |
| A component shows nothing on your site | Its element has no height. Give it a width and height |
| A component stays still on your site | Your computer asks for less motion. That is intended; add `data-motion="on"` to `<html>` to test |
| No sound | Sound is off by default (`sound: true`), and browsers only allow it after a first click or key press |

## Known limitations

- Tested in Chromium only. Safari and Firefox are unchecked: open `/test/` in them to find out.
- No AI has yet used these on a real production site.
- Many headline components draw their text, so visitors can't select it. Screen readers still get the words.
- Flip dots knows A to Z, 0 to 9 and a little punctuation.
- "Scratch me" on Scratch's foil, and Cord's screen-reader label ("Light"), are fixed English text.
- Needs a browser with `color-mix()` and container queries, so 2023 or later.

## Ideas for later

- Check and fix Safari and Firefox.
- Time a few AI tools using `c/index.md` on real pages, and improve the index from what goes wrong.
- About and pricing pages for the brands.

## Licence and credits

The code is under the [MIT licence](LICENSE): use it, change it and ship it, as long as you keep the notice.

The fonts are not covered by that. They are under the SIL Open Font License 1.1, kept next to them in [`site/anybody-LICENSE.txt`](site/anybody-LICENSE.txt) and [`brands/fonts/LICENSES.txt`](brands/fonts/LICENSES.txt): Anybody, Big Shoulders Stencil, Overpass, Bagel Fat One, Karla, Rozha One and Hanken Grotesk.

[React Bits](https://reactbits.dev/) prompted the idea; no code comes from it. The businesses, names, prices and phone numbers on the brand pages are made up. Built with Claude Code.
