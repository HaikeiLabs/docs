import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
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

// The woff2 files are Latin subsets made by scripts/subset-fonts.sh; Google served
// subsets of about 20-30 KB, so a full font (about 110 KB) is a first-view regression.
// Hinted JetBrains Mono is the largest, at about 35.8 KiB.
test('each woff2 is a subset of at most 36 KiB', async () => {
  for (const [, , file] of faces) {
    const { size } = await stat(path.join('assets/fonts', file));
    assert.ok(size <= 36 * 1024, `${file}: ${size} bytes`);
  }
});

// Parse the script's UNICODES list ("U+0000-00FF,U+2192,…") into code point ranges.
async function subsetRanges() {
  const script = await readFile('scripts/subset-fonts.sh', 'utf8');
  const list = script.match(/^UNICODES="([^"]+)"/m)?.[1];
  assert.ok(list, 'scripts/subset-fonts.sh defines UNICODES="…"');
  return list.split(',').map(item => {
    const [, from, to] = item.trim().match(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/i);
    return [parseInt(from, 16), parseInt(to ?? from, 16)];
  });
}

test('the subset keeps every non-ASCII character the site uses', async () => {
  const ranges = await subsetRanges();
  const sources = [];
  for (const dir of ['content', 'assets', 'scripts', 'test/fixtures/course']) sources.push(...(await walk(dir)).filter(f => /\.(md|css|js|mjs|json)$/.test(f)));
  const missing = new Map();
  for (const file of sources) {
    for (const char of await readFile(file, 'utf8')) {
      const code = char.codePointAt(0);
      if (code > 0x7e && !ranges.some(([from, to]) => code >= from && code <= to)) missing.set(char, file);
    }
  }
  assert.deepEqual([...missing].map(([char, file]) => `U+${char.codePointAt(0).toString(16).toUpperCase()} ${char} (${file})`), []);
});

test('the subset script names its upstream sources and checksums', async () => {
  const script = await readFile('scripts/subset-fonts.sh', 'utf8');
  assert.match(script, /https:\/\/github\.com\/rsms\/inter\/releases\/download\/v4\.1\/Inter-4\.1\.zip/);
  assert.match(script, /https:\/\/github\.com\/JetBrains\/JetBrainsMono\/releases\/download\/v2\.304\/JetBrainsMono-2\.304\.zip/);
  assert.match(script, /9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e/);
  assert.match(script, /6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf/);
  assert.match(script, /--flavor=woff2/);
  assert.match(script, /--layout-features='\*'/);
});
