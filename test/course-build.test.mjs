import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { buildDocs } from '../scripts/build.mjs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test('fixture builds the hub and one page per lesson', async () => {
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'course-build-'));
  try {
    await buildDocs({ outputDir, courseDir: 'test/fixtures/course/agentware' });
    const hub = await readFile(path.join(outputDir, 'agentware/course/index.html'), 'utf8');
    for (const id of ['basics', 'steps', 'api', 'loop', 'runtime', 'gaps']) {
      assert.match(hub, new RegExp(`href="/agentware/course/${id}/"`));
      assert.match(await readFile(path.join(outputDir, `agentware/course/${id}/index.html`), 'utf8'), new RegExp(`<section class="lesson" id="${id}">`));
    }
  } finally { await rm(outputDir, { recursive: true, force: true }); }
});

test('course progress uses sidebar typography while the lesson eyebrow uses the mono role', async () => {
  const css = await readFile('assets/course/course.css', 'utf8');
  assert.doesNotMatch(css, /\.course-rail nav > p\s*\{[^}]*font(?:-weight)?:[^}]*var\(--font-mono\)/s);
  assert.match(css, /\.lesson > p:first-child\s*\{[^}]*font(?:-weight)?:\s*500[^}]*var\(--font-mono\)/s);
});

test('both courses build with their own paths, lesson titles and widget data', async () => {
  const { cp, mkdir } = await import('node:fs/promises');
  const root = await mkdtemp(path.join(os.tmpdir(), 'multi-course-'));
  const contentDir = path.join(root, 'content'), outputDir = path.join(root, 'dist');
  try {
    await cp('content', contentDir, { recursive: true });
    for (const id of ['agentware', 'evals']) {
      await mkdir(path.join(contentDir, id), { recursive: true });
      await rm(path.join(contentDir, id, 'course'), { recursive: true, force: true });
      await cp(`test/fixtures/course/${id}`, path.join(contentDir, id, 'course'), { recursive: true });
    }
    await buildDocs({ contentDir, outputDir });
    for (const [id, title] of [['agentware', 'Agentware'], ['evals', 'Evals']]) {
      const html = await readFile(path.join(outputDir, id, 'course/api/index.html'), 'utf8');
      assert.match(html, new RegExp(`<title>API · ${title} course</title>`));
      assert.ok(html.includes(`href="/${id}/course/api/"`));
      assert.match(html, new RegExp(`data-src="/${id}/course/data/compare-fixture\\.json\\?v=[0-9a-f]{10}"`));
      assert.ok(await readFile(path.join(outputDir, id, 'course/data/compare-fixture.json')));
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('an explicit courseDir owns the hub page even when the content root has its own course hub', async () => {
  const { cp, mkdir, writeFile } = await import('node:fs/promises');
  const root = await mkdtemp(path.join(os.tmpdir(), 'course-dir-wins-'));
  const contentDir = path.join(root, 'content'), outputDir = path.join(root, 'dist');
  const fixture = 'test/fixtures/course/agentware';
  try {
    await cp('content', contentDir, { recursive: true });
    await mkdir(path.join(contentDir, 'agentware/course'), { recursive: true });
    const decoy = (await readFile(path.join(fixture, 'index.md'), 'utf8'))
      .replace(/^title: .*$/m, 'title: Decoy real hub\nseo_title: "Decoy real hub SEO"')
      .replace(/^description: .*$/m, 'description: Decoy real hub description.');
    await writeFile(path.join(contentDir, 'agentware/course/index.md'), decoy);
    await buildDocs({ contentDir, outputDir, courseDir: fixture });
    const hub = await readFile(path.join(outputDir, 'agentware/course/index.html'), 'utf8');
    assert.match(hub.match(/<title>([^<]*)<\/title>/)?.[1] ?? '', /^Agentware course\b/);
    assert.equal(hub.match(/<meta name="description" content="([^"]*)">/)?.[1], 'Learn tool calling from scratch.');
    assert.doesNotMatch(hub, /Decoy real hub/);
    assert.equal(await readFile(path.join(outputDir, 'agentware/course/index.md'), 'utf8'), await readFile(path.join(fixture, 'index.md'), 'utf8'));
  } finally { await rm(root, { recursive: true, force: true }); }
});
