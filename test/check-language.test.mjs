import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkLanguage, findViolations } from '../scripts/check-language.mjs';

async function withTempFiles(files, run) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'check-language-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      await writeFile(path.join(dir, name), content);
    }
    return await run(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('fails on a bad line outside code', async () => {
  await withTempFiles(
    { 'bad.md': '# Title\n\nThe runtime makes a governed call.\n' },
    async (dir) => {
      const problems = await checkLanguage(dir);
      assert.equal(problems.length, 1);
      assert.match(problems[0], /^bad\.md:3: "governed"$/);
    },
  );
});

test('passes when the word only appears in inline code', async () => {
  await withTempFiles(
    { 'ok.md': 'Call `governed_call` through the proxy.\n' },
    async (dir) => {
      assert.deepEqual(await checkLanguage(dir), []);
    },
  );
});

test('passes when the word only appears in a fenced code block', async () => {
  await withTempFiles(
    {
      'ok.md': 'Example:\n\n```json\n{ "tags": ["governed-connector"] }\n```\n',
    },
    async (dir) => {
      assert.deepEqual(await checkLanguage(dir), []);
    },
  );
});

test('flags every banned variant as a whole word', () => {
  const violations = findViolations('Kei governance, it governs, ungoverned and non-governed calls.');
  assert.deepEqual(
    violations.map((v) => v.word),
    ['governance', 'governs', 'ungoverned', 'governed'],
  );
});

test('fails on "Kei skills" with a Haikei Skills fix', async () => {
  await withTempFiles(
    { 'bad.md': 'Install the Kei skills into your assistant.\n' },
    async (dir) => {
      const problems = await checkLanguage(dir);
      assert.equal(problems.length, 1);
      assert.match(problems[0], /^bad\.md:1: "Kei skills" → Haikei Skills$/);
    },
  );
});

test('fails on "Kei guardrails" with a Kei policies fix', async () => {
  await withTempFiles(
    { 'bad.md': 'Add Kei guardrails to the agent.\n' },
    async (dir) => {
      const problems = await checkLanguage(dir);
      assert.equal(problems.length, 1);
      assert.match(problems[0], /^bad\.md:1: "Kei guardrails" → Kei policies$/);
    },
  );
});

test('fails on lowercase agentware in prose', () => {
  const violations = findViolations('Build it with agentware today.');
  assert.deepEqual(
    violations.map((v) => [v.word, v.fix]),
    [['agentware', 'Agentware']],
  );
});

test('allows agentware in inline code, URLs and paths', () => {
  const text =
    'Install `agentware` from https://github.com/haikeilabs/agentware, ' +
    'then read agentware/README.md, go/agentware and kei-agentware notes.';
  assert.deepEqual(findViolations(text), []);
});

test('allows agentware in anchor fragments but flags headings', () => {
  const anchored = 'See [Agentware: the SDK](#agentware-the-sdk) for details.';
  assert.deepEqual(findViolations(anchored), []);
  const heading = findViolations('# agentware SDK middleware');
  assert.deepEqual(heading.map((v) => v.fix), ['Agentware']);
});

test('exempts the product: enum value but still checks title and description', () => {
  const text =
    '---\ntitle: Build with agentware\nproduct: agentware\n' +
    'description: Use Agentware well.\n---\n\nUse agentware today.\n';
  assert.deepEqual(
    findViolations(text).map((v) => v.line),
    [2, 7],
  );
});

test('exempts the course: front-matter const but still checks title and prose', () => {
  const text =
    '---\ntitle: The agentware course\ncourse: agentware\n---\n\n' +
    'course: agentware is prose here.\n';
  assert.deepEqual(
    findViolations(text).map((v) => v.line),
    [2, 6],
  );
});

test('exempts the agentware: version field in front matter but still checks title and prose', () => {
  const text =
    '---\ntitle: The agentware lesson\nagentware: 0.18.1\n---\n\n' +
    'agentware: 0.18.1 is prose here.\n';
  assert.deepEqual(
    findViolations(text).map((v) => v.line),
    [2, 6],
  );
});

test('a versioned lesson with agentware: <version> passes check:language', async () => {
  await withTempFiles(
    { 'lesson.md': '---\ntitle: Lesson\nagentware: 0.18.1\n---\n\nUse Agentware.\n' },
    async (dir) => {
      assert.deepEqual(await checkLanguage(dir), []);
    },
  );
});

test('a course hub page with course: agentware passes check:language', async () => {
  await withTempFiles(
    { 'index.md': '---\ntitle: Agentware course\ncourse: agentware\n---\n\nLearn Agentware.\n' },
    async (dir) => {
      assert.deepEqual(await checkLanguage(dir), []);
    },
  );
});

test('skips text after a verbatim:begin marker, which reproduces a historical document as written', async () => {
  await withTempFiles(
    {
      'archive.md': '---\ntitle: Old paper\n---\n\nA governed intro.\n\n<!-- verbatim:begin -->\n\nEnabling Sovereign Agent Governance.\n',
    },
    async (dir) => {
      assert.deepEqual(await checkLanguage(dir), ['archive.md:5: "governed"']);
    },
  );
});

test('flags "harness" in visible copy but not in code, link targets, URLs or anchors', () => {
  const text = [
    '---',
    'title: Connect a harness',
    '---',
    '## Harnesses {#harness}',
    'Run `kei harness sync`, then see [Set up your coding agent](/kei/connect-your-harness/harness-setup#harness).',
    'A per-harness rule. https://github.com/HaikeiLabs/skills/tree/main/skills/kei-harness-setup',
  ].join('\n');
  assert.deepEqual(findViolations(text), [
    { line: 2, word: 'harness', fix: 'coding agent' },
    { line: 4, word: 'Harnesses', fix: 'coding agent' },
    { line: 6, word: 'harness', fix: 'coding agent' },
  ]);
});

test('published research papers keep their own wording for "harness"', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'check-language-research-'));
  try {
    await mkdir(path.join(dir, 'research'));
    await writeFile(path.join(dir, 'research/paper.md'), 'The agent harness asks first.\n');
    assert.deepEqual(await checkLanguage(dir), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('flags "guardrails" for the policy feature in titles and descriptions', () => {
  const text = [
    '---',
    'title: How Kei puts guardrails on coding agents',
    'nav_title: Guardrails',
    'description: "Put a guardrail on every coding agent."',
    'product: kei',
    '---',
    '# Guardrails for coding agents',
    'Body copy may say guardrails.',
  ].join('\n');
  assert.deepEqual(findViolations(text), [
    { line: 2, word: 'guardrails', fix: 'policies' },
    { line: 3, word: 'Guardrails', fix: 'policies' },
    { line: 4, word: 'guardrail', fix: 'policies' },
    { line: 7, word: 'Guardrails', fix: 'policies' },
  ]);
});

test('allows the playground name, the deterministic guardrails category and Agentware SDK guardrails', () => {
  const page = (product, title) => `---\ntitle: ${title}\nproduct: ${product}\n---\n\nText.\n`;
  assert.deepEqual(findViolations(page('kei', 'Break my guardrails')), []);
  assert.deepEqual(findViolations(page('kei', 'Deterministic guardrails')), []);
  assert.deepEqual(findViolations(page('agentware', 'Agent-loop guardrails')), []);
});

test('nav_parent is a content path in front matter, and prose elsewhere', () => {
  assert.deepEqual(findViolations('---\ntitle: Sync\nnav_parent: kei/connect-your-harness/harness-setup\n---\n\nSync.\n'), []);
  assert.equal(findViolations('---\ntitle: Sync\n---\n\nnav_parent: your harness\n').length, 1);
});
