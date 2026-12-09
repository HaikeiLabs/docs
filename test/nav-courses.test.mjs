// Both courses are easy to find: the sidebar lists the tool-calling course and the
// evals course ahead of the hands-on tutorials, the tutorials page leads with them,
// and the docs home names the tool-calling course before the Hacker News tutorial.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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
    assert.match(nav, /<a href="\/agentware\/course\/">Intro to tool calls<\/a>/, file);
    assert.match(nav, /<a href="\/tutorials\/build-an-agent-you-can-trust\/">Build an agent you can trust<\/a>/, file);
    assert.match(nav, /<a href="\/evals\/course\/">Evaluate an AI agent<\/a>/, file);
    assert.match(nav, /href="https:\/\/playground\.haikeilabs\.com\/\?source=docs-sidebar-learn-playground" data-placement="docs-sidebar-learn-playground">Try the Playground/, file);
    assert.equal((nav.match(/Install Haikei Skills/g) ?? []).length, 1, `${file}: skills appears once`);
  }
});

test('index.json and the sitemap list the evals course hub once', async () => {
  const manifest = JSON.parse(await read('index.json'));
  assert.equal(manifest.filter((entry) => entry.path === '/evals/course/').length, 1);
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/evals\/course\/<\/loc>/g).length, 1);
});

test('Tutorial 2 builds a course hub and eight lesson routes with the agent event id', async () => {
  const hub = await read('tutorials/build-an-agent-you-can-trust/index.html');
  assert.match(hub, /data-course-hub/);
  assert.match(hub, /data-course="agent"/);
  const ids = ['setup', 'the-tool', 'run', 'policy', 'audit', 'kei', 'see-it', 'your-tool'];
  for (const id of ids) {
    const lesson = await read(`tutorials/build-an-agent-you-can-trust/${id}/index.html`);
    assert.match(lesson, /data-course="agent"/);
    assert.match(lesson, new RegExp(`href="/tutorials/build-an-agent-you-can-trust/${id}/"`));
  }
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/tutorials\/build-an-agent-you-can-trust\//g).length, 9);
});

test('the learning index lists courses before the hands-on tutorial listing', async () => {
  const html = await read('tutorials/index.html');
  const prose = html.match(/<article class="prose">([\s\S]*?)<\/article>/)[1];
  assert.match(prose, /<h2>Guides<\/h2>/);
  assert.doesNotMatch(prose, /<h2>Tutorials<\/h2>/);
  const tool = position(prose, '/agentware/course/');
  const trust = position(prose, '/tutorials/build-an-agent-you-can-trust/');
  const evals = position(prose, '/evals/course/');
  const hn = position(prose, '/tutorials/hacker-news-research-agent');
  assert.ok(tool >= 0 && trust > tool && evals > trust, 'the courses are linked in the mockup order');
  assert.ok(hn > evals, 'tutorial pages appear in the guides list');
  for (const path of ['/builder/task', '/evals', '/policy', '/play']) {
    assert.match(prose, new RegExp(`href="https://playground\\.haikeilabs\\.com${path.replaceAll('/', '\\/')}\\?source=docs-learn-playground-[a-z-]+"`));
  }
  assert.match(prose, /<ul class="tutorial-list">/, 'the tutorial listing stays');
});

test('guide front matter joins the Learn index and sidebar', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'learn-guides-'));
  try {
    const contentDir = path.join(root, 'content');
    await cp('content', contentDir, { recursive: true });
    await mkdir(path.join(contentDir, 'guides'), { recursive: true });
    await writeFile(path.join(contentDir, 'guides/example.md'), '---\ntitle: Example guide\ndescription: An example guide.\ntype: read-and-use\nproduct: kei\nsection: guides\n---\n\n# Example guide\n\nGuide text.\n');
    await buildDocs({ contentDir, outputDir: path.join(root, 'dist') });
    const index = await readFile(path.join(root, 'dist/tutorials/index.html'), 'utf8');
    const guide = await readFile(path.join(root, 'dist/guides/example/index.html'), 'utf8');
    assert.match(index, /href="\/guides\/example\/"[^>]*><strong>Example guide<\/strong>/);
    assert.match(sidebarOf(guide), /<summary class="nav-section">Guides<\/summary>/);
    assert.match(guide, /data-nav-tree="learn"(?! hidden)/);
    assert.match(guide, /Kei adds guardrails, tool-call policies, model routing and audit logs inside the harness you already use/);
    assert.match(guide, /href="\/guides\/how-kei-fits-your-harness\/">How Kei fits your harness/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('Build, course hubs and lessons introduce Kei', async () => {
  for (const file of ['agentware/build/overview.html', 'agentware/course/index.html', 'evals/course/index.html', 'tutorials/build-an-agent-you-can-trust/index.html', 'agentware/course/tool-call/index.html', 'evals/course/what-to-evaluate/index.html', 'tutorials/build-an-agent-you-can-trust/setup/index.html']) {
    const html = await read(file);
    assert.match(html, /Kei adds guardrails, tool-call policies, model routing and audit logs inside the harness you already use/ , file);
    assert.match(html, /href="\/guides\/how-kei-fits-your-harness\/">How Kei fits your harness/, file);
  }
});

test('course hubs and tutorials have matching Playground cards with attributed tool and home links', async () => {
  const pages = [
    ['agentware/course/index.html', 'docs-course-agentware-playground', '/builder/task'],
    ['evals/course/index.html', 'docs-course-evals-playground', '/evals'],
    ['tutorials/build-an-agent-you-can-trust/index.html', 'docs-course-agent-playground', '/policy'],
  ];
  for (const [file, placement, path] of pages) {
    const html = await read(file);
    assert.match(html, new RegExp(`href="https://playground\\.haikeilabs\\.com${path.replaceAll('/', '\\/')}\\?source=${placement}" data-placement="${placement}"`), file);
    assert.match(html, new RegExp(`href="https://playground\\.haikeilabs\\.com/\\?source=${placement}-home" data-placement="${placement}-home">Playground home`), file);
    assert.ok(html.indexOf('class="playground-card"') > html.indexOf('</article>') || file.startsWith('tutorials/'), `${file}: card follows the course intro`);
  }
});

test('every lesson links to its course playground', async () => {
  for (const [dir, ids, target] of [
    ['agentware/course', ['tool-call', 'schema', 'api', 'tags', 'reasoning', 'mcp', 'loop', 'build-time', 'runtime', 'gaps'], '/loop'],
    ['evals/course', ['what-to-evaluate', 'a-case', 'graders', 'skill-evals', 'same-cases-many-models', 'reading-a-report', 'release-gate', 'build-one'], '/evals'],
    ['tutorials/build-an-agent-you-can-trust', ['setup', 'the-tool', 'run', 'policy', 'audit', 'kei', 'see-it', 'your-tool'], '/builder'],
  ]) {
    for (const id of ids) {
      const html = await read(`${dir}/${id}/index.html`);
      assert.match(html, /class="playground-card"/, `${dir}/${id}`);
      assert.ok(html.includes(`https://playground.haikeilabs.com${target}?source=docs-lesson-playground`), `${dir}/${id} target`);
    }
  }
});

test('course pages expose their source Markdown and quickstart redirects', async () => {
  for (const [htmlFile, markdownFile] of [
    ['agentware/course/index.html', 'agentware/course/index.md'],
    ['agentware/course/tool-call/index.html', 'agentware/course/lessons/tool-call.md'],
    ['evals/course/what-to-evaluate/index.html', 'evals/course/lessons/what-to-evaluate.md'],
    ['tutorials/build-an-agent-you-can-trust/setup/index.html', 'tutorials/agent-course/lessons/setup.md'],
  ]) {
    assert.ok((await read(markdownFile)).length > 0, markdownFile);
    assert.ok((await read(htmlFile)).includes(`href="/${markdownFile}" data-page-action="view_markdown"`), htmlFile);
  }
  const redirects = await read('_redirects');
  assert.match(redirects, /^\/agentware\/build\/quickstart \/agentware\/build\/overview 301$/m);
  assert.match(redirects, /^\/kei\/quickstart \/kei\/get-started\/bring-your-agent 301$/m);
});

test('the docs home gives a course CTA and links to all tutorials and courses', async () => {
  const card = (await read('index.html')).match(/<section class="path-card" data-path="build"[\s\S]*?<\/section>/)[0];
  const course = position(card, '/tutorials/build-an-agent-you-can-trust/');
  assert.ok(course > 0);
  assert.match(card, /data-placement="docs-home-agentware"/);
  assert.match(await read('index.html'), /data-placement="docs-home-all-tutorials"/);
});
