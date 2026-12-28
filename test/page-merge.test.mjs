import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const contentDir = new URL('../content/', import.meta.url).pathname;
let outputDir;
let sources;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-merge-'));
  await buildDocs({ outputDir });
  const names = (await readdir(contentDir, { recursive: true })).filter((name) => name.endsWith('.md')).map((name) => name.split(path.sep).join('/'));
  sources = new Map(await Promise.all(names.map(async (name) => [name, await readFile(path.join(contentDir, name), 'utf8')])));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const title = (file) => sources.get(file).match(/^title: "?(.*?)"?$/m)[1];

// R20: each page that merged into another, and where it went.
const merged = {
  '/kei/get-started/install-skills': '/skills/',
  '/agentware/getting-started/overview': '/agentware/build/overview',
  '/agentware/make-and-maintain/intro': '/agentware/build/overview',
  '/kei/reference/agentware-sdk': '/agentware/build/overview',
  '/kei/get-started/connect-your-agent': '/kei/get-started/bring-your-agent',
  '/kei/get-started/connect-this-machine': '/kei/get-started/bring-your-agent',
  '/kei/get-started/prove-it': '/kei/get-started/bring-your-agent',
  '/kei/policies/your-first-policy': '/kei/policies/create-policies',
  '/kei/policies/policies-and-approvals': '/kei/policies/policies-explained',
  '/kei/policies/what-can-i-do-here': '/kei/policies/policies-explained',
  '/kei/policies/policy-precedence': '/kei/reference/how-kei-decides',
  '/kei/reference/autogroups': '/kei/policies/groups-and-autogroups',
  '/kei/runtime/troubleshooting': '/kei/get-started/troubleshooting',
};

test('R20: every merged page is gone and its URLs redirect to the new home', async () => {
  const rules = new Map((await built('_redirects')).split('\n').filter(Boolean).map((line) => { const [from, to, status] = line.split(/\s+/); return [from, `${to} ${status}`]; }));
  for (const [from, to] of Object.entries(merged)) {
    assert.ok(!sources.has(`${from.slice(1)}.md`), `${from} is merged`);
    for (const source of [from, `${from}/`]) assert.equal(rules.get(source), `${to} 301`, source);
    assert.equal(rules.get(`${from}.md`), `${to.replace(/\/$/, '')}.md 301`, `${from}.md`);
    assert.ok(!rules.has(to), `${to} is not redirected again`);
  }
});

test('R20: no page links a merged URL', () => {
  for (const [name, text] of sources) {
    for (const from of Object.keys(merged)) assert.doesNotMatch(text, new RegExp(`\\]\\((?:https://docs\\.haikeilabs\\.com)?${from}(?:[)#/]|\\.md)`), `${name} links ${from}`);
  }
});

test('R20: the sidebar uses the task-named groups of mockup board 2b', async () => {
  const html = await built('kei/reference/cli.html');
  const groups = (product) => {
    const tree = html.match(new RegExp(`data-nav-tree="${product}"[\\s\\S]*?</div>`))[0];
    return [...tree.matchAll(/<summary class="nav-section">([^<]+)<\/summary>/g)].map((match) => match[1]);
  };
  assert.deepEqual(groups('learn'), ['Courses', 'Builds']);
  assert.deepEqual(groups('agentware'), ['Get started', 'Add permissions and audit', 'Guides', 'Reference']);
  assert.deepEqual(groups('kei'), ['Overview', 'Get started', 'Roll out to your organization', 'Write policies', 'See what happened', 'Manage agents', 'Workspaces', 'Runtime', 'Troubleshooting', 'Guides', 'How Kei works', 'Custom connectors', 'Reference']);
});

test('R20: a sidebar never shows one title twice, or one page twice', async () => {
  const nav = (await built('kei/reference/cli.html')).match(/<nav aria-label="Documentation">[\s\S]*?<\/nav>/)[0];
  const links = [...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  for (const index of [1, 2]) {
    const values = links.map((match) => match[index]);
    assert.deepEqual(values.filter((value, at) => values.indexOf(value) !== at), []);
  }
});

test('R21: the guide is "Add permissions and audit to your agent" and opens at its own URL', async () => {
  assert.match(title('builds/add-permissions-and-audit.md'), /^Add permissions and audit to your agent/);
  assert.doesNotMatch(await built('_redirects'), /^\/builds\/add-permissions-and-audit\/? /m);
  const nav = await built('kei/reference/cli.html');
  assert.match(nav, /<a href="\/builds\/add-permissions-and-audit">Add permissions and audit to your agent<\/a>/);
});

test('R20, R23: page titles name the task', () => {
  for (const [file, expected] of Object.entries({
    'skills.md': 'Install Haikei Skills',
    'agentware/build/overview.md': 'Build your first agent',
    'kei/get-started/bring-your-agent.md': 'Connect your coding agent',
    'kei/get-started/troubleshooting.md': 'Troubleshoot setup',
    'kei/policies/create-policies.md': 'Write a policy',
    'kei/policies/groups-and-autogroups.md': 'Set policies by group',
    'kei/reference/how-kei-decides.md': 'How Kei decides',
    'kei/connectors/connectors.md': 'Connect a data source',
    'kei/audit/logs.md': 'Read the audit log',
    'kei/workspaces.md': 'Set up a workspace',
    'kei/runtime/model-profiles.md': 'Choose a model for your agent',
    'kei/runtime-cli-and-policies.md': 'Set up the runtime, CLI and policies',
  })) assert.equal(title(file), expected, file);
});

test('the merged pages say "coding agent" and keep guardrails out of their headings', () => {
  for (const name of ['skills.md', 'agentware/build/overview.md', 'kei/get-started/bring-your-agent.md', 'kei/get-started/troubleshooting.md', 'kei/runtime/runtime-credential.md', 'kei/policies/create-policies.md', 'kei/policies/policies-explained.md', 'kei/policies/groups-and-autogroups.md', 'kei/reference/how-kei-decides.md', 'kei/reference/policy-decision-examples.md']) {
    const text = sources.get(name).replace(/^```[\s\S]*?^```/gm, '').replace(/<!--[\s\S]*?-->/g, '');
    for (const [heading] of text.matchAll(/^#+ .*$/gm)) assert.doesNotMatch(heading.replace(/\{#.*\}|`[^`]*`/g, ''), /guardrail|harness/i, `${name}: ${heading}`);
    assert.doesNotMatch(text.replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, ']').replace(/\{#[^}]*\}/g, ''), /harness(?!-)|!(?!\[)/i, name);
  }
});
