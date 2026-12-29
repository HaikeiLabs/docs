import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { execFileSync } from 'node:child_process';
import { buildDocs, hiddenNavGroups } from '../scripts/build.mjs';

// R32, last pages: docs#180 owned these four, so every batch skipped them. Each is now a short
// overview. This is every heading id each long page had, and the page (and section) that holds
// it now. '' means it is still on the overview.
const r = '/kei/reference/';
const b = '/agentware/build/';
const o = '/kei/connect-your-harness/';
export const sections = {
  [`${r}contracts-vs-agentware`]: {
    contents: '',
    'contract-vs-sdk-vs-runtime': '',
    'kei-connector-contracts-the-platform-specification': `${r}kei-connector-contracts`,
    'tool-call-template-profile': `${r}tool-call-templates`,
    'how-a-harness-imports-and-uses-templates': `${r}use-tool-call-templates`,
    'operation-contracts': `${r}operation-contracts`,
    'agentware-the-sdk-and-engine': `${r}agentware-connector-engine`,
    'why-not-import-contracts-directly': `${r}why-agentware-wraps-contracts#why-not-import-contracts-directly`,
    'the-runtime-is-decision-only': `${r}decision-only-runtime`,
    'the-authorize-flow': `${r}connector-authorize-flow`,
    'the-providers-package-when-to-use-it-versus-a-template': `${r}providers-or-templates`,
    'what-the-providers-package-is': `${r}go-providers-package`,
    'when-to-use-providers-versus-a-template': `${r}providers-or-templates`,
    'how-templates-and-providers-relate': `${r}providers-or-templates#how-templates-and-providers-relate`,
    'worked-example-a-custom-connector-end-to-end': '',
    '1-write-the-tool-definition': `${r}write-a-connector-tool-definition`,
    '2-validate-the-template': `${r}validate-a-connector-template`,
    '3-register-the-tool-with-kei': `${r}register-a-connector-tool`,
    '4-authorize-and-build-the-provider-call': `${r}build-a-provider-call`,
    '5-the-full-startup-flow': `${r}connector-startup-flow`,
    'complete-example-directory-structure': `${r}connector-example-layout`,
    'learn-more': '',
  },
  [`${b}overview`]: {
    'start-locally': '',
    'pick-your-language': '',
    'what-the-middleware-does': `${b}what-agentware-does`,
    'add-kei-when-needed': `${b}what-agentware-does#add-kei-when-needed`,
    'allow-what-your-agent-needs': `${b}what-agentware-does#allow-what-your-agent-needs`,
    'build-a-connector': `${b}what-agentware-does#build-a-connector`,
    'six-step-protected-path': `${b}connect-an-agent-to-kei`,
    'register-tools-and-run-it': `${b}connect-an-agent-to-kei#register-tools-and-run-it`,
    'six-harness-types': `${b}agents-that-connect-to-kei`,
    'compatible-versions': `${b}compatible-versions`,
    'next-steps': '',
  },
  [`${b}runtime-setup`]: {
    prerequisites: '',
    'install-and-sign-in': `${b}create-a-runtime-for-your-agent`,
    'create-a-runtime-installation': `${b}create-a-runtime-for-your-agent#create-a-runtime-installation`,
    'bootstrap-the-runtime': `${b}create-a-runtime-for-your-agent#bootstrap-the-runtime`,
    'start-the-daemon-and-check-readiness': `${b}start-the-runtime-daemon`,
    'register-the-sdk-harness-and-sync-its-tools': `${b}register-an-sdk-agent`,
    'register-tools-over-the-runtime-socket': `${b}register-an-sdk-agent#register-tools-over-the-runtime-socket`,
    'after-tool-registration': `${b}when-a-new-tool-is-ready`,
    'create-a-group-and-policies': `${b}test-an-allow-and-a-deny`,
    'see-your-audit-entries': `${b}test-an-allow-and-a-deny#see-your-audit-entries`,
    'understand-a-denial': `${b}test-an-allow-and-a-deny#understand-a-denial`,
    'next-steps': '',
  },
  [`${o}openwebui`]: {
    'before-you-start': `${o}openwebui-before-you-start`,
    '1-kei-side': `${o}openwebui-installation`,
    '11-the-agent-and-the-installation': `${o}openwebui-installation`,
    '12-the-runtime-credential': `${o}openwebui-installation#the-runtime-credential`,
    '13-the-model-profile': `${o}openwebui-model-profile`,
    '14-policies': `${o}openwebui-policies`,
    '15-linking-users': `${o}openwebui-link-users`,
    '2-the-image': `${o}openwebui-image`,
    '21-pull-or-mirror-by-digest': `${o}openwebui-image`,
    '22-run-as-uidgid-10001': `${o}openwebui-image#run-as-uid-and-gid-10001`,
    '23-environment': `${o}openwebui-environment`,
    '3-tool-implementations-and-definitions': `${o}openwebui-tools-file`,
    '4-verify': `${o}openwebui-verify`,
    '5-troubleshooting': `${o}openwebui-troubleshooting`,
    related: '',
  },
};

// Pages that hold no old heading of their own, but continue a step or a topic.
export const continued = {
  [`${o}openwebui`]: [`${o}openwebui-tool-loading`, `${o}openwebui-test-calls`],
  [`${b}runtime-setup`]: [`${b}check-runtime-readiness`, `${b}sync-a-tools-manifest`],
  [`${r}contracts-vs-agentware`]: [`${r}operation-contract-versions`, `${r}agentware-build-and-sync`, `${r}connector-tool-definition-fields`, `${r}connector-registration-example`, `${r}provider-call-invariants`],
};

let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-last-split-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const ids = (text) => [...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const children = (map) => [...new Set(Object.values(map).filter(Boolean).map((target) => target.split('#')[0]))];
// The first paragraph after the front matter and any title.
const opening = (text) => text.replace(/^---[\s\S]*?\n---\n/, '').trim().replace(/^# .*\n+/, '').split(/\n\n/)[0];

for (const [page, fragments] of Object.entries(sections)) {
  test(`every old section link on ${page} reaches its new page`, async () => {
    const overview = await built(`${page.slice(1)}.html`);
    const all = ids(overview);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${page}#${id} is still an anchor`);
      const moved = overview.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
      assert.equal(moved, target, `${page}#${id}`);
      if (!target) continue;
      const [pathname, hash] = target.split('#');
      if (hash) assert.ok(ids(await built(`${pathname.slice(1)}.html`)).includes(hash), `${target} has that section`);
    }
  });

  test(`the pages split from ${page} are listed unless their group is hidden, and link back`, async () => {
    const [sitemap, llms, redirects] = [await built('sitemap.xml'), await built('llms.txt'), await built('_redirects')];
    assert.ok(!redirects.split('\n').some((line) => line.split(/\s+/)[0].replace(/\/$/, '') === page), `${page} keeps its address`);
    const overview = await built(`${page.slice(1)}.md`);
    for (const child of [...children(fragments), ...(continued[page] ?? [])]) {
      const listed = !hiddenNavGroups.has((await built(`${child.slice(1)}.md`)).match(/^nav_group: (.+)$/m)?.[1]);
      assert.equal(manifest.some((entry) => entry.path === child), listed, `${child} in index.json`);
      assert.equal(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), listed, `${child} in sitemap.xml`);
      assert.equal(llms.includes(`https://docs.haikeilabs.com${child}.md`), listed, `${child} in llms.txt`);
      assert.ok(opening(await built(`${child.slice(1)}.md`)).includes(`](${page})`), `${child} opens with a link to ${page}`);
      assert.match(overview, new RegExp(`\\]\\(${child}[)#]`), `${page} links ${child}`);
    }
  });
}

test('the tool-manifest v4 content from docs#180 is kept word for word on the split pages', async () => {
  const sdkAgent = (await built('agentware/build/register-an-sdk-agent.md')) + (await built('agentware/build/sync-a-tools-manifest.md'));
  assert.ok(sdkAgent.includes('Agentware 0.21.0 or later sends a `kei.tool-manifest/v4` manifest and needs `kei-proxy` v0.17.0 or later.'));
  assert.ok(sdkAgent.includes('This needs `kei` 0.8.0 or later.'));
  const tools = await built('kei/connect-your-harness/openwebui-tools-file.md');
  assert.ok(tools.includes('schema: kei.tool-manifest/v4'));
  assert.ok(tools.includes('The format\'s v2 and v3 were sunset on 2026-12-11'));
  assert.ok(tools.includes('The v4 tools file below needs `openwebui-kei` v0.5.0 or later.'));
  assert.ok((await built('kei/connect-your-harness/openwebui-policies.md')).includes('From v0.5.0, the image runs `kei-proxy` 0.18.0, which evaluates v2 policy bundles.'));
  assert.ok((await built('kei/connect-your-harness/openwebui-environment.md')).includes('YAML file. Needs v0.5.0 or later.'));
  assert.ok((await built('kei/connect-your-harness/openwebui-tool-loading.md')).includes('installs `haikeilabs-agentware` from Agentware commit `3ba92fd2`'));
  const register = (await built('kei/reference/register-a-connector-tool.md')) + (await built('kei/reference/connector-registration-example.md'));
  assert.ok(register.includes('toolspec.MarshalManifestV4(specs, toolspec.SyncModeReplace)'));
  assert.ok(register.includes('This code needs\nAgentware 0.21.0 or later.') || register.includes('This code needs Agentware 0.21.0 or later.'));
});

test('the Agentware overview does not name Cursor', async () => {
  assert.doesNotMatch(await built('agentware/build/overview.md'), /cursor/i);
});

test('every troubleshooting row on the Open WebUI page survives the split', async () => {
  const rows = (await built('kei/connect-your-harness/openwebui-troubleshooting.md')).split('\n').filter((line) => /^\| (?!---|Symptom)/.test(line));
  assert.equal(rows.length, 15);
});

// R32 (#186): a runnable example stays whole and copyable on one page. These are the fenced
// blocks of the worked example as docs#180 left them on the long page (main at e15964d).
test('every worked-example code block from the long contracts page is whole on one page', async () => {
  const before = execFileSync('git', ['show', 'e15964d1:content/kei/reference/contracts-vs-agentware.md'], { encoding: 'utf8' });
  const worked = before.slice(before.indexOf('## Worked example'));
  // Brand review (#197): the made-up example says protected, not governed.
  const blocks = [...worked.replaceAll('governed', 'protected').matchAll(/^```[^\n]*\n[\s\S]*?^```$/gm)].map((match) => match[0]).filter((block) => !block.startsWith('```mermaid'));
  assert.ok(blocks.length >= 5);
  const targets = [...Object.values(sections[`${r}contracts-vs-agentware`]).filter(Boolean).map((target) => target.split('#')[0]), ...continued[`${r}contracts-vs-agentware`]];
  const pages = await Promise.all(targets.map((target) => built(`${target.slice(1)}.md`)));
  for (const block of blocks) assert.ok(pages.some((text) => text.includes(block)), `kept whole on one page:\n${block.split('\n').slice(0, 3).join('\n')}`);
});
