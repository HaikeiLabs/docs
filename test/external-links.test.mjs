// External text links in Markdown pages open in a new tab and carry the external arrow.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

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
