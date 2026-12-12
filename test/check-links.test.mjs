import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { checkBuiltLinks, checkLinks } from '../scripts/check-links.mjs';

async function withFiles(files, check) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-links-'));
  try {
    for (const [name, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(root, name)), { recursive: true });
      await writeFile(path.join(root, name), text);
    }
    await check(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const built = (body) => ({
  '_redirects': '/old /kei/a 301\n/gone https://haikeilabs.com/x 301\n',
  'index.html': '<h1 id="top">Home</h1>',
  'guides/g/index.html': '<h2 id="part">Part</h2>',
  'kei/a.html': `<h2 id="one">One</h2>${body}`,
});

test('built links: pages, folders, anchors, redirects and outside links that resolve pass', () => withFiles(
  built('<a href="#one">1</a><a href="/">h</a><a href="/guides/g/#part">g</a><a href="/old#one">r</a><a href="/gone">x</a><a href="https://example.com/nope#x">e</a><a href="mailto:a@example.com">m</a><a href="#">top</a>'),
  async (root) => assert.ok(await checkBuiltLinks(root) > 0),
));

for (const [name, href, reason] of [
  ['a missing page', '/kei/missing', /kei\/a\.html: \/kei\/missing \(no such page\)/],
  ['a missing anchor on the same page', '#nope', /kei\/a\.html: #nope \(no such anchor\)/],
  ['a missing anchor on another page', '/guides/g/#5-connect', /kei\/a\.html: \/guides\/g\/#5-connect \(no such anchor\)/],
  ['a missing anchor behind a redirect', '/old#nope', /\/old#nope \(no such anchor\)/],
  ['an absolute link to a missing docs page', 'https://docs.haikeilabs.com/kei/missing', /docs\.haikeilabs\.com\/kei\/missing \(no such page\)/],
]) {
  test(`built links: ${name} fails`, () => withFiles(built(`<a href="${href}">x</a>`), (root) => assert.rejects(checkBuiltLinks(root), reason)));
}

test('source links: an old /content/ path fails', () => withFiles({
  'agentware/build/overview.md': '# Build\n\n[Go](/content/agentware/build/go.html)\n',
  'agentware/build/go.md': '# Go\n',
}, (root) => assert.rejects(checkLinks(root), /overview\.md: \/content\/agentware\/build\/go\.html .*old \/content\/ path/)));

test('every internal link and anchor in the built docs resolves', async () => {
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-built-links-'));
  try {
    await buildDocs({ outputDir });
    assert.ok(await checkBuiltLinks(outputDir) > 1000);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});
