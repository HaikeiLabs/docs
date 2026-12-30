import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs, hiddenNavGroups, loadDocs } from '../scripts/build.mjs';

const assetsDir = new URL('../assets/', import.meta.url).pathname;
let outputDir;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-nesting-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const keiTree = (html) => html.match(/data-nav-tree="kei"[\s\S]*?<\/div>/)[0];
// The body of one sidebar group, and the links in it that show before any arrow is opened.
const group = (tree, name) => tree.slice(tree.indexOf(`<summary class="nav-section">${name}</summary>`)).split('<summary class="nav-section">')[1];
const topLinks = (body) => [...body.replace(/<details class="nav-children"[\s\S]*?<\/details>/g, '').matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]);

test('Kei Get started opens to five links', async () => {
  assert.deepEqual(topLinks(group(keiTree(await built('kei/reference/cli.html')), 'Get started')), [
    '/kei/get-started/install-the-cli', '/kei/get-started/bring-your-agent', '/quickstart/first-policies', '/get-started', '/skills/',
  ]);
});

test('every Agentware and Kei group opens to at most seven links', async () => {
  const html = await built('kei/reference/cli.html');
  for (const product of ['agentware', 'kei']) {
    const tree = html.match(new RegExp(`data-nav-tree="${product}"[\\s\\S]*?</div>`))[0];
    for (const [, name] of tree.matchAll(/<summary class="nav-section">([^<]+)</g)) {
      const count = topLinks(group(tree, name)).length;
      assert.ok(count > 0 && count <= 7, `${product}, ${name}: ${count}`);
    }
  }
});

test('nested pages open on their parent and on themselves, and stay closed elsewhere', async () => {
  const nested = async (file) => keiTree(await built(file)).match(/<a href="\/kei\/get-started\/bring-your-agent"[^>]*>[^<]+<\/a><details class="nav-children"( open)?>/)[1];
  assert.equal(await nested('kei/get-started/bring-your-agent.html'), ' open');
  assert.equal(await nested('quickstart/codex.html'), ' open');
  assert.equal(await nested('kei/reference/cli.html'), undefined);
});

test('every nested page is in the sidebar', async () => {
  const tree = await built('kei/reference/cli.html');
  const nested = (await loadDocs()).filter((page) => page.nav_parent && !hiddenNavGroups.has(page.nav_group));
  assert.ok(nested.length > 0);
  for (const page of nested) assert.ok(tree.includes(`href="/${page.relativePath.replace(/\.md$/, '')}"`), page.relativePath);
});

test('Next goes from a parent to the next step, and from a nested page to its neighbor', async () => {
  const next = async (file) => (await built(file)).match(/class="pager-next" href="([^"]+)"/)[1];
  assert.equal(await next('kei/get-started/install-the-cli.html'), '/kei/get-started/bring-your-agent');
  assert.equal(await next('kei/get-started/bring-your-agent.html'), '/quickstart/first-policies');
  assert.equal(await next('quickstart/claude-code.html'), '/quickstart/codex');
  assert.equal(await next('quickstart/open-webui.html'), '/quickstart/de-claude');
  assert.equal(await next('quickstart/de-claude.html'), '/quickstart/de-claude-scan');
  assert.equal(await next('quickstart/de-claude-verify.html'), '/quickstart/first-policies');
});

test('nav_parent must name a top-level page in the same group', async () => {
  const page = (title, nav) => `---\ntitle: ${title}\ndescription: Test page.\ntype: read-and-use\nproduct: kei\n${nav}---\n\nBody.\n`;
  const build = async (nav) => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-parent-'));
    const contentDir = path.join(root, 'content');
    try {
      await mkdir(path.join(contentDir, 'kei/get-started'), { recursive: true });
      const files = { hub: page('Hub', 'nav_group: Get started\n'), step: page('Step', 'nav_group: Get started\nnav_parent: kei/get-started/hub\n'), child: page('Child', nav) };
      for (const [name, text] of Object.entries(files)) await writeFile(path.join(contentDir, `kei/get-started/${name}.md`), text);
      await buildDocs({ contentDir, assetsDir, outputDir: path.join(root, 'dist') });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  };
  await assert.rejects(build('nav_group: Get started\nnav_parent: kei/get-started/missing\n'), /child\.md: nav_parent kei\/get-started\/missing\.md is not a page/);
  await assert.rejects(build('nav_group: Get started\nnav_parent: kei/get-started/step\n'), /step\.md is nested itself/);
  await assert.rejects(build('nav_group: Workspaces\nnav_parent: kei/get-started/hub\n'), /must be in the same nav_group/);
});

test('hidden groups are listed nowhere, and their pages still open', async () => {
  assert.deepEqual([...hiddenNavGroups], ['Connect data', 'Custom connectors']);
  const manifest = JSON.parse(await built('index.json')).map((entry) => entry.path);
  for (const page of (await loadDocs()).filter((entry) => hiddenNavGroups.has(entry.nav_group))) {
    const url = `/${page.relativePath.replace(/\.md$/, '')}`;
    assert.ok(!manifest.includes(url), url);
    assert.ok((await built(`${url.slice(1)}.html`)).includes('<h1'), url);
  }
  const html = await built('kei/connectors/connectors.html');
  assert.match(html, /<h1[^>]*>Connect a data source/);
  assert.doesNotMatch(keiTree(html), /Connect data|Custom connectors|\/kei\/connectors\//);
});
