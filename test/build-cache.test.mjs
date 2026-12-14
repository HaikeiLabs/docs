import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const fixtureCourse = 'test/fixtures/course/agentware';

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(file));
    else files.push(file);
  }
  return files;
}

async function withBuild(fn, options = {}) {
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'cache-build-'));
  try {
    await buildDocs({ outputDir, courseDir: fixtureCourse, ...options });
    return await fn(outputDir);
  } finally { await rm(outputDir, { recursive: true, force: true }); }
}

async function versionDir(outputDir) {
  const dirs = await readdir(path.join(outputDir, 'assets/v'));
  assert.equal(dirs.length, 1, `one versioned asset directory, got ${dirs.join(', ')}`);
  assert.match(dirs[0], /^[0-9a-f]{10}$/);
  return dirs[0];
}

test('the build copies every CSS and JS asset into one content-hashed directory', () => withBuild(async outputDir => {
  const hash = await versionDir(outputDir);
  const base = path.join(outputDir, 'assets/v', hash);
  for (const file of ['brand.css', 'tokens.css', 'site.css', 'site.js', 'course/course.css', 'course/course.js', 'course/highlight.js', 'course/widgets/cycle.js', 'course/widgets/cycle.css', 'course/widgets/_stub.js', 'course/widgets/_stub.css']) {
    await readFile(path.join(base, file));
  }
}));

test('the build keeps a copy of the same files at the old unversioned /assets/ paths', () => withBuild(async outputDir => {
  const hash = await versionDir(outputDir);
  for (const file of ['brand.css', 'tokens.css', 'site.css', 'site.js', 'course/course.js', 'course/widgets/debugger.js']) {
    assert.deepEqual(await readFile(path.join(outputDir, 'assets', file)), await readFile(path.join(outputDir, 'assets/v', hash, file)), file);
  }
}));

test('pages reference CSS and JS only from the versioned directory', () => withBuild(async outputDir => {
  const hash = await versionDir(outputDir);
  for (const page of ['index.html', 'agentware/course/index.html', 'agentware/course/loop/index.html', 'evals/course/index.html', '404.html']) {
    const html = await readFile(path.join(outputDir, page), 'utf8');
    assert.match(html, new RegExp(`<link rel="stylesheet" href="/assets/v/${hash}/site.css">`), page);
    assert.match(html, new RegExp(`<script src="/assets/v/${hash}/site.js" defer></script>`), page);
    assert.match(html, new RegExp(`href="/assets/v/${hash}/brand.css"`), page);
    assert.match(html, new RegExp(`href="/assets/v/${hash}/tokens.css"`), page);
  }
  const lesson = await readFile(path.join(outputDir, 'agentware/course/loop/index.html'), 'utf8');
  assert.match(lesson, new RegExp(`<link rel="stylesheet" href="/assets/v/${hash}/course/course.css">`));
  assert.match(lesson, new RegExp(`<script type="module" src="/assets/v/${hash}/course/course.js"></script>`));
}));

test('course pages modulepreload course.js without crossorigin or fetchpriority (Early Hints)', () => withBuild(async outputDir => {
  const hash = await versionDir(outputDir);
  for (const page of ['agentware/course/index.html', 'agentware/course/loop/index.html', 'evals/course/index.html']) {
    assert.match(await readFile(path.join(outputDir, page), 'utf8'), new RegExp(`<link rel="modulepreload" href="/assets/v/${hash}/course/course.js">`), page);
  }
  assert.doesNotMatch(await readFile(path.join(outputDir, 'index.html'), 'utf8'), /modulepreload/);
}));

// Design step 6: nothing emitted may point at an unversioned CSS/JS path. The legacy
// copy at dist/assets/* (outside v/) exists only for outside links and is exempt by path.
test('no emitted HTML or JS references an unversioned /assets/ path', () => withBuild(async outputDir => {
  const legacy = path.join(outputDir, 'assets') + path.sep;
  const versioned = path.join(outputDir, 'assets/v') + path.sep;
  const files = (await walk(outputDir)).filter(file => /\.(html|js)$/.test(file)).filter(file => !file.startsWith(legacy) || file.startsWith(versioned));
  assert.ok(files.some(file => file.startsWith(versioned)), 'scans the versioned JS');
  for (const file of files) {
    const bad = (await readFile(file, 'utf8')).match(/["'`(]\/assets\/(?!v\/|images\/|social\/)[^"'`)\s]*/g);
    assert.equal(bad, null, `${path.relative(outputDir, file)}: ${bad}`);
  }
}));

test('widget data URLs carry the asset version, for every course', () => withBuild(async outputDir => {
  const hash = await versionDir(outputDir);
  const api = await readFile(path.join(outputDir, 'agentware/course/api/index.html'), 'utf8');
  assert.match(api, new RegExp(`data-src="/agentware/course/data/compare-fixture\\.json\\?v=${hash}"`));
  const evalsDir = path.join(outputDir, 'evals/course');
  // Lesson pages and their parts, which hold most of the widgets.
  const pages = (await walk(evalsDir)).filter(file => file.endsWith('index.html') && path.dirname(file) !== evalsDir);
  const htmls = await Promise.all(pages.map(file => readFile(file, 'utf8')));
  const sources = htmls.join('').match(/data-src="[^"]*"/g) ?? [];
  assert.ok(sources.length > 0, 'the evals course has widgets');
  for (const source of sources) assert.match(source, new RegExp(`^data-src="/evals/course/data/[a-z0-9-]+\\.json\\?v=${hash}"$`));
  // Widgets without data= read the course's own data folder, named on the rail.
  const loop = await readFile(path.join(outputDir, 'agentware/course/loop/index.html'), 'utf8');
  assert.match(loop, /data-course-data="\/agentware\/course\/data\/"/);
  assert.match(htmls[0], /data-course-data="\/evals\/course\/data\/"/);
}));

test('the asset hash is stable across builds and changes when an asset changes', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'cache-hash-'));
  try {
    const assetsDir = path.join(root, 'assets');
    await cp('assets', assetsDir, { recursive: true });
    const hashOf = () => withBuild(versionDir, { assetsDir });
    const first = await hashOf();
    assert.equal(await hashOf(), first);
    await writeFile(path.join(assetsDir, 'course/widgets/cycle.css'), `${await readFile(path.join(assetsDir, 'course/widgets/cycle.css'), 'utf8')}\n/* changed */\n`);
    assert.notEqual(await hashOf(), first);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('course.js resolves widgets, its version and data relative to its own URL', async () => {
  const { assetVersion, widgetUrl, versionedDataUrl } = await import('../assets/course/course.js');
  const moduleUrl = 'https://docs.haikeilabs.com/assets/v/0123abcdef/course/course.js';
  assert.equal(widgetUrl('debugger', moduleUrl), 'https://docs.haikeilabs.com/assets/v/0123abcdef/course/widgets/debugger.js');
  assert.equal(widgetUrl('cycle', 'https://docs.haikeilabs.com/assets/course/course.js'), 'https://docs.haikeilabs.com/assets/course/widgets/cycle.js');
  assert.equal(assetVersion(moduleUrl), '0123abcdef');
  assert.equal(assetVersion('https://docs.haikeilabs.com/assets/course/course.js'), '');
  assert.equal(versionedDataUrl('/evals/course/data/', 'logs', '0123abcdef'), '/evals/course/data/logs.json?v=0123abcdef');
  assert.equal(versionedDataUrl('/agentware/course/data/', 'logs', ''), '/agentware/course/data/logs.json');
  const source = await readFile('assets/course/course.js', 'utf8');
  assert.doesNotMatch(source, /['"`]\/assets\//, 'no absolute asset path in course.js');
  assert.doesNotMatch(source, /\/agentware\/course\/data\//, 'no hard-coded course data path in course.js');
});

test('the stub widget loads its CSS relative to import.meta.url', async () => {
  const source = await readFile('assets/course/widgets/_stub.js', 'utf8');
  assert.match(source, /new URL\(['"]\.\/_stub\.css['"], import\.meta\.url\)\.href/);
  assert.doesNotMatch(source, /['"]\/assets\//);
});

test('a widget whose module cannot load asks the reader to reload', async () => {
  const { reloadNotice } = await import('../assets/course/course.js');
  assert.equal(reloadNotice, 'This course was updated. Reload the page.');
});
