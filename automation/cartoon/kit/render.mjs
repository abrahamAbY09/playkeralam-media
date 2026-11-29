// node render.mjs <outdir> "<spec>"   spec: "0-1349" | "5,40,100"
// env: MAP=<warp.json> (output frame k draws source frame src[k]), STRIDE, OFFSET (split work over processes),
//      RESUME=1 (skip frames already on disk), CHROME=<path to a chromium binary>.
// Serves this folder over a local HTTP server, opens web/index.html in headless Chromium (CPU WebGL through
// SwiftShader) and saves window.renderFrame(f) as <outdir>/fNNNN.jpg.
import http from 'http'; import fs from 'fs'; import path from 'path';

async function loadChromium() {
  for (const p of ['playwright', '/opt/npm-tools/node_modules/playwright/index.mjs', '/usr/local/lib/node_modules/playwright/index.mjs', '/usr/lib/node_modules/playwright/index.mjs']) {
    try { const m = await import(p); return m.chromium || m.default.chromium; } catch (e) { /* try the next */ }
  }
  throw new Error('playwright not found: npm i -g playwright (or npm i playwright in this folder)');
}
function chromePath() {
  if (process.env.CHROME) return process.env.CHROME;
  const roots = ['/opt/pw-browsers', path.join(process.env.HOME || '/root', '.cache/ms-playwright')];
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    const dirs = fs.readdirSync(r).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1]);
    for (const d of dirs) for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
      const p = path.join(r, d, sub); if (fs.existsSync(p)) return p;
    }
  }
  return undefined; // let playwright pick its own
}

const chromium = await loadChromium();
const root = path.dirname(new URL(import.meta.url).pathname);
const [outDir, spec] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(0, r));
const port = server.address().port;
let frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= b; i++) frames.push(i); } else frames.push(Number(part)); }
const MAP = process.env.MAP ? JSON.parse(fs.readFileSync(process.env.MAP, 'utf8')).src : null;
const STRIDE = +(process.env.STRIDE || 1), OFFSET = +(process.env.OFFSET || 0);
frames = frames.filter(f => f % STRIDE === OFFSET);
if (process.env.RESUME) frames = frames.filter(f => !fs.existsSync(path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`)));
const browser = await chromium.launch({ executablePath: chromePath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.type(), m.text().slice(0, 300)); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:${port}/web/index.html`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const url = await page.evaluate(f => window.renderFrame(f), MAP ? MAP[f] : f);
  fs.writeFileSync(path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  n++;
  if (n % 20 === 0 || n === frames.length) console.log(`frame ${f} done ${n}/${frames.length} avg ${((Date.now() - t0) / n / 1000).toFixed(2)}s`);
}
await browser.close(); server.close();
console.log('DONE');
