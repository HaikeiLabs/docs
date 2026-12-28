import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { headersFor, parseHeaders } from '../scripts/headers.mjs';

let dir;
const read = file => readFile(path.join(dir, file), 'utf8');
before(async () => { dir = await mkdtemp(path.join(os.tmpdir(), 'docs-search-')); await buildDocs({ outputDir: dir }); });
after(async () => { if (dir) await rm(dir, { recursive: true, force: true }); });

test('search indexes group real pages and include their exact Markdown copies', async () => {
  const llms = await read('llms.txt');
  const full = await read('llms-full.txt');
  assert.match(llms, /^## (Get started|QuickStarts)/m);
  assert.match(llms, /^## Builds/m);
  assert.match(llms, /llms-full\.txt/);
  const entries = [...llms.matchAll(/^- \[([^\]]+)\]\((https:\/\/docs\.haikeilabs\.com[^)]+)\) · Markdown: https:\/\/docs\.haikeilabs\.com\/([^\s]+)$/gm)];
  assert.ok(entries.length > 10);
  assert.ok(entries.some(([, title, url]) => url.endsWith('/agentware/course/api/compare-the-formats/') && title === 'How do OpenAI and Anthropic represent the same tool call?'));
  let position = 0;
  for (const [, title, url, copy] of entries) {
    const next = full.indexOf(url, position);
    assert.ok(next >= position, url);
    assert.ok(full.includes(title, position));
    assert.ok(full.includes(await read(copy), next), copy);
    position = next + url.length;
  }
  const headers = headersFor(parseHeaders(await read('_headers')), '/llms-full.txt');
  assert.match(headers['content-type'], /^text\/plain/);
  assert.ok(headers['cache-control']);
});

test('robots permits AI crawlers and sitemap pages have short titles and section breadcrumbs', async () => {
  const robots = await read('robots.txt');
  assert.match(robots, /User-agent: \*\nAllow: \/\n/);
  for (const crawler of ['GPTBot', 'ChatGPT-User', 'ClaudeBot', 'Google-Extended', 'PerplexityBot']) {
    const groups = robots.split(/(?=^User-agent:)/im).filter(group => new RegExp(`^User-agent:\\s*(?:\\*|${crawler})\\s*$`, 'im').test(group));
    assert.ok(groups.length, crawler);
    assert.ok(groups.every(group => !/^Disallow:\s*\S+/im.test(group)), crawler);
  }
  const sitemap = await read('sitemap.xml');
  const redirects = await read('_redirects');
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const route = new URL(url).pathname;
    assert.ok(!redirects.split('\n').some(line => line.split(/\s+/)[0] === route), route);
    const file = route === '/' ? 'index.html' : route.endsWith('/') ? `${route.slice(1)}index.html` : `${route.slice(1)}.html`;
    const html = await read(file);
    const title = html.match(/<title>([^<]+)<\/title>/)[1].replace(/&amp;/g, '&');
    if (route !== '/') { assert.ok(title.endsWith(' · Haikei docs'), route); assert.ok(title.length <= 60, `${route}: ${title}`); }
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json));
    assert.ok(schemas.some(schema => schema['@type'] === 'BreadcrumbList'), route);
    if (route.startsWith('/quickstart/') || route.startsWith('/builds/')) assert.ok(schemas.some(schema => schema['@type'] === 'HowTo'), route);
  }
});
