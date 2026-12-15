// Renders environment scenes to /art/out/<scene>-<variant>.png
// Usage: node art/render.mjs hero:wide hero:tall corridor:wide ...
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = u.startsWith('/three/') ? path.join(root, 'node_modules', u) : path.join(root, u);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const SIZES = { wide: [3200, 1800], tall: [1440, 2560], square: [2400, 2400], card: [2400, 1500], pano: [3600, 1540] };
const debug = process.env.DEBUG ? `&debug=${process.env.DEBUG}` : '';
const jobs = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const job of jobs) {
  const [scene, variant = 'wide'] = job.split(':');
  const [w, h] = SIZES[variant];
  const page = await browser.newPage({ viewport: { width: Math.min(w, 1600), height: Math.min(h, 1600) } });
  page.on('console', (m) => ['error','warning'].includes(m.type()) && !m.text().includes('404') && console.log('  console:', m.type(), m.text().slice(0, 400)));
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/art/render.html?scene=${scene}&variant=${variant}&w=${w}&h=${h}${debug}`);
  await page.waitForFunction(() => window.__done || window.__error, null, { timeout: 180000 });
  const err = await page.evaluate(() => window.__error);
  if (err) { console.log(`✗ ${job}\n${err}`); await page.close(); continue; }
  const data = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  const out = path.join(root, 'art', 'out', `${scene}-${variant}.png`);
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log(`✓ ${job} ${w}x${h} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await page.close();
}
await browser.close();
server.close();
