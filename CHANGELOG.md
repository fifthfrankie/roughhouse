# Changelog

## 0.1.1

The first public release: 27 web components you can grab, rip and throw, in plain JavaScript with no packages and no build step.

**What's in it**
- 27 components, each one small file plus a shared `play.js`
- `c/index.md`, the one file an AI reads to pick a component and add it
- A live gallery with controls and copy-ready prompts
- Three full-page brands built from the components: Hull, Darn and Dial

**Changed since the private v0.1.0 snapshot**
- New components: Scratch, Stamp and Deck
- Components no longer send events such as `stamp` or `toggle` while playing by themselves, only when a visitor acts
- `stop()` now puts the element back exactly as it was
- Tear and Cord work with a plain click or tap, not only a drag
- The AI index now covers events and `data-demo="off"`
- `npm test` checks every component in a real browser
- MIT licence, a full README, and AGENTS.md for picking the project up again

**Known limits:** tested in Chromium only. Open `/test/` in Safari or Firefox to check them.
