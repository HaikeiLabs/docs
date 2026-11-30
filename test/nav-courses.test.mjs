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

test('the sidebar lists both courses before the hands-on tutorials', async () => {
  // Course pages show the course rail instead; the docs sidebar is on every other page.
  for (const file of ['index.html', 'tutorials/index.html', 'agentware/build/overview.html', 'kei/reference/cli.html']) {
    const nav = sidebarOf(await read(file));
    assert.match(nav, /<a href="\/agentware\/course\/"[^>]*>Course: tool calling from scratch<\/a>/, file);
    assert.match(nav, /<a href="\/evals\/course\/"[^>]*>Course: agent evals<\/a>/, file);
    const tutorial = position(nav, '/tutorials/hacker-news-research-agent');
    assert.ok(tutorial > 0, `${file}: the Hacker News tutorial stays in the nav`);
    assert.ok(position(nav, '/tutorials/add-permissions-and-audit') > 0, `${file}: the permissions tutorial stays in the nav`);
    assert.ok(position(nav, '/agentware/course/') < tutorial && position(nav, '/evals/course/') < tutorial, `${file}: courses come first`);
  }
});

test('index.json and the sitemap list the evals course hub once', async () => {
  const manifest = JSON.parse(await read('index.json'));
  assert.equal(manifest.filter((entry) => entry.path === '/evals/course/').length, 1);
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/evals\/course\/<\/loc>/g).length, 1);
});

test('the tutorials page leads with the courses, then the tutorials, then the Playground builders', async () => {
  const html = await read('tutorials/index.html');
  const prose = html.match(/<article class="prose">([\s\S]*?)<\/article>/)[1];
  const tool = position(prose, '/agentware/course/');
  const evals = position(prose, '/evals/course/');
  const hn = position(prose, '/tutorials/hacker-news-research-agent');
  const perms = position(prose, '/tutorials/add-permissions-and-audit');
  const builder = position(prose, 'https://playground.haikeilabs.com/builder');
  const evalBuilder = position(prose, 'https://playground.haikeilabs.com/evals');
  assert.ok(tool >= 0 && evals > tool, 'both courses are linked, tool calling first');
  assert.ok(hn > evals && perms > hn, 'the tutorials follow the courses');
  assert.ok(builder > perms && evalBuilder > perms, 'the Playground builders come last');
  assert.match(prose, /<ul class="tutorial-list">/, 'the tutorial listing stays');
});

test('the docs home names the tool-calling course before the Hacker News tutorial', async () => {
  const card = (await read('index.html')).match(/<section class="path-card" data-path="build"[\s\S]*?<\/section>/)[0];
  const course = position(card, '/agentware/course/');
  assert.ok(course > 0 && course < position(card, '/tutorials/hacker-news-research-agent'));
  assert.match(card, /data-placement="docs-home-quickstart"/, 'the quickstart placement hook stays');
});
