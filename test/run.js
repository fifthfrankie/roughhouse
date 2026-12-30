// npm test: checks c/index.md is up to date, then opens test/index.html in headless Chrome and waits for its verdict.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url), port = 4399, page = `http://localhost:${port}/test/`;
const index = new URL('c/index.md', root), was = readFileSync(index, 'utf8');
execFileSync(process.execPath, ['site/make-index.js'], { cwd: root });
if (readFileSync(index, 'utf8') !== was) { console.error('c/index.md was out of date. It has been rebuilt: commit it.'); process.exit(1); }

const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome not found. Set CHROME to its path, or run npm start and open http://localhost:4321/test/ in any browser.'); process.exit(1); }

const profile = mkdtempSync(join(tmpdir(), 'roughhouse-')), site = spawn('python3', ['serve.py', String(port)], { cwd: root, stdio: 'ignore' });
let browser, timer;
const verdict = new Promise((resolve, reject) => {
  const inbox = createServer(async (req, res) => { let text = ''; for await (const part of req) text += part; res.end(); resolve(text); });
  inbox.listen(0, async () => {
    for (let i = 0; i < 50; i++) try { await fetch(page); break; } catch { await new Promise(f => setTimeout(f, 100)); }
    browser = spawn(chrome, ['--headless=new', '--no-sandbox', `--user-data-dir=${profile}`, '--window-size=1400,900', `${page}?report=${inbox.address().port}`], { stdio: 'ignore' });
    timer = setTimeout(() => reject(new Error('No verdict after 60 seconds.')), 60000);
  });
});
try {
  const text = await verdict;
  console.log(text);
  process.exitCode = text.startsWith('PASSED') ? 0 : 1;
} catch (e) { console.error(e.message); process.exitCode = 1; }
clearTimeout(timer); site.kill();
if (browser) { browser.kill(); await new Promise(f => browser.once('exit', f)); }
try { rmSync(profile, { recursive: true, force: true }); } catch {} // Chrome may still be writing; the system clears its temp folder
process.exit();
