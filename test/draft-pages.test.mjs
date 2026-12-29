import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { checkLinks } from '../scripts/check-links.mjs';

const assetsDir = new URL('../assets/', import.meta.url).pathname;
const page = (title, extra = '', body = 'Example text.') => `---\ntitle: ${title}\ndescription: An example page.\ntype: read-and-use\nproduct: agentware\n${extra}---\n\n${body}\n`;
async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'draft-docs-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  await mkdir(path.join(contentDir, 'agentware/build'), { recursive: true });
  await mkdir(path.join(contentDir, 'builds'), { recursive: true });
  await writeFile(path.join(contentDir, 'agentware/build/overview.md'), page('Agentware'));
  await writeFile(path.join(contentDir, 'builds/public.md'), page('Public page'));
  return { root, contentDir, outputDir, assetsDir };
}
async function allFiles(dir, root = dir) {
  const result = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) result.push(...await allFiles(p, root));
    else result.push([path.relative(root, p), await readFile(p)]);
  }
  return result.sort(([a], [b]) => a.localeCompare(b));
}
test('draft overview and parts are absent by default and visible with noindex in preview', async () => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.contentDir, 'builds/hidden.md'), page('Hidden unique draft', 'draft: true\nparts: [hidden-part]\n'));
    await writeFile(path.join(f.contentDir, 'builds/hidden-part.md'), page('Hidden unique part'));
    await buildDocs(f);
    const files = await allFiles(f.outputDir);
    for (const [name, bytes] of files) {
      assert.doesNotMatch(name, /hidden/);
      if (!name.startsWith('assets/')) assert.doesNotMatch(bytes.toString(), /hidden(?:-part| unique|\.md|\.html)/i, name);
    }
    process.env.DOCS_INCLUDE_DRAFTS = '1';
    await buildDocs(f);
    for (const name of ['hidden', 'hidden-part']) {
      const html = await readFile(path.join(f.outputDir, `builds/${name}.html`), 'utf8');
      assert.match(html, /<meta name="robots" content="noindex/);
      assert.match(html, /\bDraft\b/);
      assert.ok(await readFile(path.join(f.outputDir, `builds/${name}.md`)));
    }
  } finally { delete process.env.DOCS_INCLUDE_DRAFTS; await rm(f.root, { recursive: true, force: true }); }
});
test('published links to drafts fail even when drafts are included', async () => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.contentDir, 'builds/hidden.md'), page('Hidden', 'draft: true\n'));
    await writeFile(path.join(f.contentDir, 'builds/public.md'), page('Public', '', '[Hidden](/builds/hidden)'));
    await assert.rejects(checkLinks(f.contentDir), /published.*draft/i);
  } finally { await rm(f.root, { recursive: true, force: true }); }
});
test('including drafts changes nothing in a site without drafts', async () => {
  const f = await fixture();
  try {
    await buildDocs(f); const before = await allFiles(f.outputDir);
    process.env.DOCS_INCLUDE_DRAFTS = '1'; await buildDocs(f); const after = await allFiles(f.outputDir);
    assert.deepEqual(after, before);
  } finally { delete process.env.DOCS_INCLUDE_DRAFTS; await rm(f.root, { recursive: true, force: true }); }
});
test('production workflows and build scripts do not enable drafts', async () => {
  const workflows = new URL('../.github/workflows/', import.meta.url);
  for (const name of await readdir(workflows)) assert.doesNotMatch(await readFile(new URL(name, workflows), 'utf8'), /DOCS_INCLUDE_DRAFTS/);
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  for (const [name, command] of Object.entries(pkg.scripts)) if (name.startsWith('build')) assert.doesNotMatch(command, /DOCS_INCLUDE_DRAFTS/);
});
test('draft course lessons and their parts are excluded and previewed as drafts', async () => {
  const { cp } = await import('node:fs/promises');
  const f = await fixture();
  try {
    await cp('test/fixtures/course/agentware', path.join(f.contentDir, 'agentware/course'), { recursive: true });
    const lesson = path.join(f.contentDir, 'agentware/course/lessons/api.md');
    const source = await readFile(lesson, 'utf8');
    await writeFile(lesson, source.replace(/^---\n/, '---\ndraft: true\n'));
    await buildDocs(f);
    const output = await allFiles(f.outputDir);
    assert.ok(!output.some(([name]) => name.startsWith('agentware/course/api/')));
    assert.doesNotMatch((await readFile(path.join(f.outputDir, 'agentware/course/index.html'), 'utf8')), /href="\/agentware\/course\/api\//);
    process.env.DOCS_INCLUDE_DRAFTS = '1';
    await buildDocs(f);
    const html = await readFile(path.join(f.outputDir, 'agentware/course/api/index.html'), 'utf8');
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.match(html, /\bDraft\b/);
  } finally { delete process.env.DOCS_INCLUDE_DRAFTS; await rm(f.root, { recursive: true, force: true }); }
});
test('published links to an inherited draft course part fail', async () => {
  const f = await fixture();
  try {
    const dir = path.join(f.contentDir, 'agentware/course/lessons/alpha');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, '../alpha.md'), '---\ndraft: true\nparts: [beta]\n---\n');
    await writeFile(path.join(dir, 'beta.md'), '---\ntitle: Beta\n---\n');
    await writeFile(path.join(f.contentDir, 'builds/public.md'), page('Public', '', '[Part](/agentware/course/alpha/beta/)'));
    await assert.rejects(checkLinks(f.contentDir), /published.*draft/i);
  } finally { await rm(f.root, { recursive: true, force: true }); }
});
test('a hidden draft does not collide with a published navigation order', async () => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.contentDir, 'builds/public.md'), page('Public', 'nav_order: 2\n'));
    await writeFile(path.join(f.contentDir, 'builds/hidden.md'), page('Hidden', 'draft: true\nnav_order: 2\n'));
    await buildDocs(f);
    process.env.DOCS_INCLUDE_DRAFTS = '1';
    await buildDocs(f);
  } finally { delete process.env.DOCS_INCLUDE_DRAFTS; await rm(f.root, { recursive: true, force: true }); }
});

test('each published surface omits the draft and its part', async (t) => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.contentDir, 'builds/index.md'), page('Build index'));
    await writeFile(path.join(f.contentDir, 'builds/add-permissions-and-audit.md'), page('Example draft sentinel', 'draft: true\nparts: [hidden-part]\n', 'Draft sentinel body.'));
    await writeFile(path.join(f.contentDir, 'builds/hidden-part.md'), page('Example part sentinel', '', 'Part sentinel body.'));
    await buildDocs(f);
    const text = name => readFile(path.join(f.outputDir, name), 'utf8');
    const absent = async name => { await assert.rejects(readFile(path.join(f.outputDir, name)), { code: 'ENOENT' }); };
    const marker = /add-permissions-and-audit|hidden-part|Example (?:draft|part) sentinel|(?:Draft|Part) sentinel body/i;
    const checks = {
      'overview HTML': () => absent('builds/add-permissions-and-audit.html'),
      'part HTML': () => absent('builds/hidden-part.html'),
      'overview Markdown copy': () => absent('builds/add-permissions-and-audit.md'),
      'part Markdown copy': () => absent('builds/hidden-part.md'),
      'sidebar': async () => assert.doesNotMatch((await text('builds/public.html')).match(/<aside class="sidebar"[\s\S]*?<\/aside>/)[0], marker),
      'previous/next links': async () => assert.doesNotMatch((await text('builds/public.html')).match(/<nav class="pager"[\s\S]*?<\/nav>/)[0], marker),
      'Builds listing': async () => assert.doesNotMatch(await text('builds/index.html'), marker),
      'search and index.json': async () => assert.doesNotMatch(await text('index.json'), marker),
      'sitemap': async () => assert.doesNotMatch(await text('sitemap.xml'), marker),
      'llms.txt': async () => assert.doesNotMatch(await text('llms.txt'), marker),
      'llms-full.txt': async () => assert.doesNotMatch(await text('llms-full.txt'), marker),
      'Markdown copies manifest': async () => assert.doesNotMatch(await text('markdown-copies.json'), marker),
      'canonical headers': async () => assert.doesNotMatch(await text('_headers'), marker),
      'redirects to the draft or its part': async () => assert.doesNotMatch(await text('_redirects'), marker),
    };
    for (const [name, check] of Object.entries(checks)) await t.test(name, check);
  } finally { await rm(f.root, { recursive: true, force: true }); }
});

test('a published nested page survives when its navigation parent is a draft', async () => {
  const f = await fixture();
  try {
    await mkdir(path.join(f.contentDir, 'kei/get-started'), { recursive: true });
    const keiPage = (title, extra) => page(title, extra).replace('product: agentware', 'product: kei');
    await writeFile(path.join(f.contentDir, 'kei/get-started/parent.md'), keiPage('Draft parent sentinel', 'draft: true\nnav_group: Get started\n'));
    await writeFile(path.join(f.contentDir, 'kei/get-started/child.md'), keiPage('Public child sentinel', 'nav_group: Get started\nnav_parent: kei/get-started/parent\n'));
    await buildDocs(f);
    const html = await readFile(path.join(f.outputDir, 'kei/get-started/child.html'), 'utf8');
    assert.match(html, /Public child sentinel/);
    assert.doesNotMatch(html, /Draft parent sentinel|\/kei\/get-started\/parent/);
    assert.match(await readFile(path.join(f.outputDir, 'index.json'), 'utf8'), /kei\/get-started\/child/);
  } finally { await rm(f.root, { recursive: true, force: true }); }
});

test('a draft quickstart is omitted from the home content and global menus', async (t) => {
  const f = await fixture();
  try {
    await mkdir(path.join(f.contentDir, 'quickstart'), { recursive: true });
    await writeFile(path.join(f.contentDir, 'quickstart/claude-code.md'), page('Quickstart draft sentinel', 'draft: true\n'));
    await buildDocs(f);
    const html = await readFile(path.join(f.outputDir, 'index.html'), 'utf8');
    const home = html.match(/<main id="main"[\s\S]*?<\/main>/)[0];
    const menu = html.match(/<header class="site-header"[\s\S]*?<\/header>/)[0];
    await t.test('home content', () => assert.doesNotMatch(home, /\/quickstart\/claude-code/));
    await t.test('global menus', () => assert.doesNotMatch(menu, /\/quickstart\/claude-code/));
  } finally { await rm(f.root, { recursive: true, force: true }); }
});

test('a published overview does not expose a draft part in its Markdown or full-text index', async (t) => {
  const f = await fixture();
  try {
    await writeFile(path.join(f.contentDir, 'builds/guide.md'), page('Public guide', 'parts: [hidden-part]\n'));
    await writeFile(path.join(f.contentDir, 'builds/hidden-part.md'), page('Draft part', 'draft: true\n'));
    await buildDocs(f);
    for (const name of ['builds/guide.md', 'llms-full.txt']) {
      await t.test(name, async () => assert.doesNotMatch(await readFile(path.join(f.outputDir, name), 'utf8'), /hidden-part/));
    }
  } finally { await rm(f.root, { recursive: true, force: true }); }
});
