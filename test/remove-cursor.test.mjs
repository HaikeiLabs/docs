// Kei does not support Cursor yet (owner decision 2026-12-15): its pages are gone, their old
// addresses redirect to the quickstart chooser, and no page, menu or prompt links to them.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { access, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

const removed = ['/quickstart/cursor', '/quickstart/cursor-first-policies', '/kei/connect-your-harness/connect-cursor-cli'];
const chooser = '/kei/get-started/bring-your-agent';

let outputDir;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'remove-cursor-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));

const built = (file) => readFile(path.join(outputDir, file), 'utf8');

test('the Cursor pages are gone from the content', async () => {
  for (const page of removed) {
    await assert.rejects(access(new URL(`../content${page}.md`, import.meta.url)), page);
  }
});

test('the old Cursor addresses and their Markdown copies redirect to the quickstart chooser', async () => {
  const redirects = (await built('_redirects')).split('\n');
  for (const page of removed) {
    for (const line of [`${page} ${chooser} 301`, `${page}/ ${chooser} 301`, `${page}.md ${chooser}.md 301`]) {
      assert.ok(redirects.includes(line), line);
    }
  }
});

test('no built page, menu, prompt, sitemap or llms.txt links to a removed Cursor address', async () => {
  const files = (await readdir(outputDir, { recursive: true })).filter((file) => /\.(html|md|txt|xml|json)$/.test(file));
  assert.ok(files.length > 50, 'the build has pages');
  const pattern = new RegExp(removed.map((page) => page.replace(/[/-]/g, '\\$&')).join('|'));
  for (const file of files) assert.doesNotMatch(await built(file), pattern, file);
});

test('the home page and the documentation menu do not offer Cursor as a coding agent', async () => {
  const home = await built('index.html');
  assert.doesNotMatch(home, /id="agent-cursor"/);
  assert.doesNotMatch(home, /Cursor CLI/);
  const menu = home.match(/<details class="site-menu[^"]*" data-menu="documentation"[\s\S]*?<\/details>/)[0];
  assert.doesNotMatch(menu, /Cursor/);
});
