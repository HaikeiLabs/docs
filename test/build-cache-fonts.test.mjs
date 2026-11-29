import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const faces = [['Inter', 400, 'Inter-Regular.woff2'], ['Inter', 500, 'Inter-Medium.woff2'], ['Inter', 600, 'Inter-SemiBold.woff2'], ['JetBrains Mono', 500, 'JetBrainsMono-Medium.woff2']];

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else files.push(file);
  }
  return files;
}

async function withBuild(fn) {
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'cache-fonts-'));
  try {
    await buildDocs({ outputDir, courseDir: 'test/fixtures/course/agentware' });
    const hash = (await readdir(path.join(outputDir, 'assets/v')))[0];
    return await fn({ outputDir, hash });
  } finally { await rm(outputDir, { recursive: true, force: true }); }
}

test('the repo ships the woff2 files with their OFL licenses', async () => {
  for (const [, , file] of faces) {
    const bytes = await readFile(path.join('assets/fonts', file));
    assert.equal(bytes.subarray(0, 4).toString('latin1'), 'wOF2', file);
  }
  assert.match(await readFile('assets/fonts/Inter-LICENSE.txt', 'utf8'), /The Inter Project Authors[\s\S]*SIL OPEN FONT LICENSE Version 1\.1/);
  assert.match(await readFile('assets/fonts/JetBrainsMono-OFL.txt', 'utf8'), /The JetBrains Mono Project Authors[\s\S]*SIL OPEN FONT LICENSE Version 1\.1/);
});

test('fonts.css declares Inter 400/500/600 and JetBrains Mono 500 with font-display: swap', async () => {
  const css = await readFile('assets/fonts/fonts.css', 'utf8');
  const blocks = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
  assert.equal(blocks.length, faces.length);
  for (const [family, weight, file] of faces) {
    const block = blocks.find(b => b.includes(`url('./${file}') format('woff2')`));
    assert.ok(block, file);
    assert.match(block, new RegExp(`font-family:\\s*'${family}'`));
    assert.match(block, new RegExp(`font-weight:\\s*${weight};`));
    assert.match(block, /font-style:\s*normal;/);
    assert.match(block, /font-display:\s*swap;/);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test('the fonts and their licenses are served from the versioned tree', () => withBuild(async ({ outputDir, hash }) => {
  for (const file of [...faces.map(([, , f]) => f), 'fonts.css', 'Inter-LICENSE.txt', 'JetBrainsMono-OFL.txt']) {
    await readFile(path.join(outputDir, 'assets/v', hash, 'fonts', file));
  }
}));

test('pages link fonts.css and preload the main weights from /assets/v/', () => withBuild(async ({ outputDir, hash }) => {
  for (const page of ['index.html', 'agentware/course/loop/index.html', 'evals/course/graders/index.html', '404.html']) {
    const html = await readFile(path.join(outputDir, page), 'utf8');
    assert.match(html, new RegExp(`<link rel="stylesheet" href="/assets/v/${hash}/fonts/fonts.css">`), page);
    for (const file of ['Inter-Regular.woff2', 'Inter-SemiBold.woff2']) {
      assert.match(html, new RegExp(`<link rel="preload" href="/assets/v/${hash}/fonts/${file}" as="font" type="font/woff2" crossorigin>`), `${page} ${file}`);
    }
    // fonts.css comes before brand.css, so the faces exist before any rule uses them.
    assert.ok(html.indexOf('fonts/fonts.css') < html.indexOf('brand.css'), page);
  }
}));

test('nothing the build emits loads Google Fonts', () => withBuild(async ({ outputDir }) => {
  for (const file of (await walk(outputDir)).filter(f => /\.(html|css|js)$/.test(f))) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /fonts\.(googleapis|gstatic)\.com/, path.relative(outputDir, file));
  }
}));

test('brand.css keeps every rule except the Google Fonts @import', () => withBuild(async ({ outputDir, hash }) => {
  const source = await readFile('node_modules/@haikeilabs/brand/dist/styles.flat.css', 'utf8');
  const built = await readFile(path.join(outputDir, 'assets/v', hash, 'brand.css'), 'utf8');
  assert.match(source, /@import url\("https:\/\/fonts\.googleapis\.com/);
  assert.doesNotMatch(built, /@import url\(/);
  assert.equal(built.length, source.replace(/@import url\("https:\/\/fonts\.googleapis\.com\/[^"]*"\);\n?/g, '').length);
  assert.match(built, /--font-sans: Inter,/);
}));
