// Reads Spotify play counts as a visitor sees them on each track page (nothing is played, no account).
// A headless Chrome is driven over CDP. Runs on GitHub Actions (google-chrome) and on a Mac (Brave or Chrome).
// Usage: node streams.mjs <out.json> <trackId> [trackId ...]
// Output: { checkedAt, counts: { id: number | null }, failed: [ids] }   null = the page shows no counter (under 1,000 plays)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const OUT = process.argv[2];
const ids = process.argv.slice(3);
if (!OUT || !ids.length) { console.error('usage: node streams.mjs <out.json> <trackId> ...'); process.exit(2); }
const CANDIDATES = [process.env.CHROME_BIN, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const BIN = CANDIDATES.find(p => fs.existsSync(p));
if (!BIN) { console.error('no Chrome found'); process.exit(2); }
const PORT = 9341 + Math.floor(Math.random() * 400);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-streams-'));
const br = spawn(BIN, ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { try { br.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} }, 500); };
process.on('exit', cleanup);

let targets;
for (let k = 0; k < 80 && !targets; k++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch (e) { await sleep(250); } }
if (!targets) { console.error('Chrome did not start'); process.exit(2); }
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result || m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result ? r.result.value : undefined; };
await send('Page.enable');
await send('Network.enable');
await send('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', acceptLanguage: 'en-US,en' });

/* the counter of one track page: wait for the page to name the track, then for the counter (or its absence) */
const read = async tid => {
  await send('Page.navigate', { url: `https://open.spotify.com/track/${tid}` });
  for (let k = 0; k < 60; k++) {
    await sleep(250);
    const r = await ev(`(() => {
      if (!location.pathname.includes(${JSON.stringify(tid)})) return null;
      const h1 = document.querySelector('[data-testid="entityTitle"] h1, main h1');
      const pc = document.querySelector('[data-testid="playcount"]');
      if (pc) return { n: pc.textContent.replace(/[^0-9]/g, '') };
      return h1 && document.querySelector('[data-testid="track-page"], [data-testid="action-bar-row"]') ? { title: h1.textContent } : null;
    })()`);
    if (r && r.n) return +r.n;
    if (r && r.title && k > 24) return null;   /* the page is there and still shows no counter after 6 s: under 1,000 plays */
  }
  return undefined;
};

const counts = {}, failed = [];
for (const tid of ids) {
  let n = await read(tid);
  if (n === undefined) { await sleep(1500); n = await read(tid); }
  if (n === undefined) failed.push(tid); else counts[tid] = n;
  process.stdout.write(`${tid} ${n === undefined ? 'FAILED' : n === null ? '< 1000' : n}\n`);
}
if (failed.length) { const d = await ev('document.title + " | " + document.body.innerText.slice(0, 300).replace(/\\s+/g, " ")'); console.log('last page seen: ' + d); }
fs.writeFileSync(OUT, JSON.stringify({ checkedAt: new Date().toISOString(), counts, failed }, null, 1) + '\n');
console.log(`${Object.keys(counts).length} read, ${failed.length} failed`);
ws.close(); cleanup(); setTimeout(() => process.exit(0), 700);
