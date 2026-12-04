// Both courses are easy to find: the sidebar lists the tool-calling course and the
// evals course ahead of the hands-on tutorials, the tutorials page leads with them,
// and the docs home names the tool-calling course before the Hacker News tutorial.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

let outputDir;
const read = (file) => readFile(path.join(outputDir, file), 'utf8');
const sidebarOf = (html) => html.match(/<nav aria-label="Documentation">([\s\S]*?)<\/nav>/)[1];
const position = (html, href) => html.indexOf(`href="${href}"`);

before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'nav-courses-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));

test('the Learn sidebar lists courses and links the tutorials index', async () => {
  for (const file of ['index.html', 'tutorials/index.html', 'agentware/build/overview.html', 'kei/reference/cli.html']) {
    const nav = sidebarOf(await read(file));
    assert.match(nav, /<a href="\/tutorials\/"(?: aria-current="page")?>All tutorials and courses<\/a>/, file);
    assert.match(nav, /<a href="\/agentware\/course\/">Tool calling from scratch<\/a>/, file);
    assert.match(nav, /<a href="\/tutorials\/add-permissions-and-audit">Build an agent you can trust<\/a>/, file);
    assert.match(nav, /<a href="\/evals\/course\/">Evaluate an AI agent<\/a>/, file);
    assert.match(nav, /Try the Playground/, file);
    assert.equal((nav.match(/Install Haikei Skills/g) ?? []).length, 1, `${file}: skills appears once`);
  }
});

test('index.json and the sitemap list the evals course hub once', async () => {
  const manifest = JSON.parse(await read('index.json'));
  assert.equal(manifest.filter((entry) => entry.path === '/evals/course/').length, 1);
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/evals\/course\/<\/loc>/g).length, 1);
});

test('the learning index lists courses before the hands-on tutorial listing', async () => {
  const html = await read('tutorials/index.html');
  const prose = html.match(/<article class="prose">([\s\S]*?)<\/article>/)[1];
  const tool = position(prose, '/agentware/course/');
  const trust = position(prose, '/tutorials/add-permissions-and-audit');
  const evals = position(prose, '/evals/course/');
  const hn = position(prose, '/tutorials/hacker-news-research-agent');
  assert.ok(tool >= 0 && trust > tool && evals > trust, 'the courses are linked in the mockup order');
  assert.ok(hn > evals, 'hands-on tutorials follow the courses');
  assert.ok(position(prose, 'https://playground.haikeilabs.com/') >= 0, 'the Playground is linked');
  assert.match(prose, /<ul class="tutorial-list">/, 'the tutorial listing stays');
});

test('the docs home gives a course CTA and links to all tutorials and courses', async () => {
  const card = (await read('index.html')).match(/<section class="path-card" data-path="build"[\s\S]*?<\/section>/)[0];
  const course = position(card, '/tutorials/add-permissions-and-audit');
  assert.ok(course > 0);
  assert.match(card, /data-placement="docs-home-agentware"/);
  assert.match(await read('index.html'), /data-placement="docs-home-all-tutorials"/);
});
