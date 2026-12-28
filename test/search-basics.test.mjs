import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { headersFor, parseHeaders } from '../scripts/headers.mjs';
import { stripHtmlComments } from '../scripts/render.mjs';

let dir;
const read = file => readFile(path.join(dir, file), 'utf8');
before(async () => { dir = await mkdtemp(path.join(os.tmpdir(), 'docs-search-')); await buildDocs({ outputDir: dir }); });
after(async () => { if (dir) await rm(dir, { recursive: true, force: true }); });

test('search indexes group real pages and include their exact Markdown copies', async () => {
  const llms = await read('llms.txt');
  const full = await read('llms-full.txt');
  assert.equal(stripHtmlComments(full), full, 'llms-full.txt has no comments outside code');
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
    const markdown = await read(copy);
    assert.equal(stripHtmlComments(markdown), markdown, copy);
    position = next + url.length;
  }
  const headers = headersFor(parseHeaders(await read('_headers')), '/llms-full.txt');
  assert.match(headers['content-type'], /^text\/plain/);
  assert.ok(headers['cache-control']);
});

test('sitemap comment check rejects comments outside code', async () => {
  const { assertCleanMarkdown } = await import('../scripts/check-sitemap.mjs');
  assert.throws(() => assertCleanMarkdown('before <!-- private --> after', '/page.md'), /comment/i);
  assert.doesNotThrow(() => assertCleanMarkdown('`<!-- example -->`\n```html\n<!-- example -->\n```\n', '/page.md'));
});

test('the Markdown inventory covers copies outside the sitemap too', async () => {
  const copies = JSON.parse(await read('markdown-copies.json'));
  assert.ok(copies.includes('/kei/get-started/sign-in.md'));
  assert.ok(copies.includes('/agentware/course/lessons/tool-call.md'));
  for (const copy of copies) {
    const text = await read(copy.slice(1));
    assert.equal(stripHtmlComments(text), text, copy);
  }
});

test('the running sitemap checker rejects comments in unlisted copies and full text', async () => {
  const server = spawn(process.execPath, ['scripts/preview.mjs'], { env: { ...process.env, PREVIEW_DIR: dir, PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const copyFile = path.join(dir, 'kei/get-started/sign-in.md');
  const fullFile = path.join(dir, 'llms-full.txt');
  const [copy, full] = await Promise.all([readFile(copyFile, 'utf8'), readFile(fullFile, 'utf8')]);
  try {
    const base = await new Promise((resolve, reject) => {
      server.stdout.once('data', chunk => resolve(chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]));
      server.once('error', reject);
      server.once('exit', code => reject(new Error(`Preview exited ${code}`)));
    });
    assert.ok(base);
    const check = () => promisify(execFile)(process.execPath, ['scripts/check-sitemap.mjs'], { env: { ...process.env, DOCS_BASE_URL: base } });
    await writeFile(copyFile, `${copy}\n<!-- private note -->\n`);
    await assert.rejects(check(), error => /sign-in\.md contains an HTML comment/.test(error.stderr));
    await writeFile(copyFile, copy);
    await writeFile(fullFile, `${full}\n<!-- private note -->\n`);
    await assert.rejects(check(), error => /llms-full\.txt contains an HTML comment/.test(error.stderr));
  } finally {
    await Promise.all([writeFile(copyFile, copy), writeFile(fullFile, full)]);
    server.kill();
  }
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
    for (const howto of schemas.filter(schema => schema['@type'] === 'HowTo')) assert.ok(howto.step?.length && howto.step.every(step => step.name && step.url), route);
  }
});

const htmlFor = route => read(route.endsWith('/') ? `${route.slice(1)}index.html` : `${route.slice(1)}.html`);
const schemasFor = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json));

test('sitemap titles are unique and research sections retain their paper identity', async () => {
  const titles = new Map();
  for (const [, url] of (await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const route = new URL(url).pathname;
    const title = (await htmlFor(route)).match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(!titles.has(title), `${title}: ${titles.get(title)} and ${route}`);
    titles.set(title, route);
  }
  for (const version of ['v1-0-2026-07-23', 'v1-1-2026-10-07']) assert.match(await htmlFor(`/research/principal-model-${version}/abstract`), /<title>Abstract, Principal Model v1\.[01] · Haikei docs<\/title>/);
});

test('search titles retain concise questions', async () => {
  const cases = {
    '/evals/course/': 'How do you evaluate an AI agent?',
    '/agentware/course/tool-call/': 'How do LLM tool calls work?',
    '/agentware/course/tags/': 'What does an LLM actually read?',
    '/agentware/course/mcp/': 'What is MCP? Model Context Protocol tools',
    '/agentware/course/schema/': 'How do you describe a tool to an LLM?',
    '/evals/course/a-case/': 'What is an eval case?',
    '/evals/course/build-one/': 'How do you build your own agent eval?',
    '/evals/course/graders/': 'How does an eval grader score an answer?',
    '/evals/course/reading-a-report/': 'How do you read an eval report?',
    '/evals/course/release-gate/': 'How do you gate a release on agent evals?',
    '/evals/course/same-cases-many-models/': 'How do you compare LLMs on one agent eval?',
    '/agentware/course/gaps/': 'How do you find Agentware tool-calling gaps?',
  };
  for (const [route, title] of Object.entries(cases)) assert.ok((await htmlFor(route)).includes(`<title>${title} · Haikei docs</title>`), route);
});

test('structured data uses real steps and preserves course membership', async () => {
  const quickstart = schemasFor(await htmlFor('/quickstart/claude-code')).find(schema => schema['@type'] === 'HowTo');
  assert.deepEqual(quickstart?.step?.map(step => step.name), ['1. Install the kei CLI', '2. Sign in', '3. Connect Claude Code']);
  assert.ok(quickstart.step.every(step => step.url.includes('#')));
  const build = schemasFor(await htmlFor('/builds/add-permissions-and-audit')).find(schema => schema['@type'] === 'HowTo');
  assert.ok(build?.step?.some(step => step.url.endsWith('/builds/deny-a-tool-in-your-code')));
  assert.ok(schemasFor(await htmlFor('/builds/')).some(schema => schema['@type'] === 'CollectionPage'));
  for (const [route, parent] of [['/agentware/course/api/', '/agentware/course/'], ['/builds/build-an-agent-you-can-trust/run/', '/builds/build-an-agent-you-can-trust/']]) {
    const schemas = schemasFor(await htmlFor(route));
    const article = schemas.find(schema => schema['@type'] === 'TechArticle');
    assert.equal(article?.isPartOf?.url, `https://docs.haikeilabs.com${parent}`);
    assert.ok(!schemas.some(schema => schema['@type'] === 'HowTo'));
  }
});

test('Agentware courses belong to Learn in indexes and breadcrumbs', async () => {
  const llms = await read('llms.txt');
  const learn = llms.split('## Learn\n')[1]?.split('\n## ')[0] ?? '';
  assert.ok(learn.includes('https://docs.haikeilabs.com/agentware/course/'));
  const breadcrumb = schemasFor(await htmlFor('/agentware/course/api/')).find(schema => schema['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb.itemListElement.some(item => item.name === 'Learn'));
});

test('section classification is exported for the checker and the builder', async () => {
  const { searchSection } = await import('../scripts/build.mjs');
  assert.equal(typeof searchSection, 'function');
  assert.equal(searchSection('/agentware/course/api/'), 'Learn');
  assert.equal(searchSection('/agentware/guides/example'), 'Agentware');
});

test('sitemap metadata validation rejects duplicate titles and empty HowTo steps', async () => {
  const { validatePageMetadata } = await import('../scripts/check-sitemap.mjs');
  const titles = new Map();
  validatePageMetadata({ url: 'https://docs.haikeilabs.com/one', title: 'One · Haikei docs', schemas: [{ '@type': 'TechArticle' }], titles });
  assert.throws(() => validatePageMetadata({ url: 'https://docs.haikeilabs.com/two', title: 'One · Haikei docs', schemas: [{ '@type': 'TechArticle' }], titles }), /duplicate title/i);
  assert.throws(() => validatePageMetadata({ url: 'https://docs.haikeilabs.com/three', title: 'Three · Haikei docs', schemas: [{ '@type': 'HowTo' }], titles }), /step/i);
});
