// Starts every component on the page: <div data-c="wheel">. How it moves comes from the style file: .page { --wheel: {"friction": 2} }
const live = new Map();

export async function start(el) {
  const id = el.dataset.c, run = (await import(`../c/${id}.js`)).default;
  live.get(el)?.();
  const set = getComputedStyle(el).getPropertyValue(`--${id}`).trim();
  live.set(el, run(el, set ? JSON.parse(set) : {}));
}
/** Give a running component new words. */
export function say(el, text) {
  live.get(el)?.(); live.delete(el);
  el.textContent = text;
  return start(el);
}
document.fonts.ready.then(() => Promise.all([...document.querySelectorAll('[data-c]')].map(start)));
