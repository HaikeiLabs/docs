import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

test('Markdown-backed pages render all page actions under the title', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-actions-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  const pages = {
    'agentware/build/overview.md': '---\ntitle: Agentware\ndescription: Build an agent with Agentware.\ntype: reference\nproduct: agentware\n---\n\nOverview.\n',
    'kei/setup/example.md': '---\ntitle: Example\ndescription: Configure a Kei example.\ntype: reference\nproduct: kei\n---\n\nExample.\n',
  };
  try {
    for (const [file, source] of Object.entries(pages)) {
      await mkdir(path.dirname(path.join(contentDir, file)), { recursive: true });
      await writeFile(path.join(contentDir, file), source);
    }
    await buildDocs({ contentDir, outputDir });
    const html = await readFile(path.join(outputDir, 'kei/setup/example.html'), 'utf8');
    assert.match(html, /data-page-action="copy_markdown" data-markdown-url="\/kei\/setup\/example\.md">Copy Markdown/);
    assert.match(html, /<a class="markdown-link page-action" href="\/kei\/setup\/example\.md" data-page-action="view_markdown">View as Markdown<\/a>/);
    assert.match(html, /data-page-action="copy_prompt"/);
    assert.match(html, /Ask me what I’m building and which agents I run before you suggest changes/);
    assert.match(html, /href="https:\/\/github\.com\/HaikeiLabs\/docs\/edit\/main\/content\/kei\/setup\/example\.md">Edit on GitHub/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
