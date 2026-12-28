import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs, hiddenNavGroups } from '../scripts/build.mjs';

// R32 batch 5: each long runtime or workspace page became a short overview. This is every
// section id the long page had, and the page (and section) that holds it now. '' means it is
// still there.
const r = '/kei/runtime/';
const w = '/kei/workspaces/';
const sections = {
  '/kei/workspaces': {
    'organization-or-workspace': `${w}organization-or-workspace`,
    'what-is-scoped-to-a-workspace': `${w}what-a-workspace-holds`,
    'the-default-workspace': `${w}choose-a-workspace`,
    'who-can-create-or-switch-workspaces': `${w}who-can-create-or-switch`,
    'set-up-a-new-workspace': '',
    'in-the-console': `${w}set-up-in-the-console`,
    'with-the-cli': `${w}set-up-with-the-cli`,
    'test-a-new-workspace-before-real-use': `${w}test-a-new-workspace`,
    '1-use-a-separate-test-workspace': `${w}test-a-new-workspace#use-a-separate-test-workspace`,
    '2-make-one-allowed-call-and-one-denied-call': `${w}test-a-new-workspace#make-one-allowed-call-and-one-denied-call`,
    '3-read-the-audit-records': `${w}promote-a-workspace#read-the-audit-records`,
    '4-promote-the-setup-to-the-real-workspace': `${w}promote-a-workspace`,
    '5-clean-up-the-test-workspace': `${w}promote-a-workspace#clean-up-the-test-workspace`,
    troubleshooting: '',
    'the-coding-agent-is-connected-to-the-wrong-workspace': `${w}fix-the-wrong-workspace#the-coding-agent-is-connected-to-the-wrong-workspace`,
    'policies-do-not-show-up': `${w}find-missing-policies`,
    'the-runtime-is-bound-to-a-different-workspace': `${w}fix-the-wrong-workspace#the-runtime-is-bound-to-a-different-workspace`,
    'learn-more': '',
  },
  '/kei/runtime/secret-manager': {
    'choose-one-backend-per-runtime': '',
    'aws-secrets-manager': `${r}aws-secrets-manager`,
    'azure-key-vault': `${r}azure-key-vault`,
    'gcp-secret-manager': `${r}gcp-secret-manager`,
    'enter-the-credential-reference': `${r}enter-a-credential-reference`,
    verify: `${r}check-connector-secrets`,
    troubleshooting: `${r}fix-credential-sync`,
    'credential-sync-errors': `${r}fix-credential-sync`,
  },
  '/kei/runtime/tenant-runtime': {
    'how-kei-checks-a-connector-call': `${r}how-kei-checks-a-connector-call`,
    'protected-vs-local-tool-calls': `${r}protected-and-local-tool-calls`,
    'install-for-a-discord-bot-in-docker': `${r}run-the-runtime-in-docker`,
    'install-with-curl-for-a-local-coding-harness': '',
    'recovery-from-failed-credential-creation': `${r}create-a-missing-credential`,
    'heartbeats-and-offline-status': `${r}create-a-missing-credential#heartbeats-and-offline-status`,
    'verify-policy-enforcement': `${r}check-policy-enforcement`,
    'disabling-kei-proxy-denies-every-tool-call-kei-would-check': `${r}check-policy-enforcement#disabling-kei-proxy-denies-every-tool-call-kei-would-check`,
  },
  '/kei/runtime/runtime-credential': {
    'runtime-credential': '',
    'what-else-protects-a-service': `${r}what-protects-a-service`,
    'shared-or-separate': `${r}share-or-separate-credentials`,
    'which-one-to-choose': `${r}share-or-separate-credentials#which-one-to-choose`,
    'which-programs-read-it': `${r}share-or-separate-credentials#which-programs-read-it`,
    'store-the-credential': '',
    'credential-leaked': `${r}replace-the-runtime-credential`,
    'on-your-own-machine': `${r}replace-the-runtime-credential#on-your-own-machine`,
    'on-a-deployed-runtime': `${r}replace-the-runtime-credential#on-a-deployed-runtime`,
    'check-it-worked': `${r}replace-the-runtime-credential#check-it-worked`,
  },
  '/kei/runtime-cli-and-policies': { 'the-runtime': '', 'the-kei-cli': '', 'policy-management': '', 'data-protection': '/kei/audit/encryption', next: '' },
};

let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-runtime-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const html = (pathname) => built(`${pathname.slice(1)}.html`);
const ids = (source) => [...source.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);

// { child: its overview }
const parents = new Map(Object.entries(sections).flatMap(([overview, fragments]) =>
  Object.values(fragments).map((target) => target.split('#')[0]).filter((child) => child.startsWith(r) || child.startsWith(w)).map((child) => [child, overview])));
// Second steps: { child: the page that leads to it }. They still open with a link to the overview.
const secondSteps = {
  [`${r}grant-aws-secret-access`]: `${r}aws-secrets-manager`,
  [`${r}grant-azure-secret-access`]: `${r}azure-key-vault`,
  [`${r}credential-sync-messages`]: `${r}fix-credential-sync`,
};
for (const [child, step] of Object.entries(secondSteps)) parents.set(child, parents.get(step));

for (const [page, fragments] of Object.entries(sections)) {
  test(`every old section link on ${page} reaches its new page`, async () => {
    const source = await html(page);
    const all = ids(source);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${page}#${id} is still an anchor`);
      const moved = source.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
      assert.equal(moved, target, `${page}#${id}`);
      if (!target) continue;
      const [pathname, hash] = target.split('#');
      const targetIds = ids(await html(pathname));
      if (hash) assert.ok(targetIds.includes(hash), `${target} has that section`);
    }
  });
}

test('the old runtime and workspace addresses stay: none of them redirects', async () => {
  const rules = (await built('_redirects')).split('\n').map((line) => line.split(/\s+/)[0]);
  for (const page of Object.keys(sections)) assert.ok(!rules.some((from) => from === page || from === `${page}/`), page);
});

test('every new page is linked from the page before it, listed unless its group is hidden, has a Markdown copy, and links back', async () => {
  const [sitemap, llms] = [await built('sitemap.xml'), await built('llms.txt')];
  for (const [child, overview] of parents) {
    const listed = !hiddenNavGroups.has((await built(`${child.slice(1)}.md`)).match(/^nav_group: (.+)$/m)?.[1]);
    assert.equal(manifest.some((entry) => entry.path === child), listed, `${child} in index.json`);
    assert.equal(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), listed, `${child} in sitemap.xml`);
    assert.equal(llms.includes(`https://docs.haikeilabs.com${child}.md`), listed, `${child}.md in llms.txt`);
    const from = secondSteps[child] ?? overview;
    assert.ok((await built(`${from.slice(1)}.md`)).includes(`](${child}`), `${from} links ${child}`);
    // The first paragraph after the title gives one line of context and the way back.
    const opening = (await built(`${child.slice(1)}.md`)).replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/)[1];
    assert.ok(opening.includes(`](${overview})`), `${child} opens with a link to ${overview}`);
  }
});

// The two workspace fixes sit with the other fixes, where a reader with a problem looks.
const fixes = new Set(['/kei/workspaces/fix-the-wrong-workspace', '/kei/workspaces/find-missing-policies']);

test('a new page sits in the same sidebar group as its overview, and a fix sits in Troubleshooting', async () => {
  const group = async (pathname) => (await built(`${pathname.slice(1)}.md`)).match(/^nav_group: (.+)$/m)?.[1];
  for (const [child, overview] of parents) assert.equal(await group(child), fixes.has(child) ? 'Troubleshooting' : await group(overview), child);
});

test('kei-proxy decides and the agent calls the data source itself', async () => {
  const flow = await built('kei/runtime/how-kei-checks-a-connector-call.md');
  assert.match(flow, /the agent or its tool calls the data source directly/);
  for (const page of ['how-kei-checks-a-connector-call', 'tenant-runtime', 'what-protects-a-service', 'protected-and-local-tool-calls']) {
    assert.doesNotMatch(await built(`kei/runtime/${page}.md`), /runtime performs the connector operation|(?:calls?|route it) (?:go(?:es)? )?through (?:the|`kei-proxy)/, page);
  }
});

test('no runtime or workspace page prints raw HTML', async () => {
  for (const page of [...Object.keys(sections), ...parents.keys()]) assert.doesNotMatch(await html(page), /&lt;\/?(?:div|span)\b/, page);
});

test('the workspace setup pages say connectors are behind a feature flag', async () => {
  for (const page of ['set-up-in-the-console', 'set-up-with-the-cli']) {
    const source = await built(`kei/workspaces/${page}.md`);
    const note = source.indexOf('> **Note:** Connectors are behind a feature flag and may not be on for your organization.');
    assert.ok(note > 0 && note < source.search(/^(?:1\. |```bash)/m), page);
  }
});
