import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';
import { findViolations } from '../scripts/check-language.mjs';
import { headersFor, parseHeaders } from '../scripts/headers.mjs';
import { papers } from '../scripts/papers.mjs';
import { createMarkdown, stripHtmlComments, stripLeadingTitle } from '../scripts/render.mjs';

const contentDir = new URL('../content/', import.meta.url).pathname;
const docs = 'https://docs.haikeilabs.com';
const names = ['policy-decision-and-enforcement', 'principal-model-v1-0-2026-07-23', 'principal-model-v1-1-2026-10-07'];
let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-papers-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await built('index.json'));
});
after(() => rm(outputDir, { recursive: true, force: true }));

const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const source = (name) => readFile(path.join(contentDir, `research/${name}.md`), 'utf8');
const bodyOf = (text) => stripHtmlComments(stripLeadingTitle(text.replace(/^---\n[\s\S]*?\n---\n/, '')));
const sectionPaths = (name) => {
  const paths = manifest.map((entry) => entry.path).filter((url) => url.startsWith(`/research/${name}/`));
  assert.ok(paths.length >= 8, `${name} has section pages`);
  return paths;
};
const article = (html) => html.match(/<article class="prose">([\s\S]*)<\/article>/)[1];
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
// The heading ids a paper had when it was one page: the fragments outside links use.
async function oldFragments(name) {
  const env = {};
  const html = createMarkdown().render(bodyOf(await source(name)), env);
  return [...html.matchAll(/<h[1-6] id="([^"]+)"/g)].map((match) => match[1]);
}

test('R32: each long paper is an overview at its old URL plus section pages', async () => {
  assert.deepEqual(Object.keys(papers).sort(), names.map((name) => `research/${name}.md`));
  for (const name of names) {
    const sections = sectionPaths(name);
    const overview = await built(`research/${name}.html`);
    assert.match(overview, new RegExp(`<link rel="canonical" href="${docs}/research/${name}">`));
    const contents = overview.match(/<nav aria-label="Sections of this paper"[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...contents.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]), sections, `${name} lists its sections in order`);
    for (const url of sections) {
      const html = await built(`${url.slice(1)}.html`);
      assert.equal([...html.matchAll(/<h1\b/g)].length, 1, url);
      assert.match(html, new RegExp(`<link rel="canonical" href="${docs}${url}">`));
      assert.ok(article(html).includes(`href="/research/${name}"`), `${url} links its paper`);
      assert.match(html, new RegExp(`edit/main/content/research/${name}\\.md`), `${url} is edited in the paper's source`);
    }
  }
});

test('R32: every old #fragment is an anchor on the overview and names the section that has the heading', async () => {
  for (const name of names) {
    const overview = article(await built(`research/${name}.html`));
    const fragments = await oldFragments(name);
    assert.ok(fragments.length > 10);
    assert.equal(new Set(ids(overview)).size, ids(overview).length, `${name} has unique ids`);
    for (const id of fragments) {
      const anchor = overview.match(new RegExp(`<[^>]* id="${id}"[^>]*>`))?.[0];
      assert.ok(anchor, `${name}#${id} still exists`);
      const target = anchor.match(/data-section="([^"]+)"/)?.[1];
      if (!target) { assert.match(anchor, /^<h2/, `${name}#${id} stays on the overview`); continue; }
      const [url, hash] = target.split('#');
      assert.equal(hash, id);
      assert.ok(ids(await built(`${url.slice(1)}.html`)).includes(id), `${target} exists`);
    }
  }
});

test('R32: the overview and sections hold the whole paper, in order and unedited', async () => {
  for (const name of names) {
    const text = await source(name);
    assert.equal(await built(`research/${name}.md`), stripHtmlComments(text), `${name}.md is the full original without author comments`);
    const copies = [];
    for (const url of sectionPaths(name)) copies.push((await built(`${url.slice(1)}.md`)).replace(/^---\n[\s\S]*?\n---\n\n/, ''));
    const body = bodyOf(text);
    const joined = copies.join('');
    assert.ok(body.endsWith(joined), `${name}: the section copies join into the paper`);
    // Only the notes and, in the policy paper, its title block stay on the overview.
    assert.ok(joined.length > body.length * 0.9, `${name}: ${joined.length} of ${body.length} characters are in sections`);
    const count = (html, tag) => [...html.matchAll(new RegExp(`<${tag}[ >]`, 'g'))].length;
    const whole = createMarkdown().render(body, {});
    const pages = [article(await built(`research/${name}.html`)).replace(/<nav [\s\S]*<\/nav>/, '')];
    for (const url of sectionPaths(name)) pages.push(article(await built(`${url.slice(1)}.html`)));
    for (const tag of ['table', 'tr', 'pre', 'li']) assert.equal(pages.reduce((sum, html) => sum + count(html, tag), 0), count(whole, tag), `${name}: every ${tag}`);
  }
});

test('R32: the overview offers the full text as a Markdown download next to the PDF', async () => {
  for (const name of names) {
    const overview = article(await built(`research/${name}.html`));
    assert.match(overview, new RegExp(`<a href="/research/${name}\\.md" download="">`));
    assert.match(overview, new RegExp(`href="https://haikeilabs\\.com/whitepapers/${name}\\.pdf"`));
  }
});

test('R32: previous and next links walk each paper from the overview through every section', async () => {
  for (const name of names) {
    const order = [`/research/${name}`, ...sectionPaths(name)];
    for (const [index, url] of order.entries()) {
      const html = await built(`${url.slice(1)}.html`);
      if (index) assert.match(html, new RegExp(`<a class="pager-prev" href="${order[index - 1]}"`), url);
      if (index < order.length - 1) assert.match(html, new RegExp(`<a class="pager-next" href="${order[index + 1]}"`), url);
    }
  }
});

test('R32: section pages keep the citation and historical status of their paper', async () => {
  for (const name of names) {
    const historical = name.startsWith('principal-model');
    const title = (await source(name)).match(/^title: "(.*)"$/m)[1];
    for (const url of sectionPaths(name)) {
      const html = await built(`${url.slice(1)}.html`);
      const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
      const part = schemas.find((schema) => schema['@type'] === 'TechArticle');
      assert.deepEqual(part.isPartOf, { '@type': 'TechArticle', headline: title, url: `${docs}/research/${name}` });
      assert.deepEqual(schemas.find((schema) => schema['@type'] === 'BreadcrumbList').itemListElement.map((item) => item.item), [`${docs}/`, `${docs}/research/`, `${docs}/research/${name}`, `${docs}${url}`]);
      assert.equal(/Historical version, superseded/.test(article(html)), historical, url);
    }
  }
});

test('R32: sections are in the sitemap, llms.txt and search with distinct names, and not in the sidebar', async () => {
  const sitemap = await built('sitemap.xml');
  const llms = await built('llms.txt');
  const rules = parseHeaders(await built('_headers'));
  const sections = names.flatMap(sectionPaths).map((url) => manifest.find((entry) => entry.path === url));
  assert.equal(new Set(sections.map((entry) => entry.title)).size, sections.length);
  for (const entry of sections) {
    assert.ok(sitemap.includes(`<loc>${docs}${entry.path}</loc>`), entry.path);
    assert.ok(llms.includes(`](${docs}${entry.path})`), entry.path);
    assert.equal(entry.nav_title, entry.title);
    const html = await built(`${entry.path.slice(1)}.html`);
    assert.ok(html.match(/<title>([^<]*)<\/title>/)[1].length <= 65, entry.path);
    assert.ok(html.match(/<meta name="description" content="([^"]*)">/)[1].length <= 165, entry.path);
    assert.ok(!html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/)[0].includes(`href="${entry.path}"`), entry.path);
    const headers = headersFor(rules, `${entry.path}.md`);
    assert.equal(headers.link, `<${docs}${entry.path}>; rel="canonical"`);
    assert.equal(headers['x-robots-tag'], 'noindex');
  }
});

test('R32: repository links in the v1.1 banner still resolve from its section page', async () => {
  const rules = (await built('_redirects')).split('\n');
  for (const [file, to] of [['md', '/research/policy-decision-and-enforcement'], ['pdf', 'https://haikeilabs.com/whitepapers/policy-decision-and-enforcement.pdf']]) {
    assert.ok(rules.includes(`/research/principal-model-v1-1-2026-10-07/docs/whitepapers/policy-decision-and-enforcement.${file} ${to} 301`));
  }
});

// check:language reads content/ only. A title that is a paper's own heading keeps its words
// ("6.3 Agent Harness Tokens"); a title written in scripts/papers.mjs is docs copy.
test('R32: section titles written for the reading edition follow the docs wording ("coding agent", not "harness")', async () => {
  for (const [file, { sections }] of Object.entries(papers)) {
    const headings = new Set([...(await readFile(path.join(contentDir, file), 'utf8')).matchAll(/^#{2,6} (.+)$/gm)].map((match) => match[1].trim()));
    const written = sections.map(({ title }) => title).filter((title) => !headings.has(title));
    assert.ok(written.length, `${file} has written titles`);
    for (const title of written) assert.deepEqual(findViolations(title), [], `${file}: ${title}`);
  }
});
