import http from 'node:http';
import fs from 'node:fs';

const PORT = 8080;
const GAME_ROOT = new URL('./game/', import.meta.url);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function mimeFor(pathname: string): string {
  const dot = pathname.lastIndexOf('.');
  if (dot < 0) return 'application/octet-stream';
  return MIME_TYPES[pathname.slice(dot).toLowerCase()] ?? 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  const rawUrl = req.url ?? '/';
  const pathname = decodeURIComponent(rawUrl.split('?')[0] ?? '/');
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');

  if (rel.includes('..') || rel.includes('\0')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const fileUrl = new URL(rel, GAME_ROOT);
  if (!fileUrl.href.startsWith(GAME_ROOT.href)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(fileUrl, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': mimeFor(rel), 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Twinlight Atelier serving game/ at http://localhost:${PORT}`);
});
