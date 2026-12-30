# Roughhouse: notes for AI coding agents

Read this before changing anything. To *use* a component on another site, read only `c/index.md`.

## What this is and why

A library of 27 physical, playable web components (grab, rip, slice, strum), a gallery to try them in, and three full-page "brands" built from them. Plain JavaScript modules, no packages, no build.

Two goals, in this order:

1. **Avoid AI slop.** Slop here means generic, same-looking components: gradients, glass cards, fade-up on scroll. Every component must be a different physical object with its own behaviour.
2. **Be cheap for an AI to use.** An AI reads one short index, picks, copies two files unchanged, and never opens the source.

It started as a personal experiment, prompted by reactbits.dev. In scope: components, the index, the gallery, brands. Out of scope so far: an npm package, a framework wrapper, an MCP server, accounts, a hosted service. One readable file did the job of an MCP server.

## Status: v0.1.1, the first public release

The `v0.1.0` tag is an earlier private snapshot with 24 components. It has no GitHub release.

- 27 components, all passing `npm test` in Chromium. Safari and Firefox are unchecked.
- Three brands with one home page each: Hull, Darn, Dial.
- No AI has used the index on a real production site yet. That is the main unproven claim.

## Commands

| Command | Does | Needs |
|---|---|---|
| `npm start` | Gallery at http://localhost:4321, no caching | Python 3 |
| `python3 serve.py 4323` | Same, other port | Python 3 |
| `npm run index` | Rebuilds `c/index.md` from the catalog | Node 18+ |
| `npm test` | Index freshness, then the browser self-check, about 10 s | Node 18+, Python 3, Chrome (or `CHROME=/path`) |

There is no install, lint, type check or build. In any browser, `/test/` runs the same self-check and prints its verdict.

## Files

| Path | Responsibility |
|---|---|
| `c/<id>.js` | One component. Its CSS is inside it |
| `c/play.js` | Shared helpers. Every component imports it |
| `c/index.md` | **Generated.** What an AI reads to choose and add a component |
| `site/catalog.js` | Source of truth: purpose, when to skip, sample, controls, event, order. Also the recipe and rules text |
| `site/make-index.js` | Writes `c/index.md` |
| `site/site.js`, `site/site.css` | The gallery. Demo sizes are the `.d-<id>` classes at the end of the CSS |
| `brands/<name>.css` | The brand. The comment at the top is its rulebook; component options sit in custom properties, such as `--wheel: { "friction": 2.4 }` |
| `brands/<name>.html` | The worked example of that brand |
| `brands/start.js` | Starts every `[data-c]` element on a brand page. `say(el, text)` restarts one with new words |
| `brands/bench.js` | Preview strip for the samples. Never goes on a real site |
| `test/index.html`, `test/run.js` | The self-check, and the script that opens it in headless Chrome |
| `docs/` | README pictures |

## The component contract

```js
import { rig, css, calm } from './play.js';
export default function thing(el, { size = 1 } = {}) {
  css('thing-css', `.thing { ... }`);  // added to the page once
  const r = rig(el);                   // before any change to el
  el.classList.add('thing');
  r.on('pointerdown', ...);            // listeners, removed by stop()
  r.resize(() => { ... });             // measure here, never at start
  r.loop((t, dt) => {                  // seconds; runs only while on screen
    if (r.idle(2)) { ... }             // untouched for 2 s: show off
    if (calm()) { ... }                // less motion wanted: jump to the end state
  });
  return r.stop;
}
```

1. `stop()` must leave the element exactly as it was found. `rig` restores the inner HTML and the attributes listed in `mine`. If a component sets another attribute on `el`, add it there.
2. Report with `r.fire(type, detail)`, never `dispatchEvent`. It is silent while the component plays by itself, so a page never sees a booking nobody made.
3. For that to work, check `r.idle()` **last** in a condition, and only once the previous action has finished (see `settled` in `wheel.js`, `told` in `dice.js`).
4. An event also needs `fires: [name, what detail is]` in the catalog, and an action in `act` in `test/index.html`.
5. Everything must work with the keyboard and with a plain click, not only by dragging.
6. Font and text colour come from the page. Use `--accent` and `--bg` with a fallback. Add no other colours.
7. Text drawn on a canvas needs `role="img"` and an `aria-label`.
8. No images, no packages, no network. Keep a component to one file.

## Style

- Short code and short names, one idea per line. Comments only for what the code cannot show. The first line of each component says what it is and which event it fires.
- Words in the gallery and docs are plain: short sentences, no jargon, no hype.
- British spelling in prose; `color` in code.

## To add a component

Steps are in the README. Before you write one, check it against goal 1: name the object, say how it differs from the other 27, and write its "skip it if" line. If you can't, drop the idea.

## Decisions and why

| Decision | Reason |
|---|---|
| Plain JS, not React | It works in any site. The first real page tried was not React |
| Copy two files, no package | An AI does this reliably, and nothing needs updating later |
| Every component says when **not** to use it, and the limit is two per page | Restraint is what keeps a page from looking generated |
| The gallery and brand samples move even when the computer asks for less motion | They are a test bench. They say so and have a **Stop motion** button. On a real site, components obey the setting |
| Components play by themselves until touched | A still tile doesn't show what it does. An early version animated once, briefly, and read as broken |
| Data for a brand's motion lives in its CSS file | One file is the whole brand |
| `private: true` in `package.json` | Stops an accidental `npm publish`. It says nothing about the repository |
| The gallery's own look stays in the gallery | Components on a real site wear that site's font and colours |

The very first version was eight quiet, data-led marks (timelines, tallies, stamps). It was dropped as generic. Don't drift back to it.

## Gotchas

- An element with no height shows nothing. `resize` ignores size 0 on purpose.
- Off-screen components pause, so a test must keep them in the window. The self-check stacks them all in one spot for that reason.
- If your own computer has Reduce Motion on, real sites look still. Check that before hunting for a bug.
- `c/index.md` is generated. `npm test` fails if it is out of date, and rebuilds it for you.
- Puddle needs WebGL. Without it, the plain text stays.
- Brand pages rely on `brands/` and `c/` being next to each other.
- `keys.js` listens for typing on the whole window, except in inputs.
- In `tightrope.js` the value is the visitor's: the demo may hop, but must never change it.

## Known issues and accepted debt

- Unchecked in Safari and Firefox. Frame rate with all 27 on one page has never been measured on a slow machine.
- "Scratch me" (Scratch) and "Light" (Cord's label) are fixed English text.
- Puddle's movement is not verified by the self-check, because its pixels can't be read back.
- Scratch's demo can uncover the prize by itself. Use `data-demo="off"` where that matters.
- Brand names are listed in three places: `site/catalog.js`, `brands/index.html` and `brands/bench.js`.
- No check has been made that the name Roughhouse is free to use as a trademark. roughhouse.com and roughhouse.dev belong to others.

## Ideas for v0.2.0, in order

1. Open `/test/` in Safari and Firefox and fix what fails.
2. Give two or three AI tools `c/index.md` and a real page. Time them, judge whether the result looks generic, and fix the index, not the page.
3. Choose which brands to keep, then add about and pricing pages for those.
4. Options for the fixed English text.
5. Unfinished idea: a short instruction file for *quiet* upgrades to an existing page. Find one fact the page contains but doesn't show (a duration, an order, a share), and show it with one mark that animates once, under half a second. Early trials took minutes, not seconds.

## Release

1. Set the version in `package.json` and add it to `CHANGELOG.md`. Run `npm run index` and `npm test`.
2. Commit to `main`, wait for the Test workflow, then `git tag -a vX.Y.Z -m "Roughhouse X.Y.Z"` and `git push origin vX.Y.Z`.
3. Create a GitHub release from the tag. Files need no building or attaching.

## Picking this up again

Run `npm start` and play with the gallery for a minute; the code makes more sense afterwards. Read `c/play.js`, then one short component (`iris.js`) and one with an event (`tear.js`). Run `npm test`. Then start at item 1 of the v0.2.0 list.
