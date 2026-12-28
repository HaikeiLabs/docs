// Snapshot of the live sitemap and llms.txt before the Builds move.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { buildDocs } from '../scripts/build.mjs';

const addresses = JSON.parse(await readFile(new URL('./fixtures/tutorial-addresses.json', import.meta.url)));
test('every published tutorials address redirects once to a served Builds address', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'builds-redirects-'));
  let server;
  try {
    await buildDocs({ outputDir: dir });
    server = spawn(process.execPath, ['scripts/preview.mjs'], { env: { ...process.env, PREVIEW_DIR: dir, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
    const [chunk] = await once(server.stdout, 'data');
    const base = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    const rules = (await readFile(path.join(dir, '_redirects'), 'utf8')).trim().split('\n').map(line => line.split(/\s+/));
    const variants = new Set(['/tutorials', ...addresses, ...addresses.filter(p => !p.endsWith('.md')).map(p => p.endsWith('/') ? p.slice(0, -1) : `${p}/`)]);
    for (const old of ['/builds/hacker-news-research-agent', '/builds/hacker-news-research-agent/']) {
      const response = await fetch(`${base}${old}`, { redirect: 'manual' });
      assert.equal(response.status, 301, old);
      assert.equal(response.headers.get('location'), '/builds/build-an-agent-you-can-trust/');
    }
    for (const old of variants) {
      const matches = rules.filter(([from]) => from === old);
      assert.equal(matches.length, 1, `${old} has exactly one redirect`);
      const [, target, status] = matches[0];
      assert.equal(status, '301', old);
      assert.ok(target.startsWith('/builds/'), `${old} -> ${target}`);
      assert.ok(!rules.some(([from]) => from === target), `${target} must not redirect`);
      const response = await fetch(`${base}${old}`, { redirect: 'manual' });
      assert.equal(response.status, 301, old);
      assert.equal(response.headers.get('location'), target);
      assert.equal((await fetch(`${base}${target}`, { redirect: 'manual' })).status, 200, target);
      const relative = target.endsWith('/') ? `${target.slice(1)}index.html` : path.extname(target) ? target.slice(1) : `${target.slice(1)}.html`;
      assert.ok((await stat(path.join(dir, relative))).isFile(), `${target} returns 200`);
    }
  } finally { if (server) { server.kill(); await once(server, 'exit'); } await rm(dir, { recursive: true, force: true }); }
});
