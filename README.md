# Roughhouse

**Web components you can grab, rip and throw.** Made for an AI to pick and place, so your site doesn't end up looking like everyone else's.

## Run it

```
npm start
```

Then open http://localhost:4321. There is nothing to install; it only needs Python 3. If that port is busy, pass another one: `python3 serve.py 4323`. The server tells browsers not to cache, so edits show on a normal reload.

| Page | What's there |
|---|---|
| [/](http://localhost:4321/) | 27 components to play with, change and copy, grouped by category |
| [/brands/](http://localhost:4321/brands/) | 3 whole brands built from the components: Hull, Darn, Dial |

On the home page you can search, filter by category (Headlines, Controls, Lists & data, Reveals), stop motion, or press **Copy: let my AI choose**. Each component page shows its category, controls to change the text and colours, a **Reset** button, a **Used in:** line when a brand features it, and a prompt to hand to your AI.

## Use it on a site

```
your page  ->  AI reads c/index.md  ->  picks 1 or 2  ->  copies 2 small files  ->  your font, your colours
```

1. Give your AI tool this folder, or press **Copy: let my AI choose** in the gallery.
2. Tell it which page or section to work on.
3. It reads [`c/index.md`](c/index.md), which says when to use each component and when not to.

By hand:

```js
import slice from './slice.js'; // needs play.js next to it
const stop = slice(document.querySelector('h1'), { gap: 16 });
```

## What's where

```
c/           the components, one file each, plus the shared play.js
c/index.md   the only file an AI needs to read; rebuilt by npm run index
brands/      the 3 brands: a page, a CSS file with its rules at the top, and fonts
site/        the gallery itself: catalog, app, styles and the index builder
serve.py     the local dev server (no caching)
```

## Add a component

1. Write `c/<id>.js` (export a default function that takes `(el, opts)` and returns a stop function).
2. Describe it in `site/catalog.js`, and add its id to `order` there.
3. Give its demo a size in `site/site.css` (class `.d-<id>`).
4. Run `npm run index` to rewrite `c/index.md` (needs Node).

## Version 0.1

- Checked in Chromium only, not Safari or Firefox.
- No AI has used these on a real site yet.
- On a real site, components go calm for visitors who ask for less motion. The gallery moves anyway, with a **Stop motion** button, and remembers your choice.
- The fonts have open licences, kept next to them in `site/` and `brands/fonts/`.
