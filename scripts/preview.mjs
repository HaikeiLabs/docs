import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersFor, parseHeaders } from './headers.mjs';

const root = process.env.PREVIEW_DIR ? path.resolve(process.env.PREVIEW_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

const headers = parseHeaders(await readFile(path.join(root, '_headers'), 'utf8').catch(() => ''));
const redirects = (await readFile(path.join(root, '_redirects'), 'utf8').catch(() => ''))
  .split(/\r?\n/).map(line => line.trim().split(/\s+/)).filter(parts => parts.length >= 3 && /^3\d\d$/.test(parts[2]));

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const redirect = redirects.find(([from]) => from === pathname);
    if (redirect) {
      response.writeHead(Number(redirect[2]), { location: redirect[1] });
      response.end();
      return;
    }
    const relative = pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : pathname.slice(1);
    let file = path.resolve(root, relative);
    if (!path.extname(file)) file = `${file}.html`;
    if (!file.startsWith(`${root}${path.sep}`) && file !== path.join(root, 'index.html')) throw new Error('Not found');
    if (!(await stat(file)).isFile()) throw new Error('Not found');
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', ...headersFor(headers, pathname) });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});
server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => console.log(`Previewing docs at http://127.0.0.1:${server.address().port}`));
