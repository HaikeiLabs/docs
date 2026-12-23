// Content contract for the product guides in content/agentware/guides/ and
// content/kei/guides/. Each guide is a public page linked from the docs, the
// course pages and the playground, so its slug, front matter and section
// outline are pinned here.
// Rendering is covered by e2e/guides.spec.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import YAML from 'yaml';
import { findViolations, stripCode } from '../scripts/check-language.mjs';
import { findInternalNotes } from '../scripts/check-internal-notes.mjs';
import { checkLinks } from '../scripts/check-links.mjs';

const contentDir = new URL('../content/', import.meta.url);

// slug: the public URL is /agentware/guides/<slug> or /kei/guides/<slug>, and
// other repos link to it.
// headings: the H2 outline, in order.
export const guides = [
  {
    slug: 'how-kei-fits-your-harness',
    title: 'How Kei fits your coding agent',
    product: 'kei',
    headings: [
      'Three words to know',
      'In this guide',
      'Next steps',
    ],
  },
  {
    slug: 'why-build-your-own-harness',
    title: 'Why build your own agent?',
    product: 'agentware',
    headings: [
      'Fewer tools, less room to go wrong',
      'In this guide',
      'Next steps',
    ],
  },
  {
    slug: 'tool-call-middleware',
    title: 'Agentware tool-call middleware',
    product: 'agentware',
    headings: [
      'In this guide',
      'Next steps',
    ],
  },
  {
    slug: 'why-deterministic-evals',
    title: 'Why deterministic evals',
    product: 'agentware',
    headings: [
      'In this guide',
      'Next steps',
    ],
  },
  {
    slug: 'run-exported-evals',
    title: 'How to run exported evals',
    product: 'agentware',
    headings: [
      'Quickstart',
      'In this guide',
      'Next steps',
    ],
  },
  {
    slug: 'catch-skill-regressions',
    title: 'Catch skill regressions',
    product: 'agentware',
    headings: [
      'In this guide',
      'Next steps',
    ],
  },
];

// Words and patterns a public page must not carry: internal hosts, tickets,
// decision records, runner labels and the community's platform name.
const internalPatterns = [
  /\bHAI-\d+\b/,
  /\bADR-\d+\b/,
  /\bspark-[a-z0-9]+\b/i,
  /pedrogpt/i,
  /\.ts\.net\b/,
  /\b100\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/,
  /\bkei-agent-evals\b/,
  /\barc-runners\b/,
  /\bDiscord\b/,
];

const folderOf = (product) => (product === 'kei' ? 'kei/guides' : 'agentware/guides');

async function readGuide(slug, product) {
  return readFile(new URL(`${folderOf(product)}/${slug}.md`, contentDir), 'utf8');
}

function split(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, 'page must start with YAML front matter');
  return { data: YAML.parse(match[1]), body: raw.slice(match[0].length) };
}

// Prose only: front matter, fenced code, inline code and HTML comments removed.
function prose(raw) {
  return stripCode(raw).replace(/^---[\s\S]*?\n---\n/, '').replace(/<!--[\s\S]*?-->/g, '');
}

for (const guide of guides) {
  test(`guide ${guide.slug}: front matter`, async () => {
    const { data } = split(await readGuide(guide.slug, guide.product));
    assert.equal(data.title, guide.title);
    assert.equal(data.nav_group, 'Guides');
    assert.equal(data.product, guide.product);
    assert.ok(['read-and-use', 'reference'].includes(data.type), `type ${data.type}`);
    assert.ok(typeof data.description === 'string' && data.description.trim().length > 0);
    assert.ok(data.description.trim().length <= 160, `description is ${data.description.length} characters`);
    assert.ok(!/!/.test(data.title + data.description), 'no exclamation marks');
  });

  test(`guide ${guide.slug}: section outline`, async () => {
    const { body } = split(await readGuide(guide.slug, guide.product));
    const outside = stripCode(body);
    assert.ok(!/^# /m.test(outside), 'the layout renders the title as the H1; the body starts at H2');
    const headings = [...outside.matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/\s*\{#[\w-]+\}$/, '').trim());
    assert.deepEqual(headings, guide.headings);
  });
}

// The overviews above and the pages they were split into (R32).
const guideFiles = [
  ...(await readdir(new URL('agentware/guides/', contentDir))).map((file) => ({ slug: file.replace(/\.md$/, ''), product: 'agentware' })),
  ...(await readdir(new URL('kei/guides/', contentDir))).map((file) => ({ slug: file.replace(/\.md$/, ''), product: 'kei' })),
];
for (const { slug, product } of guideFiles) {
  test(`guide ${slug}: copy rules`, async () => {
    const raw = await readGuide(slug, product);
    assert.deepEqual(findViolations(raw), [], 'wording contract (check:language)');
    const text = prose(raw);
    assert.ok(!/!(?!\[)/.test(text), 'no exclamation marks in prose');
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), 'no emoji');
    for (const pattern of internalPatterns) assert.ok(!pattern.test(raw), `public page matches ${pattern}`);
    // Every open question is a marked TODO in an HTML comment, never in rendered prose.
    assert.ok(!/TODO/.test(text), 'TODOs belong in <!-- TODO(learn-dallin): ... --> comments');
    for (const todo of raw.matchAll(/TODO\b[^\n]*/g)) assert.match(todo[0], /^TODO\(learn-dallin\): /);
  });
}

// Course lessons that point readers to a guide.
const courseCallouts = [
  { lesson: 'agentware/course/lessons/build-time/one-call-shape.md', href: '/agentware/guides/tool-call-middleware' },
];

for (const { lesson, href } of courseCallouts) {
  test(`${lesson} links to ${href}`, async () => {
    const raw = await readFile(new URL(lesson, contentDir), 'utf8');
    assert.ok(raw.includes(`](${href})`), `${lesson} has no link to ${href}`);
  });
}

test('guides carry no internal notes', async () => {
  assert.deepEqual(await findInternalNotes(new URL('agentware/guides/', contentDir).pathname), []);
  assert.deepEqual(await findInternalNotes(new URL('kei/guides/', contentDir).pathname), []);
});

test('guide links resolve to pages that exist', async () => {
  await checkLinks(contentDir.pathname);
});
