![Roughhouse](brand/logo.svg)

**Web components you can grab, rip and throw.** Made for an AI to pick and place, so your site doesn't end up looking like everyone else's.

![The gallery: every component moves](brand/gallery.gif)

## See it

```
npm start
```

Then open http://localhost:4321. There is nothing to install; it only needs Python 3.

| Page | What's there |
|---|---|
| [/](http://localhost:4321) | 24 components to play with, change and copy |
| [/styles/](http://localhost:4321/styles/) | 3 whole pages built from them: Hull, Darn, Dial |
| [/brand/](http://localhost:4321/brand/) | Name, logo, colours, voice |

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
c/        the components, one file each, plus the shared play.js
c/index.md   the only file an AI needs to read
styles/   the page styles, one CSS file each, with its rules at the top
site/     the gallery itself
brand/    logo, icon and brand page
```

## Add a component

1. Write `c/<id>.js`.
2. Describe it in `site/catalog.js`, and add its id to `order` there.
3. Give its demo a size in `site/site.css`.
4. Run `npm run index` to rewrite `c/index.md` (needs Node).

## Version 0.1

- Checked in Chromium only, not Safari or Firefox.
- No AI has used these on a real site yet.
- On a real site, components go calm for visitors who ask for less motion. The gallery moves anyway, with a **Stop motion** button.
- The fonts have open licences, kept next to them in `site/` and `styles/fonts/`.
