// Both courses are easy to find: the sidebar lists the tool-calling course and the
// evals course ahead of the hands-on tutorials, the tutorials page leads with them,
// and the docs home names the tool-calling course before the Hacker News tutorial.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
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

test('the Learn sidebar lists the courses, then the guides, with a highlighted Start here entry (B1, R20)', async () => {
  for (const file of ['index.html', 'builds/index.html', 'agentware/build/overview.html', 'kei/reference/cli.html']) {
    const nav = sidebarOf(await read(file));
    const learnTree = nav.match(/<div class="nav-product-tree" data-nav-tree="learn"[\s\S]*?<\/div>/)[0];
    assert.deepEqual([...learnTree.matchAll(/nav-section">([^<]+)</g)].map((match) => match[1]), ['Courses', 'Builds']);
    // B1: the recommended entry point is highlighted.
    assert.match(learnTree, /<li class="nav-start-here"><a href="\/builds\/"(?: aria-current="page")?>Start here<\/a>/);
    assert.match(nav, /<a href="\/agentware\/course\/">Intro to tool calls<\/a>/, file);
    assert.match(nav, /<a href="\/builds\/build-an-agent-you-can-trust\/">Build an agent you can trust<\/a>/, file);
    assert.match(nav, /<a href="\/evals\/course\/">Evaluate an AI agent<\/a>/, file);
    // R8: the home leaves the sidebar's Playground link out.
    if (file !== 'index.html') assert.match(nav, /href="https:\/\/playground\.haikeilabs\.com\/\?source=docs-sidebar-learn-playground" data-placement="docs-sidebar-learn-playground">Try the Playground/, file);
    assert.equal((nav.match(/>Install Haikei Skills</g) ?? []).length, 1, `${file}: skills appears once`);
  }
});

// A course's pages in reading order: each lesson, then the parts its first page lists.
async function pagesOf(dir, ids) {
  const pages = [];
  for (const id of ids) {
    const list = (await read(`${dir}/${id}/index.html`)).match(/<nav class="lesson-parts"[\s\S]*?<\/nav>/)?.[0] ?? '';
    pages.push(id, ...[...list.matchAll(/<a href="[^"]*\/([^/"]+)\/"/g)].map((match) => `${id}/${match[1]}`));
  }
  return pages;
}

test('lesson previous/next render as buttons on every lesson (B5)', async () => {
  for (const [dir, ids] of [
    ['agentware/course', ['tool-call', 'schema', 'api', 'tags', 'reasoning', 'mcp', 'loop', 'build-time', 'runtime', 'gaps']],
    ['evals/course', ['what-to-evaluate', 'a-case', 'graders', 'skill-evals', 'same-cases-many-models', 'reading-a-report', 'release-gate', 'build-one']],
    ['builds/build-an-agent-you-can-trust', ['setup', 'the-tool', 'run', 'policy', 'audit', 'kei', 'see-it', 'your-tool']],
  ]) {
    const pages = await pagesOf(dir, ids);
    for (const id of pages) {
      const html = await read(`${dir}/${id}/index.html`);
      const pager = html.match(/<nav class="course-pager"[\s\S]*?<\/nav>/)[0];
      const links = pager.match(/<a [^>]*>/g) ?? [];
      assert.ok(links.length >= 1, `${dir}/${id}: the pager has a link`);
      for (const link of links) {
        // The first page goes back to the course overview, which is not a previous lesson.
        if (id === ids[0] && link === links[0]) assert.doesNotMatch(link, /rel=/, `${dir}/${id}: ${link}`);
        else assert.match(link, /rel="(?:prev|next)"/, `${dir}/${id}: ${link} keeps its rel`);
      }
    }
    const first = await read(`${dir}/${ids[0]}/index.html`);
    assert.doesNotMatch(first, /rel="prev"/, `${dir}: the first lesson has no previous`);
    const last = await read(`${dir}/${pages.at(-1)}/index.html`);
    assert.doesNotMatch(last, /rel="next"/, `${dir}: the last page has no next`);
  }
  const css = await readFile('assets/course/course.css', 'utf8');
  assert.match(css, /\.course-pager a \{[^}]*border: 1px solid[^}]*border-radius: 9999px/, 'the links look like buttons');
});

test('course hub lesson groups render as ordered lists (D3)', async () => {
  const hub = await read('agentware/course/index.html');
  const groups = hub.match(/<div class="prose"><h2>[\s\S]*?<\/div><\/div>/)[0];
  assert.match(groups, /<h2>Foundations<\/h2><ol class="tutorial-list" start="1">/);
  assert.match(groups, /<h2>Hands on<\/h2><ol class="tutorial-list" start="7">/);
  assert.match(groups, /<h2>Agentware<\/h2><ol class="tutorial-list" start="8">/);
  assert.doesNotMatch(groups, /<ul class="tutorial-list">/);
  assert.match(groups, /<strong><span data-check><\/span>1\. What is a tool call\?<\/strong>/);
  for (const file of ['evals/course/index.html', 'builds/build-an-agent-you-can-trust/index.html']) {
    assert.match(await read(file), /<ol class="tutorial-list" start="1">/, file);
  }
});

test('index.json and the sitemap list the evals course hub once', async () => {
  const manifest = JSON.parse(await read('index.json'));
  assert.equal(manifest.filter((entry) => entry.path === '/evals/course/').length, 1);
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/evals\/course\/<\/loc>/g).length, 1);
});

test('Tutorial 2 builds a course hub and eight lesson routes with the agent event id', async () => {
  const hub = await read('builds/build-an-agent-you-can-trust/index.html');
  assert.match(hub, /data-course-hub/);
  assert.match(hub, /data-course="agent"/);
  const ids = ['setup', 'the-tool', 'run', 'policy', 'audit', 'kei', 'see-it', 'your-tool'];
  for (const id of ids) {
    const lesson = await read(`builds/build-an-agent-you-can-trust/${id}/index.html`);
    assert.match(lesson, /data-course="agent"/);
    assert.match(lesson, new RegExp(`href="/builds/build-an-agent-you-can-trust/${id}/"`));
  }
  const sitemap = await read('sitemap.xml');
  assert.equal(sitemap.match(/<loc>[^<]*\/builds\/build-an-agent-you-can-trust\//g).length, 1 + (await pagesOf('builds/build-an-agent-you-can-trust', ids)).length);
});

test('the learning index lists courses before the hands-on tutorial listing', async () => {
  const html = await read('builds/index.html');
  const prose = html.match(/<article class="prose">([\s\S]*?)<\/article>/)[1];
  assert.match(prose, /<h2>Builds<\/h2>/);
  assert.doesNotMatch(prose, /<h2>Tutorials<\/h2>/);
  const tool = position(prose, '/agentware/course/');
  const trust = position(prose, '/builds/build-an-agent-you-can-trust/');
  const evals = position(prose, '/evals/course/');
  const hn = position(prose, '/builds/hacker-news-research-agent');
  assert.ok(tool >= 0 && evals > tool && trust > evals, 'the courses are linked in the mockup order');
  assert.equal(hn, -1, 'retired Hacker News page is not listed');
  const builds = prose.match(/<h2>Builds<\/h2>(<ul class="tutorial-list is-compact">[\s\S]*?<\/ul>)/);
  assert.ok(builds, 'one Builds list uses the existing cards');
  assert.deepEqual([...builds[1].matchAll(/<li><a href="([^"]+)/g)].map(match => match[1]), ['/builds/build-an-agent-you-can-trust/', '/builds/add-permissions-and-audit']);
  assert.equal((prose.match(/<h2>Builds<\/h2>/g) ?? []).length, 1);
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
    const index = await readFile(path.join(root, 'dist/builds/index.html'), 'utf8');
    const guide = await readFile(path.join(root, 'dist/guides/example/index.html'), 'utf8');
    assert.match(index, /href="\/guides\/example\/"[^>]*><strong>Example guide<\/strong>/);
    // B1+D2: the guide joins the single merged Learn menu.
    const learnTree = sidebarOf(guide).match(/<div class="nav-product-tree" data-nav-tree="learn"[\s\S]*?<\/div>/)[0];
    assert.match(learnTree, /<a href="\/guides\/example\/" aria-current="page">Example guide<\/a>/);
    assert.match(guide, /data-nav-tree="learn"(?! hidden)/);
    assert.match(guide, /Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use/);
    assert.match(guide, /href="\/kei\/guides\/how-kei-fits-your-harness">How Kei fits your coding agent/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('the agent course introduces Kei', async () => {
  // The Agentware and evals pages leave it out; setup-vocab.test.mjs checks that.
  for (const file of ['builds/build-an-agent-you-can-trust/index.html', 'builds/build-an-agent-you-can-trust/setup/index.html']) {
    const html = await read(file);
    assert.match(html, /Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use/ , file);
    assert.match(html, /href="\/kei\/guides\/how-kei-fits-your-harness">How Kei fits your coding agent/, file);
  }
});

test('course hubs go from the intro to Start lesson 1 with no Playground card (B3, D2b)', async () => {
  for (const file of ['agentware/course/index.html', 'evals/course/index.html', 'builds/build-an-agent-you-can-trust/index.html']) {
    const html = await read(file);
    assert.doesNotMatch(html, /class="playground-card"/, file);
    assert.match(html, /<\/article><p><a class="button-primary" href="[^"]+">Start lesson 1<\/a><\/p>/, file);
  }
});

test('only the last page of each course carries the playground card (D2b)', async () => {
  for (const [dir, ids, target] of [
    ['agentware/course', ['tool-call', 'schema', 'api', 'tags', 'reasoning', 'mcp', 'loop', 'build-time', 'runtime', 'gaps'], '/loop'],
    ['evals/course', ['what-to-evaluate', 'a-case', 'graders', 'skill-evals', 'same-cases-many-models', 'reading-a-report', 'release-gate', 'build-one'], '/evals'],
    ['builds/build-an-agent-you-can-trust', ['setup', 'the-tool', 'run', 'policy', 'audit', 'kei', 'see-it', 'your-tool'], '/builder'],
  ]) {
    const pages = await pagesOf(dir, ids);
    for (const [index, id] of pages.entries()) {
      const html = await read(`${dir}/${id}/index.html`);
      if (index === pages.length - 1) {
        assert.match(html, /class="playground-card"/, `${dir}/${id}`);
        assert.ok(html.includes(`https://playground.haikeilabs.com${target}?source=docs-lesson-playground`), `${dir}/${id} target`);
      } else {
        assert.doesNotMatch(html, /class="playground-card"/, `${dir}/${id}: card only on the last lesson`);
      }
    }
  }
});

test('course lessons keep outbound links at the lesson end (B3)', async () => {
  for (const dir of ['agentware/course/lessons', 'evals/course/lessons', 'builds/agent-course/lessons']) {
    const files = (await readdir(new URL(`../content/${dir}`, import.meta.url), { recursive: true })).filter(name => name.endsWith('.md'));
    for (const name of files) {
      const raw = await readFile(new URL(`../content/${dir}/${name}`, import.meta.url), 'utf8');
      // A lesson with parts ends on its last part.
      const [lesson, part] = name.replace(/\.md$/, '').split('/');
      const parts = [...((await readFile(new URL(`../content/${dir}/${lesson}.md`, import.meta.url), 'utf8')).match(/^parts:\n((?:  - .+\n)+)/m)?.[1] ?? '').matchAll(/- (.+)/g)].map(match => match[1]);
      if (part !== parts.at(-1)) assert.doesNotMatch(raw, /\]\((\/|https?:)/, `${dir}/${name}: only the last page of a lesson links out (B3)`);
      const lastWidget = raw.lastIndexOf('[widget:');
      for (const match of raw.matchAll(/\]\((\/[^)#]*|https?:[^)#]*)/g)) {
        const position = match.index;
        assert.ok(lastWidget === -1 || position > lastWidget, `${dir}/${name}: outbound link ${match[1]} sits mid-lesson; course lessons link out only at the end (B3)`);
      }
    }
  }
});

test('course pages expose their source Markdown and quickstart redirects', async () => {
  for (const [htmlFile, markdownFile] of [
    ['agentware/course/index.html', 'agentware/course/index.md'],
    ['agentware/course/tool-call/index.html', 'agentware/course/lessons/tool-call.md'],
    ['evals/course/what-to-evaluate/index.html', 'evals/course/lessons/what-to-evaluate.md'],
    ['builds/build-an-agent-you-can-trust/setup/index.html', 'builds/agent-course/lessons/setup.md'],
  ]) {
    assert.ok((await read(markdownFile)).length > 0, markdownFile);
    assert.ok((await read(htmlFile)).includes(`href="/${markdownFile}" data-page-action="view_markdown"`), htmlFile);
  }
  const redirects = await read('_redirects');
  assert.match(redirects, /^\/agentware\/build\/quickstart \/agentware\/build\/overview 301$/m);
  assert.match(redirects, /^\/kei\/quickstart \/kei\/get-started\/bring-your-agent 301$/m);
});

test('the docs home gives a course CTA and links to all tutorials and courses', async () => {
  const card = (await read('index.html')).match(/<div class="path-card" data-path="build"[\s\S]*?<\/ul><\/div>/)[0];
  const course = position(card, '/builds/build-an-agent-you-can-trust/');
  assert.ok(course > 0);
  assert.match(card, /data-placement="docs-home-agentware"/);
  assert.match(await read('index.html'), /data-placement="docs-home-all-tutorials"/);
});
