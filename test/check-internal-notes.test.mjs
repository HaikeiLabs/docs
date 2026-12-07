import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { findInternalNotes } from '../scripts/check-internal-notes.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function withTempFiles(files, run) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'check-internal-notes-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      const file = path.join(dir, name);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, content);
    }
    return await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('fails on To confirm notes and bare internal references', async () => {
  await withTempFiles(
    { 'nested/page.md': '**To confirm (#18):** resolve this.\nSee issue (#18).\n' },
    async (dir) => {
      assert.deepEqual(await findInternalNotes(dir), [
        'nested/page.md:1: "To confirm"',
        'nested/page.md:1: internal reference',
        'nested/page.md:2: internal reference',
      ]);
    },
  );
});

test('allows public instructional wording and ordinary issue number text', async () => {
  await withTempFiles(
    { 'page.md': 'Confirm your membership in settings.\nUse the link to confirm your choice.\nIssue #18 tracks the change.\n' },
    async (dir) => assert.deepEqual(await findInternalNotes(dir), []),
  );
});

test('the repository content has no internal notes or references', async () => {
  assert.deepEqual(await findInternalNotes(path.join(repoRoot, 'content')), []);
});
