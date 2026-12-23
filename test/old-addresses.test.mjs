// The how-tos moved out of Learn: every old /guides/<slug> address must keep working.
// Each old address (bare, with a trailing slash, and as its Markdown copy) gets exactly
// one 301 that lands on the page the site serves now — no chains, no broad rule.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { movedGuides } from '../scripts/redirects.mjs';

const contentDir = new URL('../content/', import.meta.url);

let outputDir;
let redirects;
let files;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-old-addresses-'));
  await buildDocs({ outputDir });
  redirects = (await readFile(path.join(outputDir, '_redirects'), 'utf8'))
    .split('\n').filter(Boolean).map((line) => line.split(/\s+/));
  files = new Set();
  const walk = async (dir, prefix) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) await walk(path.join(dir, entry.name), `${prefix}${entry.name}/`);
      else files.add(`${prefix}${entry.name}`);
    }
  };
  await walk(outputDir, '');
});
after(() => rm(outputDir, { recursive: true, force: true }));

test('the redirect map covers exactly the pages that moved', async () => {
  const moved = [];
  for (const [folder, product] of [['agentware/guides', 'agentware'], ['kei/guides', 'kei']]) {
    for (const file of await readdir(new URL(`${folder}/`, contentDir))) {
      moved.push(`/${folder === 'agentware/guides' ? 'agentware' : 'kei'}/guides/${file.replace(/\.md$/, '')}`);
    }
  }
  assert.equal(moved.length, 37, '32 Agentware pages and 5 Kei pages moved');
  assert.deepEqual([...Object.entries(movedGuides)].map(([, to]) => to).sort(), moved.sort());
  assert.deepEqual(Object.keys(movedGuides).every((from) => from.startsWith('/guides/')), true);
});

test('every old how-to address redirects once, straight to the page it serves now', async () => {
  assert.ok(!redirects.some(([source]) => source === '/guides/*'), 'no broad /guides/ rule');
  for (const [from, to] of Object.entries(movedGuides)) {
    for (const [old, expected] of [[from, to], [`${from}/`, to], [`${from}.md`, `${to}.md`]]) {
      const rules = redirects.filter(([source]) => source === old);
      assert.equal(rules.length, 1, `${old}: exactly one redirect rule`);
      assert.deepEqual(rules[0], [old, expected, '301'], old);
      // One hop: the target is a built file and is not itself a redirect source.
      const served = old.endsWith('.md') ? `${to.slice(1)}.md` : `${to.slice(1)}.html`;
      assert.ok(files.has(served), `${expected} is a built file`);
      assert.ok(!redirects.some(([source]) => source === expected), `${expected} is not redirected again`);
    }
  }
});
