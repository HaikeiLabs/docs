// Per-agent quickstarts (R13), Sync Google Groups (R14), Have users install (R15) and the
// rollout guide (R16), checked on the real content build.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

const contentDir = new URL('../content/', import.meta.url);
const allow = 'kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"';
const deny = 'kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"';
const groupsPage = 'kei/connect-your-harness/sync-google-groups';
const usersPage = 'kei/get-started/have-users-install';
const daemon = '](/agentware/build/start-the-runtime-daemon)';

let outputDir;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'rollout-pages-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));

const source = (name) => readFile(new URL(`${name}.md`, contentDir), 'utf8');
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const fences = (text, lang) => [...text.matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)^```/gm)].filter((match) => match[1] === lang).map((match) => match[2].trim());
const headings = (text) => [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
// Markdown source split at its H2s: [{ heading, body }].
const sections = (text) => text.split(/^## /m).slice(1).map((part) => ({ heading: part.split('\n')[0], body: part.slice(part.indexOf('\n')) }));

for (const [slug, name, connect] of [['claude-code', 'Claude Code', 'claude-code'], ['codex', 'Codex', 'codex'], ['opencode', 'OpenCode', 'opencode']]) {
  test(`R13: the ${name} quickstart runs from install to one allow and one deny, over two pages`, async () => {
    const text = await source(`quickstart/${slug}`);
    // R32: the allow and the deny are on one page that the three agents share.
    const next = await source('quickstart/first-policies');
    assert.deepEqual(headings(text), ['1. Install the kei CLI', '2. Sign in', `3. Connect ${name}`]);
    assert.deepEqual(headings(next), ['Add two policies', 'Run one allowed and one denied call']);
    assert.ok(text.includes('](/quickstart/first-policies#add-two-policies)'));
    assert.ok(next.includes(`**${name}:**`), 'says where the policies go');
    assert.ok(text.includes('](/kei/get-started/install-the-cli)'));
    const commands = [...fences(text, 'sh'), ...fences(next, 'sh')].join('\n').split('\n').filter((line) => line.startsWith('kei '));
    assert.deepEqual(commands, ['kei login', `kei connect ${connect} --workspace Default`, allow, deny, 'kei harness sync']);
    const last = sections(next).at(-1).body;
    assert.match(last, /\*\*Allowed:\*\* `Run kubectl get pods\.`[^\n]*\n2\. \*\*Denied:\*\* `Run git push --force\.`/);
    assert.match(last, /\*\*Audit Logs\*\*/);
    assert.ok(text.includes(`Read https://docs.haikeilabs.com/quickstart/${slug}.md and follow it`), 'one prompt to paste');
    await built(`quickstart/${slug}.html`);
    await built(`quickstart/${slug}.md`);
  });
}

test('R13: the Pi quickstart uses the sandbox template and says when kei-proxy serve is started by hand', async () => {
  const text = await source('quickstart/pi-in-sandbox');
  assert.ok(text.includes('https://github.com/HaikeiLabs/pi-agent-template'));
  assert.ok(text.includes('./setup.sh'));
  assert.match(text, /`kei connect pi` does not start `kei-proxy serve`/);
  assert.ok(text.includes('](/kei/connect-your-harness/connect-pi)'), 'adapter steps');
  assert.ok(text.includes(daemon), 'daemon steps');
  assert.ok(text.includes('](/quickstart/pi-first-policies#3-add-two-policies)'), 'next page');
  const next = await source('quickstart/pi-first-policies');
  const last = sections(next).at(-1);
  assert.match(last.heading, /Run one allowed and one denied call$/);
  assert.match(last.body, /\*\*Allowed:\*\* `Run ls\.`[^\n]*\n2\. \*\*Denied:\*\* `Run git push --force\.`/);
  assert.doesNotMatch(text + next, /kei harness sync\n/, 'Pi asks the runtime; there is nothing to sync');
});

test('Pi sandbox addresses redirect once and the page is discoverable', async () => {
  const rules = (await built('_redirects')).split('\n');
  for (const [from, to] of [['/quickstart/pi', '/quickstart/pi-in-sandbox'], ['/quickstart/pi/', '/quickstart/pi-in-sandbox'], ['/quickstart/pi.md', '/quickstart/pi-in-sandbox.md']]) {
    assert.deepEqual(rules.filter((rule) => rule.startsWith(`${from} `)), [`${from} ${to} 301`]);
    assert.ok(!rules.some((rule) => rule.startsWith(`${to} `)), `${to} does not redirect`);
  }
  for (const file of ['sitemap.xml', 'llms.txt']) {
    const text = await built(file);
    assert.ok(text.includes('https://docs.haikeilabs.com/quickstart/pi-in-sandbox'), file);
    assert.ok(!text.includes('https://docs.haikeilabs.com/quickstart/pi-local'), file);
  }
  assert.match(await source('kei/connect-your-harness/harness-setup'), /service[^.]*heartbeat/i);
});

test('R13: the Open WebUI quickstart is short and ends in an allow and a deny', async () => {
  const text = await source('quickstart/open-webui');
  assert.ok(text.includes('](/kei/connect-your-harness/openwebui)'));
  for (const target of ['model:invoke', 'tool:<name>']) assert.ok(text.includes(`--allow ${target.includes('<') ? `"${target}"` : target}`), target);
  const last = sections(text).at(-1);
  assert.match(last.heading, /Run one allowed and one denied call$/);
  assert.ok(last.body.includes('Refused (kei.denied)'));
  assert.ok(text.split('\n').length < 80);
});

test('the published Markdown of the Pi allow and deny page has no TODO notes', async () => {
  assert.doesNotMatch(await built('quickstart/pi-first-policies.md'), /TODO/);
});

test('R13: the existing quickstart page is the chooser, and every entry point opens the new pages', async () => {
  const chooser = await source('kei/get-started/bring-your-agent');
  const slugs = ['claude-code', 'codex', 'opencode', 'pi-in-sandbox', 'open-webui'];
  for (const slug of slugs) {
    assert.ok(chooser.includes(`](/quickstart/${slug})`), `chooser ${slug}`);
  }
  assert.doesNotMatch(chooser, /^## \d/m, 'the steps moved to the quickstarts');
  const menu = (await built('index.html')).match(/<details class="site-menu[^"]*" data-menu="documentation"[\s\S]*?<\/details>/)[0];
  assert.deepEqual([...menu.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]).slice(1, 6), ['claude-code', 'codex', 'opencode', 'pi-in-sandbox', 'open-webui'].map((slug) => `/quickstart/${slug}`));
  const redirects = (await built('_redirects')).split('\n');
  for (const from of ['/quickstart', '/quickstart/']) assert.ok(redirects.includes(`${from} /kei/get-started/bring-your-agent 301`), from);
});

test('R14: Sync Google Groups is the customer view, with the open question hidden from readers', async () => {
  const text = await source(groupsPage);
  assert.match(text, /^---\n[\s\S]*?\n---\n\n<!-- TODO\(confirm\): [^\n]+ -->\n/, 'TODO at the top of the source');
  const html = await built(`${groupsPage}.html`);
  assert.doesNotMatch(html, /TODO|feature flag/i);
  assert.match(html, /<h1>Sync Google Groups<\/h1>/);
  assert.ok(text.includes('**Settings → Google Groups**'));
  for (const label of ['Continue to Google authorization', 'Load selected members', 'Review and apply selected memberships', 'Start another one-time import']) assert.ok(text.includes(`**${label}**`), label);
  assert.doesNotMatch(text, /localhost|mock|fixture|compose|synthetic|worktree|dev@example/i);
  assert.match(text, /never removes/);
  assert.ok(headings(text).includes('Run it again'));
});

test('R15: Have users install covers the invite, the sign-in, one prompt and who approves', async () => {
  const text = await source(usersPage);
  assert.deepEqual(headings(text), ['1. Invite people', '2. Send them one prompt', '3. Approve each sign-in', 'Check it worked']);
  for (const label of ['Users', 'Invite user', 'Accept invitation', 'The code matches my terminal']) assert.ok(text.includes(`**${label}**`), label);
  assert.ok(text.includes('](/kei/get-started/install-the-cli)'));
  assert.match(text, /owner or admin/);
  // The session and the machine's policies follow the approver, not the person at the keyboard.
  const approve = sections(text).find(({ heading }) => heading === '3. Approve each sign-in').body;
  assert.match(approve, /> \*\*Warning:\*\*/);
  assert.match(approve, /`kei logout`/);
  assert.match(fences(text, 'text')[0], /Do not add policies/);
});

test('R16: the rollout guide has the four steps, each linked to its page', async () => {
  const text = await source('kei/guides/roll-out-kei');
  const html = await built('kei/guides/roll-out-kei.html');
  assert.match(html, /<h1>Roll out Kei to your company<\/h1>/);
  const steps = sections(text);
  assert.deepEqual(steps.map(({ heading }) => heading), ['1. Sync directory groups', '2. Set policies by group', '3. Have users install', '4. Watch the audit log']);
  for (const [index, href] of [`/${groupsPage}`, '/kei/policies/create-policies', `/${usersPage}`, '/kei/audit/logs'].entries()) assert.ok(steps[index].body.includes(`](${href})`), href);
});

test('the new pages use "coding agent" copy, no exclamation marks, and no second install command', async () => {
  for (const name of ['quickstart/claude-code', 'quickstart/codex', 'quickstart/opencode', 'quickstart/pi-in-sandbox', 'quickstart/first-policies', 'quickstart/pi-first-policies', 'quickstart/open-webui', groupsPage, usersPage, 'kei/guides/roll-out-kei']) {
    const prose = (await source(name)).replace(/^```[\s\S]*?^```/gm, '').replace(/<!--.*?-->/g, '').replace(/`[^`]*`/g, '').replace(/\]\([^)]*\)/g, ']');
    assert.doesNotMatch(prose, /!/, name);
    assert.doesNotMatch(prose, /harness/i, name);
    assert.doesNotMatch(await source(name), /haikeilabs\.com\/install\.sh/, name);
  }
});
