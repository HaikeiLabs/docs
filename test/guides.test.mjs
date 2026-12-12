// Content contract for the Learn guides in content/guides/.
// Each guide is a public page linked from the docs, the course pages and the
// playground, so its slug, front matter and section outline are pinned here.
// Rendering is covered by e2e/guides.spec.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import YAML from 'yaml';
import { findViolations, stripCode } from '../scripts/check-language.mjs';
import { findInternalNotes } from '../scripts/check-internal-notes.mjs';
import { checkLinks } from '../scripts/check-links.mjs';

const contentDir = new URL('../content/', import.meta.url);

// slug: the public URL is /guides/<slug>/, and other repos link to it.
// headings: the H2 outline, in order.
export const guides = [
  {
    slug: 'how-kei-fits-your-harness',
    title: 'How Kei fits your coding agent',
    product: 'kei',
    headings: [
      'Three words to know',
      'What Kei adds',
      'Where Kei sits in the loop',
      'How each coding agent connects',
      'What stays in your environment',
      'Do you need Kei to start?',
      'Next steps',
    ],
  },
  {
    slug: 'why-build-your-own-harness',
    title: 'Why build your own agent?',
    product: 'agentware',
    headings: [
      'Fewer tools, less room to go wrong',
      'Saved functions run the same way every time',
      'Fewer tokens on every turn',
      'Why MCP and a shell are hard to limit',
      'Pi or a blank file',
      'Next steps',
    ],
  },
  {
    slug: 'tool-call-middleware',
    title: 'Agentware tool-call middleware',
    product: 'agentware',
    headings: [
      'Quickstart',
      'Every family writes tool calls differently',
      'Write the tool once',
      'Pick a formatter once',
      'Every call comes back in one shape',
      'Reasoning is kept apart from the answer',
      'Why one shape matters',
      'Next steps',
    ],
  },
  {
    slug: 'why-deterministic-evals',
    title: 'Why deterministic evals',
    product: 'agentware',
    headings: [
      'Quickstart',
      'An eval is a table test',
      'Why not ask a model to grade?',
      'What a case can check',
      'Example: a code-review agent',
      'Repeats and a pass rate',
      'Next steps',
    ],
  },
  {
    slug: 'run-exported-evals',
    title: 'How to run exported evals',
    product: 'agentware',
    headings: [
      'Quickstart',
      'What the export contains',
      'Run it on your machine',
      'Use a Kei model profile',
      'Run it from Pi',
      'Run it in CI',
      'Next steps',
    ],
  },
  {
    slug: 'catch-skill-regressions',
    title: 'Catch skill regressions',
    product: 'agentware',
    headings: [
      'Quickstart',
      'When to rerun your evals',
      'Profiles for each model',
      'A workflow with a model matrix',
      'Choose where it runs',
      'Read a drop',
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

async function readGuide(slug) {
  return readFile(new URL(`guides/${slug}.md`, contentDir), 'utf8');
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
    const { data } = split(await readGuide(guide.slug));
    assert.equal(data.title, guide.title);
    assert.equal(data.section, 'guides');
    assert.equal(data.product, guide.product);
    assert.ok(['read-and-use', 'reference'].includes(data.type), `type ${data.type}`);
    assert.ok(typeof data.description === 'string' && data.description.trim().length > 0);
    assert.ok(data.description.trim().length <= 160, `description is ${data.description.length} characters`);
    assert.ok(!/!/.test(data.title + data.description), 'no exclamation marks');
  });

  test(`guide ${guide.slug}: section outline`, async () => {
    const { body } = split(await readGuide(guide.slug));
    const outside = stripCode(body);
    assert.ok(!/^# /m.test(outside), 'the layout renders the title as the H1; the body starts at H2');
    const headings = [...outside.matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/\s*\{#[\w-]+\}$/, '').trim());
    assert.deepEqual(headings, guide.headings);
  });

  test(`guide ${guide.slug}: copy rules`, async () => {
    const raw = await readGuide(guide.slug);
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
  { lesson: 'agentware/course/lessons/build-time.md', href: '/guides/tool-call-middleware/' },
];

for (const { lesson, href } of courseCallouts) {
  test(`${lesson} links to ${href}`, async () => {
    const raw = await readFile(new URL(lesson, contentDir), 'utf8');
    assert.ok(raw.includes(`](${href})`), `${lesson} has no link to ${href}`);
  });
}

test('guides carry no internal notes', async () => {
  assert.deepEqual(await findInternalNotes(new URL('guides/', contentDir).pathname), []);
});

test('guide links resolve to pages that exist', async () => {
  await checkLinks(contentDir.pathname);
});
