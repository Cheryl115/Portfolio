// Tiny static server for testing the built site: `node scripts/serve.mjs dist 4321`.
// It behaves like GitHub Pages for what the tests check: /404.html for unknown paths.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? 4321);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml',
  '.txt': 'text/plain', '.pdf': 'application/pdf', '': 'text/plain',
};

async function file(p) {
  try { const s = await stat(p); if (s.isDirectory()) return file(join(p, 'index.html')); return p; } catch { return null; }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let p = await file(join(root, safe));
  if (!p && !extname(safe)) p = await file(join(root, `${safe}.html`));
  if (!p) {
    res.writeHead(404, { 'Content-Type': types['.html'] });
    res.end(await readFile(join(root, '404.html')));
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(p)] ?? 'application/octet-stream' });
  res.end(await readFile(p));
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
