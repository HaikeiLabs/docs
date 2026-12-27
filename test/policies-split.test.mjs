import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

// R32 batch 3: each long policy, audit and reference page became a short overview. This is every
// heading id the long page had, and the page (and section) that holds it now. '' means it is still there.
const p = '/kei/policies/';
const a = '/kei/audit/';
const r = '/kei/reference/';
const sections = {
  [`${p}policies-explained`]: {
    'key-concepts': '',
    'what-policies-can-control': `${p}how-policies-take-effect#what-policies-can-control`,
    'how-policies-work': `${p}how-policies-take-effect#how-policies-work`,
    'what-happens-when-no-policy-matches': `${p}how-policies-take-effect#what-happens-when-no-policy-matches`,
    'what-can-i-do-here': '',
    'if-you-use-an-agent-connected-to-kei': '',
    'if-you-are-an-organization-owner-or-admin': '',
    'learn-more': '',
  },
  [`${p}create-policies`]: {
    'before-you-start': '',
    'in-the-console': `${p}write-a-policy-in-the-console`,
    'with-the-cli': `${p}write-a-policy-with-the-cli`,
    'check-it-worked': `${p}check-a-policy`,
    'sync-it-to-your-coding-agents': `${p}preview-a-policy-sync`,
    'best-practices': '',
    'learn-more': '',
  },
  [`${p}groups-and-autogroups`]: {
    'create-a-group': `${p}create-a-group`,
    'see-a-groups-members-and-policies': `${p}see-group-policies`,
    'add-members-to-a-group': `${p}add-group-members`,
    'write-a-policy-for-a-group': `${p}write-a-group-policy`,
    'create-one-with-the-cli': `${p}write-a-group-policy#create-one-with-the-cli`,
    'check-it-worked': `${p}write-a-group-policy#check-it-worked`,
    autogroups: `${p}use-autogroups`,
    'what-autogroups-leave-out': `${p}autogroup-limits`,
    'how-autogroups-differ-from-regular-groups': '',
    'group-nesting': `${p}create-a-group#group-nesting`,
    'learn-more': '',
  },
  [`${p}govern-harness-commands`]: {
    'codex-rendering-limits': `${p}codex-policy-limits`,
    'command-policies': '',
    'shell-matching': `${r}command-and-path-patterns#shell-commands`,
    'skill-matching': `${r}command-and-path-patterns#skills`,
    'path-matching': `${r}command-and-path-patterns#file-paths`,
    'how-policies-render-into-each-harness': `${p}how-command-policies-are-written`,
    'skipped-deny-behavior': `${p}when-a-deny-is-skipped`,
    'check-it-worked': `${p}check-command-policies`,
    'best-practices': `${p}check-command-policies#best-practices`,
    'learn-more': '',
  },
  [`${p}test-before-you-sync`]: {
    'test-individual-policy-decisions': `${p}test-a-policy-decision`,
    'test-different-subjects': `${p}test-a-policy-decision#test-different-subjects`,
    'preview-harness-sync-changes': `${p}preview-a-policy-sync`,
    'per-harness-dry-run': `${p}preview-a-policy-sync#per-harness-dry-run`,
    'check-for-drift': `${p}check-for-policy-drift`,
    'full-workflow': '',
    'check-it-worked': '',
    'learn-more': '',
  },
  [`${p}why-was-this-denied`]: {
    'check-the-audit-log': `${p}find-a-denial-in-the-audit-log`,
    'test-with-the-cli': `${p}test-a-policy-decision`,
    'common-reasons-for-denials': `${p}common-denial-reasons`,
    'what-to-do-next': '',
    'learn-more': '',
  },
  [`${p}time-bound-access`]: {
    'grant-time-bound-access-with-the-cli': `${p}grant-time-bound-access#with-the-cli`,
    'grant-time-bound-access-in-the-console': `${p}grant-time-bound-access#in-the-console`,
    'what-time-bound-access-does': `${p}time-bound-access-limits`,
    'check-it-worked': `${p}check-time-bound-access`,
    'learn-more': '',
  },
  [`${p}ask-for-access`]: {
    'how-access-works': '',
    'steps-to-get-access': '',
    '1-check-what-you-need': `${p}request-access#check-what-you-need`,
    '2-contact-an-owner-or-admin': `${p}request-access#contact-an-owner-or-admin`,
    '3-admin-grants-access': `${p}answer-an-access-request`,
    '4-sync-your-harness': `${p}request-access#sync-your-coding-agent`,
    'access-requests-through-the-console': `${p}answer-an-access-request#access-requests-through-the-console`,
    'learn-more': '',
  },
  [`${a}logs`]: {
    'review-recent-activity': '',
    'what-is-recorded': `${a}what-the-audit-log-records`,
    'encrypted-and-digest-only-arguments': `${a}what-the-audit-log-records#encrypted-and-digest-only-arguments`,
    'export-and-retention': `${a}export-the-audit-log`,
  },
  [`${a}encryption`]: {
    'what-is-encrypted': '',
    'opt-in-with-a-customer-key': `${a}encrypt-with-your-key`,
    'rotate-a-key': `${a}manage-encryption-keys#rotate-a-key`,
    'digest-only-records': '',
    'kei-escrow': `${a}manage-encryption-keys#kei-escrow`,
    'manage-keys': `${a}manage-encryption-keys`,
  },
  [`${r}how-kei-decides`]: {
    'decision-model': '',
    'the-rule-step-by-step': `${r}how-a-request-is-evaluated#the-rule-step-by-step`,
    'from-priorities-to-deny-overrides': `${r}policies-without-priority`,
    'what-changed-from-priority-order': `${r}policies-without-priority#what-changed-from-priority-order`,
    'if-your-clients-or-runtimes-still-use-priority': `${r}policies-without-priority#if-your-clients-or-runtimes-still-use-priority`,
    'effect-values': `${r}policy-effect-and-state#effect`,
    'anatomy-of-a-policy': `${r}policy-file-syntax#fields`,
    'who-and-what-a-policy-can-name': `${r}policy-sources`,
    'how-policies-are-collected-and-decided': `${r}how-a-request-is-evaluated`,
    'capability-and-semantics': `${r}required-capabilities`,
    'matching-rules': `${r}policy-targets`,
    'commands-paths-and-skills': `${r}command-and-path-patterns`,
    'tools-capabilities-and-connectors': `${r}policy-targets#tools-capabilities-and-connectors`,
    'where-precedence-is-visible': `${r}see-which-policy-won`,
    'learn-more': '',
  },
  [`${r}policy-decision-examples`]: {
    'a-request-that-matches-both-denied': `${r}example-deny-beats-allow`,
    'a-request-that-matches-only-the-allow-allowed': `${r}example-only-an-allow-matches`,
    'a-request-that-matches-nothing-fails-closed': `${r}example-nothing-matches`,
    'a-deny-scoped-to-one-group-only-that-group-is-affected': `${r}example-deny-for-one-group`,
    'disabled-policies-are-skipped': '',
    'order-does-not-matter': '',
  },
  [`${r}policy-file-syntax`]: {
    'source-patterns-who': `${r}policy-sources`,
    'who-a-policy-can-name': `${r}policy-sources`,
    'autogroup-sources': `${p}use-autogroups`,
    'how-source-patterns-are-matched': `${r}policy-source-forms#how-source-patterns-are-matched`,
    'target-patterns-what': `${r}policy-targets`,
    'shell-matching-details': `${r}command-and-path-patterns#shell-commands`,
    'path-matching-details': `${r}command-and-path-patterns#file-paths`,
    'connector-matching-details': `${r}policy-targets#tools-capabilities-and-connectors`,
    'tool-and-capability-matching-details': `${r}policy-targets#tools-capabilities-and-connectors`,
    effect: `${r}policy-effect-and-state#effect`,
    priority: `${r}policy-effect-and-state#priority`,
    enabled: `${r}policy-effect-and-state#enabled`,
    'legacy-forms': `${r}policy-source-forms#legacy-forms`,
    'learn-more': '',
  },
  [`${r}harness-rendering`]: {
    'desktop-harness-rendering': `${r}desktop-agent-permissions`,
    'claude-code': `${r}desktop-agent-permissions#claude-code`,
    codex: `${r}desktop-agent-permissions#codex`,
    opencode: `${r}desktop-agent-permissions#opencode`,
    'sdk-agentware-rendering': `${r}agentware-policy-checks`,
    pi: '',
    'open-webui': '',
    'which-policies-render-into-which-harness': `${r}policies-a-desktop-agent-receives`,
    'desktop-harnesses-claude-code-codex-opencode': `${r}policies-a-desktop-agent-receives`,
    'sdk-agentware-and-connectors': `${r}agentware-policy-checks#sdk-agentware-and-connectors`,
    'mcp-tools': `${r}agentware-policy-checks#mcp-tools`,
    'skipped-deny-behavior': `${r}policies-a-desktop-agent-receives#skipped-deny-behavior`,
    'per-harness-source-matching-behavior': `${r}sources-a-desktop-agent-matches`,
    'learn-more': '',
  },
  [`${r}how-it-works`]: {
    'how-policies-are-created-and-distributed': `${r}how-policies-are-distributed`,
    'what-happens-on-a-protected-call': '',
    'bring-your-own-editor': `${r}how-each-agent-connects`,
    'whats-planned': `${r}how-each-agent-connects#whats-planned`,
    'learn-more': '',
  },
  [`${r}glossary`]: {
    agent: `${r}agent-terms#agent`,
    agentware: `${r}product-terms#agentware`,
    'audit-record': `${r}policy-terms#audit-record`,
    harness: `${r}agent-terms#harness`,
    'dual-identity': `${r}policy-terms#dual-identity`,
    connector: `${r}runtime-terms#connector`,
    guardrails: `${r}policy-terms#guardrails`,
    'haikei-labs': `${r}product-terms#haikei-labs`,
    'haikei-skills': `${r}product-terms#haikei-skills`,
    kei: `${r}product-terms#kei`,
    'inference-adapter': `${r}runtime-terms#inference-adapter`,
    'kei-policies': `${r}policy-terms#kei-policies`,
    runtime: `${r}runtime-terms#runtime`,
    'runtime-credential': `${r}runtime-terms#runtime-credential`,
    'sovereign-ai': `${r}product-terms#sovereign-ai`,
    'sovereignty-posture': `${r}product-terms#sovereignty-posture`,
    'tool-call': `${r}agent-terms#tool-call`,
    'tool-call-boundary': `${r}agent-terms#tool-call-boundary`,
    'execution-loop': `${r}agent-terms#execution-loop`,
    workspace: `${r}runtime-terms#workspace`,
  },
  [`${r}tools-and-capabilities`]: {
    'tool-targets': '',
    'tool-evaluation': '',
    'capability-targets': `${r}capability-targets`,
    'connector-capability-naming': `${r}capability-targets#connector-capability-naming`,
    'required-capabilities': `${r}required-capabilities`,
    'how-it-works': `${r}required-capabilities#how-it-works`,
    'precedence-interactions': `${r}required-capabilities#precedence-interactions`,
    example: `${r}required-capabilities#example`,
    'best-practices': `${r}capability-targets#best-practices`,
    'learn-more': '',
  },
  [`${r}kei-vs-opa-cedar-gateways-sandboxes`]: {
    'at-a-glance': '',
    'open-policy-agent-opa': `${r}kei-and-opa`,
    cedar: `${r}kei-and-cedar`,
    'mcp-gateways': `${r}kei-and-mcp-gateways`,
    sandboxes: `${r}kei-and-sandboxes`,
    'using-them-together': `${r}use-kei-with-other-tools`,
    'learn-more': '',
  },
  [`${r}how-policy-bundles-reach-a-runtime`]: {
    'what-a-bundle-is-and-who-uses-it': '',
    'how-it-is-delivered': '',
    'why-some-fields-are-missing': `${r}missing-policy-bundle-fields`,
    'example-the-harness-kind-registry-planned': `${r}planned-agent-kind-registry`,
    'related-pages': '',
  },
  [`${r}cli`]: {
    'sign-in-troubleshooting': `${r}cli-sign-in-errors`,
    'upgrade-the-cli': `${r}cli-scope-and-upgrades#upgrade-the-cli`,
  },
  [`${r}sovereignty-posture`]: {
    'three-sovereignties': '',
    'engineering-checks': '',
    'what-depends-on-haikei': `${r}what-depends-on-haikei`,
    'what-it-takes-to-leave': `${r}leave-kei`,
  },
  [`${r}deterministic-guardrails`]: {
    'where-kei-enforces-policy': `${r}what-kei-policies-cover#where-kei-enforces-policy`,
    'how-the-models-compare': '',
    'decision-model-comparison': '',
    'where-kei-fits': `${r}what-kei-policies-cover`,
    'not-yet-supported': `${r}what-kei-policies-cover#not-yet-supported`,
    references: '',
  },
};

const overviews = Object.keys(sections);
const children = new Set(Object.values(sections).flatMap((map) => Object.values(map)).filter(Boolean).map((target) => target.split('#')[0]));
let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-policies-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);

for (const [page, fragments] of Object.entries(sections)) {
  test(`every old section link on ${page} reaches its new page`, async () => {
    const html = await built(`${page.slice(1)}.html`);
    const all = ids(html);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${page}#${id} is still an anchor`);
      const moved = html.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
      assert.equal(moved, target, `${page}#${id}`);
      if (!target) continue;
      const [pathname, hash] = target.split('#');
      const targetHtml = await built(`${pathname.slice(1)}.html`);
      if (hash) assert.ok(ids(targetHtml).includes(hash), `${target} has that section`);
    }
  });
}

test('the old policy, audit and reference addresses stay: none of them redirects', async () => {
  const rules = (await built('_redirects')).split('\n').map((line) => line.split(/\s+/)[0].replace(/(?:\/|\.md)$/, ''));
  for (const page of overviews) assert.ok(!rules.includes(page), page);
});

test('every new page is in search, the sitemap and llms.txt, has a Markdown copy, and links back', async () => {
  const pages = new Set(manifest.map((entry) => entry.path));
  const [sitemap, llms] = [await built('sitemap.xml'), await built('llms.txt')];
  const linked = new Set();
  for (const overview of overviews) {
    for (const [, href] of (await built(`${overview.slice(1)}.md`)).matchAll(/\]\((\/kei\/(?:policies|audit|reference)\/[\w-]+)/g)) linked.add(href);
  }
  for (const child of children) {
    assert.ok(pages.has(child), `${child} is in index.json`);
    assert.ok(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), `${child} in sitemap.xml`);
    assert.ok(llms.includes(`https://docs.haikeilabs.com${child}.md`), `${child}.md in llms.txt`);
    // The first paragraph after the title gives one line of context and the way back.
    const opening = (await built(`${child.slice(1)}.md`)).replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/)[1];
    assert.ok(overviews.some((overview) => opening.includes(`](${overview})`)), `${child} opens with a link to its overview`);
    assert.ok(linked.has(child), `${child} is one click from an overview`);
  }
});

// The last split (test/last-split.test.mjs) checks the contracts reference and its pages.
const contractsPages = ['kei-connector-contracts', 'tool-call-templates', 'use-tool-call-templates', 'operation-contracts', 'operation-contract-versions',
  'agentware-connector-engine', 'agentware-build-and-sync', 'why-agentware-wraps-contracts', 'decision-only-runtime', 'connector-authorize-flow',
  'go-providers-package', 'providers-or-templates', 'write-a-connector-tool-definition', 'validate-a-connector-template', 'register-a-connector-tool',
  'connector-tool-definition-fields', 'connector-registration-example', 'build-a-provider-call', 'provider-call-invariants', 'connector-startup-flow',
  'connector-example-layout'].map((slug) => `/kei/reference/${slug}`);

test('every page split off in these folders is in the map above', () => {
  const known = new Set([...overviews, ...children, ...contractsPages, `${r}contracts-vs-agentware`, `${r}compare-identity-and-audit`, `${r}compare-agent-support-and-failure`, `${r}policy-bundle-delivery`, `${p}fix-a-denied-call-in-pi`, `${a}agent-sessions`, `${a}read-a-session-tree`, `${a}read-session-results`]);
  const pages = manifest.map((entry) => entry.path).filter((pathname) => [p, a, r].some((folder) => pathname.startsWith(folder)));
  assert.deepEqual(pages.filter((pathname) => !known.has(pathname)), []);
});
