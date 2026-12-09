import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.PREVIEW_DIR ? path.resolve(process.env.PREVIEW_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

async function loadHeaders() {
  const source = await readFile(path.join(root, '_headers'), 'utf8').catch(() => '');
  const rules = [];
  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith('/')) rules.push({ pattern: line.trim(), headers: {} });
    else if (/^\s+\S/.test(line)) {
      const split = line.indexOf(':');
      const rule = rules.at(-1);
      if (split > 0 && rule) rule.headers[line.slice(0, split).trim().toLowerCase()] = line.slice(split + 1).trim();
    }
  }
  return rules;
}

function headerMatches(pattern, pathname) {
  const expression = pattern.split(/(\*|:[A-Za-z]\w*)/).map((part) => part === '*'
    ? '.*'
    : part.startsWith(':') && part.length > 1
      ? '[^/]+'
      : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('');
  return new RegExp(`^${expression}$`).test(pathname);
}

const headers = await loadHeaders();
const redirects = (await readFile(path.join(root, '_redirects'), 'utf8').catch(() => ''))
  .split(/\r?\n/).map(line => line.trim().split(/\s+/)).filter(parts => parts.length >= 3 && /^3\d\d$/.test(parts[2]));

createServer(async (request, response) => {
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
    const appliedHeaders = Object.assign({}, ...headers.filter((rule) => headerMatches(rule.pattern, pathname)).map((rule) => rule.headers));
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', ...appliedHeaders });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}).listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => console.log(`Previewing docs at http://localhost:${process.env.PORT ?? 4173}`));
