import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs, headersFile, maxHeaderRules } from '../scripts/build.mjs';

const immutable = 'public, max-age=31536000, immutable';
const legacy = 'public, max-age=300, stale-while-revalidate=86400';
const images = 'public, max-age=86400, stale-while-revalidate=604800';
const data = 'public, max-age=300, stale-while-revalidate=3600';
const hourly = 'public, max-age=3600';

// Cloudflare Pages _headers: a rule is a path pattern line, then indented "Name: value"
// lines. A splat (*) matches anything, slashes included; a :placeholder matches one
// path segment (no slash).
function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('/')) rules.push({ pattern: line.trim(), headers: {} });
    else if (/^\s+\S/.test(line)) {
      const at = line.indexOf(':');
      rules.at(-1).headers[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
    }
  }
  return rules;
}
const matcher = pattern => new RegExp(`^${pattern.split(/(\*|:[A-Za-z]\w*)/).map(part => part === '*' ? '.*' : part.startsWith(':') && part.length > 1 ? '[^/]+' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('')}$`);
const cacheRulesFor = (rules, url) => rules.filter(rule => rule.headers['cache-control'] && matcher(rule.pattern).test(url));

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else files.push(file);
  }
  return files;
}

// Every URL the deployment serves: each file by its path, and each HTML page by its route.
async function servedUrls(outputDir) {
  const urls = [];
  for (const file of await walk(outputDir)) {
    const url = `/${path.relative(outputDir, file).split(path.sep).join('/')}`;
    if (['/_headers', '/_redirects'].includes(url)) continue;
    urls.push(url);
    if (url.endsWith('/index.html')) urls.push(url.slice(0, -'index.html'.length));
    else if (url.endsWith('.html')) urls.push(url.slice(0, -'.html'.length));
  }
  return urls;
}

async function withBuild(fn) {
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'cache-headers-'));
  try {
    await buildDocs({ outputDir, courseDir: 'test/fixtures/course/agentware' });
    const hash = (await readdir(path.join(outputDir, 'assets/v')))[0];
    return await fn({ outputDir, hash, rules: parseHeaders(await readFile(path.join(outputDir, '_headers'), 'utf8')) });
  } finally { await rm(outputDir, { recursive: true, force: true }); }
}

test('_headers stays within the Cloudflare Pages limit of 100 rules', () => withBuild(({ rules }) => {
  assert.equal(maxHeaderRules, 100);
  assert.ok(rules.length <= maxHeaderRules, `${rules.length} rules`);
}));

test('no served path is matched by two rules that both set Cache-Control', () => withBuild(async ({ outputDir, rules }) => {
  const urls = await servedUrls(outputDir);
  assert.ok(urls.length > 100);
  for (const url of urls) {
    const matched = cacheRulesFor(rules, url);
    assert.ok(matched.length <= 1, `${url}: ${matched.map(rule => rule.pattern).join(', ')}`);
  }
}));

test('each asset type gets its Cache-Control from exactly one rule', () => withBuild(({ hash, rules }) => {
  const expected = {
    [`/assets/v/${hash}/site.css`]: immutable,
    [`/assets/v/${hash}/brand.css`]: immutable,
    [`/assets/v/${hash}/course/course.js`]: immutable,
    [`/assets/v/${hash}/course/widgets/debugger.js`]: immutable,
    '/assets/site.css': legacy,
    '/assets/site.js': legacy,
    '/assets/brand.css': legacy,
    '/assets/course/course.js': legacy,
    '/assets/course/widgets/cycle.css': legacy,
    '/assets/images/course-og.png': images,
    '/assets/images/favicon.svg': images,
    '/assets/images/harness-setup/x.png': images,
    '/assets/social/share-docs-1200x627.png': images,
    '/agentware/course/data/logs.json': data,
    '/evals/course/data/compare-graders.json': data,
    '/sitemap.xml': hourly,
    '/robots.txt': hourly,
  };
  for (const [url, value] of Object.entries(expected)) {
    const matched = cacheRulesFor(rules, url);
    assert.equal(matched.length, 1, `${url}: ${matched.map(rule => rule.pattern).join(', ')}`);
    assert.equal(matched[0].headers['cache-control'], value, url);
  }
}));

// HTML, index.json and the .md copies keep the Pages default (public, max-age=0,
// must-revalidate): a deploy shows at once, and kei docs sees new pages at once.
test('HTML, index.json and Markdown copies get no Cache-Control rule', () => withBuild(({ rules }) => {
  for (const url of ['/', '/index.html', '/404.html', '/agentware/course/', '/agentware/course/loop/', '/evals/course/graders/', '/agentware/build/overview', '/index.json', '/agentware/build/overview.md']) {
    assert.deepEqual(cacheRulesFor(rules, url), [], url);
  }
}));

test('the Markdown copies keep their canonical Link rules next to the cache rules', () => withBuild(({ rules }) => {
  const overview = rules.find(rule => rule.pattern === '/agentware/build/overview.md');
  assert.equal(overview.headers.link, '<https://docs.haikeilabs.com/agentware/build/overview>; rel="canonical"');
}));

test('the rule guard counts the cache rules as well as the Markdown copies', () => {
  const pages = count => Array.from({ length: count }, (_, i) => ({ relativePath: `kei/page-${i}.md` }));
  const assets = [['site.css'], ['course/course.js']];
  const fixed = parseHeaders(headersFile([], assets)).length;
  assert.ok(fixed > 0);
  assert.equal(parseHeaders(headersFile(pages(maxHeaderRules - fixed), assets)).length, maxHeaderRules);
  assert.throws(() => headersFile(pages(maxHeaderRules - fixed + 1), assets), new RegExp(`_headers would need ${maxHeaderRules + 1} rules .*Cloudflare Pages allows ${maxHeaderRules}`));
});

test('every Markdown copy is noindex while the home Markdown copy has a canonical link header', () => withBuild(({ rules }) => {
  const noindex = rules.find(rule => rule.pattern === '/*.md');
  assert.equal(noindex.headers['x-robots-tag'], 'noindex');
  const home = rules.find(rule => rule.pattern === '/index.md');
  assert.equal(home.headers.link, '<https://docs.haikeilabs.com/>; rel="canonical"');
}));
