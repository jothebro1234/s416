// Minimal static server that mirrors GitHub Pages: serves ./out under /<base>/.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const base = process.argv[2] ?? "/s416", port = Number(process.argv[3] ?? 3417);
const root = path.resolve(import.meta.dirname, "../../out");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".ics": "text/calendar", ".xml": "application/xml", ".woff2": "font/woff2", ".ico": "image/x-icon" };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!p.startsWith(base)) { res.writeHead(404); return res.end(); }
  p = p.slice(base.length) || "/";
  let f = path.join(root, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith("/")) { res.writeHead(301, { Location: base + p + "/" }); return res.end(); }
    f = path.join(f, "index.html");
  }
  if (!fs.existsSync(f)) { res.writeHead(404, { "Content-Type": types[".html"] }); return fs.createReadStream(path.join(root, "404.html")).pipe(res); }
  res.writeHead(200, { "Content-Type": types[path.extname(f)] ?? "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
