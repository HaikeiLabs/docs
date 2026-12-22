import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const contentDir = new URL('../content/', import.meta.url).pathname;
const installPage = 'kei/get-started/install-the-cli.md';
const installLine = 'curl -fsSL https://haikeilabs.com/install.sh | bash';

let outputDir;
let sources;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-setup-'));
  await buildDocs({ outputDir });
  const names = (await readdir(contentDir, { recursive: true })).filter((name) => name.endsWith('.md')).map((name) => name.split(path.sep).join('/'));
  sources = new Map(await Promise.all(names.map(async (name) => [name, await readFile(path.join(contentDir, name), 'utf8')])));
});
after(() => rm(outputDir, { recursive: true, force: true }));

const filesWith = (pattern) => [...sources].filter(([, text]) => pattern.test(text)).map(([name]) => name).sort();
const read = (file) => readFile(path.join(outputDir, file), 'utf8');

test('R12: the install page shows the one install line first', () => {
  const firstBlock = sources.get(installPage)?.match(/```sh\n([\s\S]*?)```/)?.[1].trim();
  assert.equal(firstBlock, installLine);
});

test('R12: only the install pages and the agent-readable guide carry the install command, and the setup pages link the install page', () => {
  // get-started.md is one file an agent fetches, so it repeats the same line (R4).
  assert.deepEqual(filesWith(/haikeilabs\.com\/install\.sh/), ['get-started.md', installPage, 'kei/get-started/installer-options.md']);
  assert.ok(sources.get('get-started.md').includes(`\n${installLine}\n`));
  for (const name of ['kei/get-started/bring-your-agent.md', 'kei/get-started/troubleshooting.md', 'kei/connect-your-harness/harness-setup.md', 'kei/runtime/tenant-runtime.md', 'kei/reference/cli.md', 'agentware/build/create-a-runtime-for-your-agent.md', 'agentware/build/connect-an-agent-to-kei.md']) {
    assert.match(sources.get(name), /\]\(\/kei\/get-started\/install-the-cli(?:#[\w-]+)?\)/, name);
  }
});

test('R18: kei connect is the only setup flow', () => {
  assert.deepEqual(filesWith(/setup-(?:claude-code|codex|opencode|lib)\.sh/), [], 'setup scripts');
  assert.deepEqual(filesWith(/0\.1\.17/), [], 'kei-cli 0.1.17');
  // Replacing a workstation's credential: no other kei 0.7.2 command writes a new one to kei.yaml.
  assert.deepEqual(filesWith(/kei setup/), ['kei/runtime/replace-the-runtime-credential.md'], 'kei setup');
  // Open WebUI is a server deployment: kei connect and the console wizard do not offer its platform.
  assert.deepEqual(filesWith(/kei bot init/), ['kei/connect-your-harness/openwebui-installation.md'], 'kei bot init');
  for (const agent of ['claude-code', 'codex', 'opencode', 'pi']) assert.ok(sources.get('kei/connect-your-harness/harness-setup.md').includes(`kei connect ${agent}`), agent);
});

test('R19: the install page and the Kei overview share one "What is what" section', () => {
  const section = (name) => sources.get(name)?.match(/## What is what\n([\s\S]*?)(?=\n## |$)/)?.[1].trim();
  assert.ok(section(installPage));
  assert.equal(section(installPage), section('kei/overview.md'));
  for (const term of ['Kei', 'The runtime', 'The kei CLI', 'Agentware']) assert.ok(section(installPage).includes(`| **${term}** |`), term);
});

test('R19: Agentware and evals pages do not open with the Kei introduction', async () => {
  for (const file of ['agentware/build/overview.html', 'agentware/build/python.html', 'agentware/course/index.html', 'agentware/course/tool-call/index.html', 'evals/course/index.html', 'evals/course/what-to-evaluate/index.html']) {
    assert.doesNotMatch(await read(file), /class="kei-introduction"/, file);
  }
});

test('R22: the command policy page does not mention policy weights', () => {
  assert.deepEqual(filesWith(/policy weights/i), []);
  assert.ok(sources.get('kei/connect-your-harness/how-command-policies-apply.md').includes('deny-overrides, matching rules, and worked examples'));
});
