import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Owner decisions 2026-12-15: four policies-docs contradictions, settled.
const read = (page) => readFile(new URL(`../content/kei/${page}.md`, import.meta.url), 'utf8');
const body = (md) => md.replace(/^---\n[\s\S]*?\n---\n/, '');

test('time-bound access is called beta, never unsupported', async () => {
  const cover = body(await read('reference/what-kei-policies-cover'));
  assert.doesNotMatch(cover, /not yet support[^.]*time-bound/i);
  assert.match(cover, /time-bound[^.]*beta/i);
  const page = body(await read('policies/time-bound-access'));
  assert.match(page, /beta/i);
  assert.match(page, /not tested/i);
  assert.match(page, /may change/i);
  assert.doesNotMatch(page, /Discord/);
});

test('audit pages describe one download path: Download full history from the S3 archive', async () => {
  for (const page of ['audit/export-the-audit-log', 'audit/logs', 'reference/leave-kei']) {
    const md = body(await read(page));
    assert.match(md, /\*\*Download full history\*\*/, page);
    assert.match(md, /S3/, page);
    assert.doesNotMatch(md, /not a full-archive download|about 30 minutes|keeps audit records for 30 days/, page);
  }
});

test('kei policy test --as lists the subjects the CLI accepts', async () => {
  const md = body(await read('policies/test-a-policy-decision'));
  assert.match(md, /--as user:98a1b2c3/);
  const line = md.split('\n').find((l) => l.includes('The `--as` flag accepts'));
  assert.ok(line, 'the page states what --as accepts');
  for (const form of ['`user:<id>`', '`sp:<id>`', '`agent:<id>`', '`group:<name>`', '`autogroup:member`', '`autogroup:admin`']) {
    assert.ok(line.includes(form), `missing ${form}`);
  }
  assert.ok(!line.includes('harness:'), 'harness: is a source, not a subject');
});

// kei-connector-contracts policy.Render (kei-cli golden skipped-deny.golden.json): a person-sourced
// deny that is not written for this person, including one that names someone else, still leaves
// out every allow it overlaps, so the coding agent asks.
test('skipped-deny pages agree: an overlapping allow is left out even when the deny names someone else', async () => {
  for (const page of ['policies/when-a-deny-is-skipped', 'reference/policies-a-desktop-agent-receives']) {
    const md = await read(page);
    assert.doesNotMatch(md, /withh[eo]ld|holds? back/i, `${page}: jargon`);
    assert.doesNotMatch(md, /can push if another allow covers/i, page);
    assert.match(body(md), /someone else/i, `${page}: names the other-person case`);
    assert.match(body(md), /left out/i, page);
    assert.match(body(md), /asks/i, page);
  }
});

test('brand wording: sentence-case Audit logs and a policies link on the skipped-deny page', async () => {
  assert.doesNotMatch(await read('audit/logs'), /\*\*Audit Logs\*\*/);
  const md = await read('policies/when-a-deny-is-skipped');
  assert.match(md, /\[Set policies for coding agent commands\]\(\/kei\/policies\/govern-harness-commands\)/);
});
