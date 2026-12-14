import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

// R32 batch 2: each long onboarding page became a short overview. This is every heading id the
// long page had, and the page (and section) that holds it now. '' means it is still there.
const h = '/kei/connect-your-harness/';
const g = '/kei/get-started/';
const policies = { '4-add-two-policies': '/quickstart/first-policies#add-two-policies', '5-run-one-allowed-and-one-denied-call': '/quickstart/first-policies#run-one-allowed-and-one-denied-call' };
const sections = {
  [`${h}harness-setup`]: {
    'before-you-start': '',
    'set-up-your-harness': '',
    'claude-code': '/quickstart/claude-code',
    codex: '/quickstart/codex',
    opencode: '/quickstart/opencode',
    cursor: `${h}connect-cursor-cli`,
    pi: `${h}connect-pi`,
    'if-you-see-not-ready': `${h}fix-a-not-ready-runtime`,
    'when-to-use-kei-harness-add': `${h}register-an-agent`,
    'keep-your-runtime-online': `${h}keep-your-runtime-online`,
    'run-your-own-harness-with-kei-permissions': `${h}how-command-policies-apply`,
    'how-it-works': `${h}how-command-policies-apply`,
    'use-kei-as-the-only-permission-source': `${h}sync-command-policies#use-kei-as-the-only-permission-source`,
    'known-limitations-as-of-2026-10-07': `${h}sync-command-policies#known-limitations`,
    'report-a-bug-from-your-harness': `${h}report-a-bug`,
    'send-a-report': `${h}report-a-bug`,
    'claude-code-1': `${h}report-a-bug`,
    'codex-1': `${h}report-a-bug`,
    'opencode-1': `${h}report-a-bug`,
    'what-happens': `${h}what-a-bug-report-sends`,
  },
  [`${h}directory-sync`]: {
    '1-register-a-read-only-entra-application': `${h}register-an-entra-app`,
    '2-add-a-federated-credential-to-the-sync-app': `${h}add-an-entra-federated-credential`,
    '3-configure-the-kei-directory-sync': `${h}configure-entra-sync`,
    '4-apply-changes-and-keep-membership-current': `${h}apply-entra-sync`,
    troubleshooting: '',
  },
  [`${g}troubleshooting`]: {
    'install-and-sign-in': `${g}fix-install-problems`,
    'install-sh-fails-with-permission-denied-writing-to-usr-local-bin': `${g}fix-install-problems#permission-denied`,
    'kei-runtime-bootstrap-fails-read-config-open-config-kei-yaml': `${g}fix-install-problems#cannot-open-kei-yaml`,
    'kei-setup-prompts-runtime-installation-token-and-you-do-not-know-where-to-find-it': `${g}fix-sign-in-problems#runtime-token`,
    'sign-in-on-a-phone-fails-with-invalid-oauth-state': `${g}fix-sign-in-problems#invalid-oauth-state`,
    'sign-in-still-fails': `${g}fix-sign-in-problems#sign-in-still-fails`,
    'opening-the-control-plane-url-in-a-browser-shows-404': `${g}fix-console-setup#control-plane-404`,
    'sync-and-hooks': `${g}fix-sync-and-hooks`,
    'harness-list-is-empty-after-sync': `${g}fix-sync-and-hooks#empty-list`,
    'hooks-are-not-active-after-running-kei-harness-sync': `${g}fix-sync-and-hooks#hooks-not-active`,
    'console-setup': `${g}fix-console-setup`,
    'a-setup-step-does-not-tick': `${g}fix-console-setup#step-does-not-tick`,
    'no-group-grant-reaches-this-agent-yet': `${g}fix-console-setup#no-group-grant`,
    'policies-page-shows-something-went-wrong-after-changing-the-subject-to-agent': `${g}fix-console-setup#something-went-wrong`,
    'runtime-and-sessions': `${g}fix-missing-sessions`,
    'sessions-do-not-appear-in-the-console': `${g}fix-missing-sessions#sessions-do-not-appear`,
    'read-the-runtime-logs': `${g}fix-missing-sessions#read-the-runtime-logs`,
    'runtime-heartbeat-and-audit-health': `${g}fix-runtime-status#not-connected`,
    'health-tiles-show-unavailable': `${g}fix-runtime-status#health-tiles-show-unavailable`,
    'agent-and-model-readiness': `${g}fix-runtime-status#agent-and-model-readiness`,
    'runtime-container': `${g}fix-a-runtime-container`,
    'tls-certificate-signed-by-unknown-authority': `${g}fix-a-runtime-container#certificate-error`,
    'install-the-ca-bundle': `${g}fix-a-runtime-container#install-the-ca-bundle`,
    verify: `${g}fix-a-runtime-container#check-the-fix`,
  },
  [`${g}bring-your-agent`]: {
    'before-you-start': '',
    connect: `${h}harness-setup#set-up-your-harness`,
    'what-setup-does-not-do': '/skills/',
    'check-it-worked': `${h}harness-setup#check-it-worked`,
    'prove-access': `${g}test-a-tool-or-connector`,
    'check-a-decision-without-making-the-call': `${g}test-a-tool-or-connector#check-a-decision-without-making-the-call`,
    'if-the-deny-doesnt-happen': `${g}fix-a-missing-deny`,
    'a-call-gets-the-wrong-decision': `${g}fix-a-missing-deny#a-call-gets-the-wrong-decision`,
    'runtime-credential': '',
    'next-steps': '',
  },
  [`${g}install-the-cli`]: { 'check-it-worked': '', 'what-is-what': '', 'installer-options': `${g}installer-options`, next: '' },
  '/kei/overview': {
    'what-is-what': '',
    'why-teams-use-it': '/kei/overview-why-teams-use-kei',
    'the-main-pieces': '/kei/overview-main-pieces',
    'harnesses-it-works-with': '/kei/overview-coding-agents',
    'limit-what-your-agent-can-run': '',
    'next-steps': '',
  },
  '/get-started': {
    'rules-for-the-agent': '',
    '1-install-and-sign-in': '',
    '2-connect-the-agent': '',
    '3-add-one-allow-and-one-deny': `${g}add-policies-with-your-agent#3-add-one-allow-and-one-deny`,
    '4-sync-the-policies': `${g}add-policies-with-your-agent#4-sync-the-policies`,
    '5-show-one-allow-and-one-deny': `${g}add-policies-with-your-agent#5-show-one-allow-and-one-deny`,
  },
  '/skills/': {
    'claude-code': '', codex: '', cursor: '',
    opencode: `${g}skills-for-opencode-and-pi#opencode`, pi: `${g}skills-for-opencode-and-pi#pi`,
    'add-the-kei-setup-skill-for-your-assistant': '/kei/get-started/choose-skills',
    'check-it-worked': '',
    'try-a-starter-prompt': '/kei/get-started/choose-skills#try-a-starter-prompt',
  },
  '/quickstart/claude-code': { '1-install-the-kei-cli': '', '2-sign-in': '', '3-connect-claude-code': '', ...policies },
  '/quickstart/codex': { '1-install-the-kei-cli': '', '2-sign-in': '', '3-connect-codex': '', ...policies },
  '/quickstart/opencode': { '1-install-the-kei-cli': '', '2-sign-in': '', '3-connect-opencode': '', ...policies },
  '/quickstart/pi': {
    '1-install-the-kei-cli': '', '2-create-the-sandbox': '',
    '3-add-two-policies': '/quickstart/pi-first-policies#3-add-two-policies',
    '4-run-one-allowed-and-one-denied-call': '/quickstart/pi-first-policies#4-run-one-allowed-and-one-denied-call',
  },
};

let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-onboarding-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const page = (pathname) => built(pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : `${pathname.slice(1)}.html`);
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const pathOf = (target) => target.split('#')[0];

for (const [pathname, fragments] of Object.entries(sections)) {
  test(`every old section link on ${pathname} reaches its new page`, async () => {
    const html = await page(pathname);
    const all = ids(html);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${pathname}#${id} is still an anchor`);
      assert.equal(html.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '', target, `${pathname}#${id}`);
      const [to, hash] = target.split('#');
      if (!to) continue;
      const targetIds = ids(await page(to));
      if (hash) assert.ok(targetIds.includes(hash), `${target} has that section`);
    }
  });
}

test('the old onboarding addresses stay: none of them redirects', async () => {
  const rules = (await built('_redirects')).split('\n').map((line) => line.split(/\s+/)[0]);
  for (const pathname of Object.keys(sections)) assert.ok(!rules.includes(pathname), pathname);
});

test('every new page is in search, the sitemap and llms.txt, has a Markdown copy, and links back', async () => {
  const overviews = Object.keys(sections);
  const children = new Set(Object.values(sections).flatMap((map) => Object.values(map)).filter(Boolean).map(pathOf).filter((pathname) => !overviews.includes(pathname)));
  assert.ok(children.size > 20);
  const [sitemap, llms] = [await built('sitemap.xml'), await built('llms.txt')];
  for (const child of children) {
    assert.ok(manifest.some((entry) => entry.path === child), `${child} in index.json`);
    assert.ok(sitemap.includes(`<loc>https://docs.haikeilabs.com${child}</loc>`), `${child} in sitemap.xml`);
    assert.ok(llms.includes(`https://docs.haikeilabs.com${child}.md`), `${child}.md in llms.txt`);
    const opening = (await built(`${child.slice(1)}.md`)).replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/).find((part) => !/^(#|<!--)/.test(part));
    assert.ok(overviews.some((overview) => opening.includes(`](${overview})`)), `${child} opens with a link to its overview`);
  }
});

test('a coding agent that reads the Markdown copies is told which file comes next', async () => {
  for (const slug of ['claude-code', 'codex', 'opencode']) {
    assert.ok((await built(`quickstart/${slug}.md`)).includes('https://docs.haikeilabs.com/quickstart/first-policies.md'), slug);
  }
  assert.ok((await built('get-started.md')).includes('https://docs.haikeilabs.com/kei/get-started/add-policies-with-your-agent.md'));
});
