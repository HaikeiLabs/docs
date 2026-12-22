// External text links in Markdown pages, course lessons and page templates open in a new tab and carry the external arrow.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';
import { loadCourse, renderLesson } from '../scripts/course.mjs';

const body = [
  '[GitHub](https://github.com/HaikeiLabs/agentware) then [after external](/agentware/build/overview).',
  '[Console](https://app.haikeilabs.com) and [docs](https://docs.haikeilabs.com/agentware/build/overview) and [site](https://haikeilabs.com/plans).',
  '[Lookalike](https://haikeilabs.com.example.org/) and [section](#part) and [mail](mailto:someone@example.com).',
  '## Part',
].join('\n\n');

let root;
let html;
before(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'external-links-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  await mkdir(path.join(contentDir, 'agentware/build'), { recursive: true });
  await mkdir(path.join(contentDir, 'kei/setup'), { recursive: true });
  await writeFile(path.join(contentDir, 'agentware/build/overview.md'), '---\ntitle: Agentware\ndescription: Test page.\ntype: reference\nproduct: agentware\n---\n\nOverview.\n');
  await writeFile(path.join(contentDir, 'kei/setup/example.md'), `---\ntitle: Example\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n${body}\n`);
  await mkdir(path.join(contentDir, 'tutorials'), { recursive: true });
  await writeFile(path.join(contentDir, 'tutorials/index.md'), '---\ntitle: Learn\ndescription: Test page.\ntype: reference\nproduct: agentware\n---\n\nLearn.\n');
  await buildDocs({ contentDir, outputDir, assetsDir: new URL('../assets/', import.meta.url).pathname });
  html = (await readFile(path.join(outputDir, 'kei/setup/example.html'), 'utf8')).match(/<article class="prose">[\s\S]*?<\/article>/)[0];
});
after(() => rm(root, { recursive: true, force: true }));

// The whole <a> element whose text starts with the label.
const link = (label) => {
  const match = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([element]) => element).find((element) => element.replace(/<[^>]+>/g, '') === label);
  assert.ok(match, `link ${label}`);
  return match;
};

for (const label of ['GitHub', 'Console', 'Lookalike']) {
  test(`an external Markdown link gets target, rel and the arrow: ${label}`, () => {
    assert.match(link(label), /^<a [^>]*target="_blank"/);
    assert.match(link(label), /^<a [^>]*rel="noopener noreferrer"/);
    assert.match(link(label), /<svg class="external-arrow"[^>]*aria-hidden="true"[\s\S]*<\/svg><\/a>$/);
  });
}

for (const label of ['after external', 'docs', 'site', 'section', 'mail']) {
  test(`a Markdown link that stays with Haikei, or is not a web page, is unmarked: ${label}`, () => {
    assert.doesNotMatch(link(label), /target=|rel=|external-arrow/);
  });
}

// Every <a> in the HTML that points to the address, by exact href or prefix.
const anchors = (source, href) => [...source.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>[\s\S]*?<\/a>/g)].filter((match) => match[1].startsWith(href)).map((match) => match[0]);
const assertMarked = (source, href) => {
  const found = anchors(source, href);
  assert.ok(found.length, `no link to ${href}`);
  for (const anchor of found) {
    assert.match(anchor, /^<a [^>]*target="_blank" rel="noopener noreferrer"/);
    assert.match(anchor, /<svg class="external-arrow"[^>]*aria-hidden="true"[\s\S]*<\/svg><\/a>$/);
    assert.doesNotMatch(anchor, /↗/, 'one arrow, not two');
  }
};
const assertUnmarked = (source, href) => {
  const found = anchors(source, href);
  assert.ok(found.length, `no link to ${href}`);
  for (const anchor of found) assert.doesNotMatch(anchor, /target=|noopener|external-arrow/);
};

// The last lesson of the fixture course, which also carries the finish links and the Playground card.
const lessonHtml = (changes) => {
  const course = loadCourse('test/fixtures/course/agentware');
  const lesson = Object.assign(course.lessons.at(-1), changes);
  return renderLesson(course, lesson);
};

test('external links in a course lesson are marked: steps, reference, lede and change note', () => {
  const html = lessonHtml({
    body: '## Step\n\n[Step](https://example.com/step)\n\n# Reference\n\n[Reference](https://example.com/reference)\n',
    lede: 'Read [the lede](https://example.com/lede).',
    change_note: 'See [the note](https://example.com/note).',
    updated: '2026-12-01',
  });
  for (const name of ['step', 'reference', 'lede', 'note']) assertMarked(html, `https://example.com/${name}`);
});

test('links in a course lesson that stay with Haikei are unmarked', () => {
  const html = lessonHtml({ body: '## Step\n\n[Path](/agentware/build/overview) [Docs](https://docs.haikeilabs.com/kei) [Site](https://haikeilabs.com/plans) [Section](#part)\n' });
  for (const href of ['/agentware/build/overview', 'https://docs.haikeilabs.com/kei', 'https://haikeilabs.com/plans', '#part']) assertUnmarked(html, href);
});

test('the finish links and the Playground card of a course are marked only when they leave Haikei', () => {
  const course = loadCourse('test/fixtures/course/agentware');
  course.hub.finish = { primary: { label: 'Build', href: 'https://playground.haikeilabs.com/builder' }, secondary: { label: 'Next', href: '/kei/overview' } };
  const html = renderLesson(course, Object.assign(course.lessons.at(-1), { finish: true }));
  assertMarked(html, 'https://playground.haikeilabs.com/builder?source=docs-lesson-last-playground');
  assertMarked(html, 'https://playground.haikeilabs.com/loop?source=docs-lesson-playground');
  assertMarked(html, 'https://playground.haikeilabs.com/?source=docs-lesson-playground-home');
  assertUnmarked(html, '/kei/overview');
});

test('external links in page templates are marked, internal ones are not', async () => {
  const page = await readFile(path.join(root, 'dist/kei/setup/example.html'), 'utf8');
  assertMarked(page, 'https://github.com/HaikeiLabs/docs/edit/main/content/');
  assertMarked(page, 'https://playground.haikeilabs.com/?source=docs-sidebar-learn-playground');
  assertUnmarked(page, '/kei/setup/example.md');
  const learn = await readFile(path.join(root, 'dist/tutorials/index.html'), 'utf8');
  assertMarked(learn, 'https://playground.haikeilabs.com/evals?source=docs-learn-playground-eval-builder');
});
