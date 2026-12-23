import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const assetsDir = new URL('../assets/', import.meta.url).pathname;
const definition = 'Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use: no separate router in your infrastructure.';

const page = ({ title, product = 'kei', nav = '', body = 'Body.' }) =>
  `---\ntitle: "${title}"\ndescription: Test page.\ntype: read-and-use\nproduct: ${product}\n${nav}---\n\n${body}\n`;

const site = {
  'agentware/build/overview.md': page({ title: 'Build on Agentware', product: 'agentware', nav: 'nav_group: Get started\nnav_order: 1\n' }),
  'kei/overview.md': page({ title: 'What is Kei', body: definition }),
  'kei/get-started/bring-your-agent.md': page({ title: 'Bring the agent you use', nav: 'nav_group: Get started\nnav_order: 0\n' }),
  'kei/get-started/sign-in.md': page({ title: 'Sign in to Kei', nav: 'nav_group: Get started\nnav_order: 1\n' }),
  'kei/reference/how-it-works.md': page({ title: 'How Kei applies policies to coding agents' }),
};

async function withSite(check) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-kei-overview-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  try {
    for (const [relativePath, source] of Object.entries(site)) {
      await mkdir(path.dirname(path.join(contentDir, relativePath)), { recursive: true });
      await writeFile(path.join(contentDir, relativePath), source);
    }
    await check({ contentDir, outputDir, assetsDir });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const read = (paths, file) => readFile(path.join(paths.outputDir, file), 'utf8');

test('Kei overview: the Quickstart menu links the overview', () => withSite(async (paths) => {
  await buildDocs(paths);
  const html = await read(paths, 'index.html');
  const nav = html.match(/<nav class="global-nav"[\s\S]*?<\/nav>/)[0];
  assert.match(nav, /<a href="\/kei\/overview" data-placement="docs-header-quickstart"><span>What is Kei<\/span><\/a>/);
}));

test('Kei overview: first entry of the Kei sidebar, before the quickstart', () => withSite(async (paths) => {
  await buildDocs(paths);
  const html = await read(paths, 'kei/overview.html');
  const tree = html.match(/<div class="nav-product-tree" data-nav-tree="kei"[\s\S]*?<\/div>/)[0];
  const links = [...tree.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(links[0], '/kei/overview');
  assert.equal(links[1], '/kei/get-started/bring-your-agent');
  assert.match(tree, /aria-current="page">What is Kei<\/a>/);
}));

test('Kei overview: the quickstart redirect and how-it-works page are unchanged', () => withSite(async (paths) => {
  await buildDocs(paths);
  const redirects = await read(paths, '_redirects');
  assert.match(redirects, /^\/kei\/quickstart \/kei\/get-started\/bring-your-agent 301$/m);
  assert.match(await read(paths, 'kei/reference/how-it-works.html'), /How Kei applies policies to coding agents/);
}));

test('Kei overview: the page opens with the site-wide definition', async () => {
  const source = await readFile(new URL('../content/kei/overview.md', import.meta.url), 'utf8');
  const body = source.replace(/^---[\s\S]*?---\s*/, '').replace(/^# .*\n+/, '');
  assert.ok(body.startsWith(definition), 'the first paragraph is the Kei definition');
  for (const href of ['/kei/get-started/bring-your-agent', '/kei/guides/how-kei-fits-your-harness', '/kei/policies/govern-harness-commands']) {
    assert.ok(source.includes(`](${href})`), `links ${href}`);
  }
});

test('docs home: the Kei card links Govern harness commands as "Limit what your agent can run"', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-kei-limit-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  try {
    const files = { ...site, 'kei/policies/govern-harness-commands.md': page({ title: 'Govern harness commands', nav: 'nav_group: Write policies\nnav_order: 12\n' }) };
    for (const [relativePath, source] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(contentDir, relativePath)), { recursive: true });
      await writeFile(path.join(contentDir, relativePath), source);
    }
    await buildDocs({ contentDir, outputDir, assetsDir });
    const html = await readFile(path.join(outputDir, 'index.html'), 'utf8');
    const card = html.match(/<div class="path-card" data-path="bring"[\s\S]*?<\/ul><\/div>/)[0];
    assert.match(card, /<a href="\/kei\/policies\/govern-harness-commands" data-placement="docs-home-limit-agent">Limit what your agent can run<\/a>/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('Kei overview: a section points to the harness command policies and the playground preset', async () => {
  const source = await readFile(new URL('../content/kei/overview.md', import.meta.url), 'utf8');
  const section = source.match(/## Limit what your agent can run\n([\s\S]*?)(?=\n## )/)?.[1] ?? '';
  assert.ok(section.includes('](/kei/policies/govern-harness-commands)'), 'links Govern harness commands');
  assert.ok(section.includes('](/kei/policies/policies-explained)'), 'links Policies, explained');
  assert.ok(section.includes('Limit what your local agent can run'), 'names the playground preset');
  assert.ok(section.includes('](https://playground.haikeilabs.com/policy?source=docs-kei-overview-limit-agent)'), 'links the policy playground');
});
