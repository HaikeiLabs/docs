import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { buildDocs, GA4_MEASUREMENT_ID } from '../scripts/build.mjs';

const assetsDir = new URL('../assets/', import.meta.url).pathname;

const page = ({ title, product = 'kei', nav = '', body = 'Body.' }) =>
  `---\ntitle: "${title}"\ndescription: Test page.\ntype: read-and-use\nproduct: ${product}\n${nav}---\n\n${body}\n`;

const site = {
  'agentware/build/overview.md': page({ title: 'Build on Agentware', product: 'agentware', nav: 'nav_group: Get started\nnav_order: 1\n' }),
  'tutorials/index.md': page({ title: 'Tutorials', product: 'agentware', nav: 'nav_group: Get started\nnav_order: 2\n' }),
  'tutorials/hacker-news-research-agent.md': page({ title: 'Build a Hacker News research agent | Agentware', product: 'agentware', nav: 'nav_group: Get started\nnav_order: 3\nlanguage: typescript\n', body: '## Before you start\n\nNode.\n\n[checkpoint:run]\n\n[checkpoint:tool]'  }),
  'skills.md': page({ title: 'Install Haikei Skills', nav: 'nav_group: Get started\nnav_order: 4\n', body: '```bash\nnpx skills add HaikeiLabs/skills --skill haikei -a claude-code -y\n```\n\n```bash\nkei skills add\n```\n' }),
  'kei/get-started/sign-in.md': page({ title: 'Sign in to Kei', nav: 'nav_group: Get started\nnav_order: 1\n', body: 'Open the [Kei console](https://app.haikeilabs.com) and the [audit logs](https://app.haikeilabs.com/?source=docs-x-y&utm_source=docs&utm_medium=docs&utm_campaign=launch-2027-01).' }),
};

async function withSite(check) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-ga4-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  try {
    for (const [relativePath, source] of Object.entries(site)) {
      await mkdir(path.dirname(path.join(contentDir, relativePath)), { recursive: true });
      await writeFile(path.join(contentDir, relativePath), source);
    }
    await buildDocs({ contentDir, outputDir, assetsDir });
    const read = (file) => readFile(path.join(outputDir, file), 'utf8');
    await check(read);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const head = (html) => html.slice(html.indexOf('<head>'), html.indexOf('</head>'));

test('ga4: one measurement ID constant matches C4', () => {
  assert.equal(GA4_MEASUREMENT_ID, 'G-EV3X1G9P73');
});

test('ga4: every page head loads gtag.js with Consent Mode v2 defaults before config', () => withSite(async (read) => {
  for (const file of ['index.html', 'skills/index.html', 'kei/get-started/sign-in.html', 'tutorials/hacker-news-research-agent.html']) {
    const h = head(await read(file));
    assert.match(h, /https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-EV3X1G9P73/, file);
    const consent = h.indexOf("gtag('consent', 'default'");
    const config = h.indexOf("gtag('config', 'G-EV3X1G9P73'");
    assert.ok(consent > -1 && config > consent, `${file}: consent default must precede config`);
    assert.match(h, /analytics_storage: 'granted'/);
    assert.match(h, /ad_storage: 'denied'/);
    assert.match(h, /ad_user_data: 'denied'/);
    assert.match(h, /ad_personalization: 'denied'/);
    assert.match(h, /allow_google_signals: false/);
    assert.match(h, /if \(location\.hostname !== 'docs\.haikeilabs\.com'\) return/, `${file}: loads only on the production host`);
  }
}));

// Run the built head snippet against a simulated browser and report what it queued and
// loaded. `search` and `cookie` seed the visit; `env.run` can be called twice —
// sessionStorage and the cookie jar persist between runs, exactly like a tab, and
// `written`/`loaded` report only what THIS run added.
function snippetEnv(html, { search = '', cookie = '' } = {}) {
  const source = head(html).match(/<script>(\(function \(\) \{\n  if \(location\.hostname[\s\S]*?)<\/script>/)[1];
  const loaded = [];
  const written = [];
  const session = new Map();
  let jar = cookie;
  const document = {
    createElement: () => ({}),
    head: { appendChild: (s) => loaded.push(s.src) },
    get cookie() { return jar; },
    set cookie(value) { written.push(value); jar = jar ? `${jar}; ${value.split(';')[0]}` : value.split(';')[0]; },
  };
  const sessionStorage = {
    getItem: (key) => (session.has(key) ? session.get(key) : null),
    setItem: (key, value) => session.set(key, String(value)),
  };
  return {
    run(hostname = 'docs.haikeilabs.com', searchOverride = search, events = []) {
      const started = { loaded: loaded.length, written: written.length };
      const window = vm.createContext({ document, sessionStorage, location: { hostname, search: searchOverride }, Date, URLSearchParams });
      window.window = window; // in a browser, window is the global, so bare dataLayer resolves
      vm.runInContext(source, window);
      for (const event of events) window.gtag(...event);
      return {
        queued: Array.from(window.dataLayer ?? [], (args) => args[0]),
        calls: Array.from(window.dataLayer ?? [], (args) => Array.from(args, (value) => (value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value))),
        loaded: loaded.slice(started.loaded),
        written: written.slice(started.written),
        session: Object.fromEntries(session),
        jar,
      };
    },
  };
}

function runSnippet(html, hostname, { search = '', cookie = '' } = {}) {
  return snippetEnv(html, { search, cookie }).run(hostname);
}

test('ga4: allowlist loads only on docs.haikeilabs.com', () => withSite(async (read) => {
  const html = await read('index.html');
  for (const host of ['localhost', '127.0.0.1', 'feat-ga4.haikei-docs.pages.dev', 'haikei-docs.pages.dev', 'docs.haikeilabs.com.evil.example', '']) {
    assert.deepEqual(runSnippet(html, host), { queued: [], loaded: [], calls: [], written: [], session: {}, jar: '' }, host);
  }
  const prod = runSnippet(html, 'docs.haikeilabs.com');
  assert.deepEqual(prod.queued, ['consent', 'js', 'config']);
  assert.deepEqual(prod.loaded, ['https://www.googletagmanager.com/gtag/js?id=G-EV3X1G9P73']);
}));

test('ga4: share_landing follows config for an accepted ?ref, and kei_ref is a first-touch cookie', () => withSite(async (read) => {
  const html = await read('index.html');
  const hit = runSnippet(html, 'docs.haikeilabs.com', { search: '?ref=wb-quickstart-visibility' });
  assert.deepEqual(hit.queued, ['consent', 'js', 'config', 'event']);
  assert.deepEqual(hit.calls[3], ['event', 'share_landing', { share_code: 'wb-quickstart-visibility' }]);
  assert.deepEqual(hit.written, ['kei_ref=wb-quickstart-visibility; Domain=.haikeilabs.com; Path=/; Max-Age=2592000; SameSite=Lax; Secure'], 'cookie exactly as the marketing worker writes it');
  assert.deepEqual(hit.session, { kei_share_code: 'wb-quickstart-visibility' }, 'kept for later page loads in sessionStorage');
}));

test('ga4: a rejected ref is rejected whole — not stored, not sent, no cookie', () => withSite(async (read) => {
  const html = await read('index.html');
  // Never stripped into a good value: the old snippet turned WB-Quickstart.Visibility!!x
  // into wb-quickstartvisibilityx and an email into namecompanycom; now the whole ref
  // is refused — not in GA4, not in sessionStorage, not in the cookie.
  for (const ref of ['user@company.com', 'user%40company.com', 'name+tag@example.com', 'a b', 'WB-Quickstart.Visibility!!x', 'a'.repeat(65)]) {
    const rejected = runSnippet(html, 'docs.haikeilabs.com', { search: `?ref=${ref}` });
    assert.deepEqual(rejected.queued, ['consent', 'js', 'config'], ref);
    assert.deepEqual(rejected.written, [], ref);
    assert.deepEqual(rejected.session, {}, ref);
    assert.equal(rejected.jar, '', ref);
  }
}));

test('ga4: YT_Intro still becomes ytintro, stored for a later page load without ?ref', () => withSite(async (read) => {
  const html = await read('index.html');
  const env = snippetEnv(html);
  const first = env.run('docs.haikeilabs.com', '?ref=YT_Intro');
  assert.deepEqual(first.calls.at(-1), ['event', 'share_landing', { share_code: 'ytintro' }]);
  assert.deepEqual(first.written, ['kei_ref=ytintro; Domain=.haikeilabs.com; Path=/; Max-Age=2592000; SameSite=Lax; Secure']);
  assert.deepEqual(first.session, { kei_share_code: 'ytintro' });
  const second = env.run('docs.haikeilabs.com', '', [['event', 'product_action', { action: 'test' }], ['event', 'explicit', { share_code: 'override' }], ['event', 'empty']]);
  assert.deepEqual(second.calls.slice(3), [['event', 'product_action', { action: 'test', share_code: 'ytintro' }], ['event', 'explicit', { share_code: 'override' }], ['event', 'empty', { share_code: 'ytintro' }]]);
  assert.deepEqual(second.written, [], 'the cookie is never rewritten');
  assert.deepEqual(second.session, { kei_share_code: 'ytintro' });
}));

test('ga4: an old kei_ref cookie value alone is never sent to GA4', () => withSite(async (read) => {
  const html = await read('index.html');
  const old = runSnippet(html, 'docs.haikeilabs.com', { cookie: 'theme=dark; kei_ref=scompanycom' });
  assert.deepEqual(old.queued, ['consent', 'js', 'config'], 'the cookie value never reaches GA4');
  assert.deepEqual(old.written, []);
  const keep = runSnippet(html, 'docs.haikeilabs.com', { search: '?ref=wb-agent-guardrails', cookie: 'kei_ref=scompanycom' });
  assert.deepEqual(keep.calls.at(-1), ['event', 'share_landing', { share_code: 'wb-agent-guardrails' }]);
  assert.deepEqual(keep.written, [], 'first touch: an existing kei_ref is never overwritten');
  const offHost = runSnippet(html, 'haikei-docs.pages.dev', { search: '?ref=wb-quickstart-visibility' });
  assert.deepEqual(offHost.queued, [], 'the host allowlist still gates everything');
  assert.deepEqual(offHost.written, []);
  assert.deepEqual(offHost.session, {});
}));

test('ga4: build marks skills commands with data-assistant', () => withSite(async (read) => {
  const html = await read('skills/index.html');
  assert.match(html, /<div class="code-block" data-assistant="claude-code">/);
  assert.match(html, /<div class="code-block" data-assistant="auto">/);
}));

test('ga4: home path cards and tutorial pages carry event hooks', () => withSite(async (read) => {
  const home = await read('index.html');
  assert.match(home, /class="path-card" data-path="build"/);
  assert.match(home, /class="path-card" data-path="bring"/);
  assert.match(await read('tutorials/hacker-news-research-agent.html'), /<main id="main" class="content" data-tutorial="hacker-news-research-agent">/);
  assert.doesNotMatch(await read('tutorials/index.html'), /data-tutorial=/);
}));

test('ga4: app links carry C4 source and UTM', () => withSite(async (read) => {
  const html = await read('kei/get-started/sign-in.html');
  assert.match(html, /href="https:\/\/app\.haikeilabs\.com\/\?source=docs-sign-in-console&amp;utm_source=docs&amp;utm_medium=docs&amp;utm_campaign=evergreen"/);
  assert.match(html, /href="https:\/\/app\.haikeilabs\.com\/\?source=docs-x-y&amp;utm_source=docs&amp;utm_medium=docs&amp;utm_campaign=launch-2027-01"/, 'existing attribution is kept');
  assert.match(html, /class="header-link header-signin" href="https:\/\/app\.haikeilabs\.com\/\?source=docs-header-signin&amp;utm_source=docs&amp;utm_medium=docs&amp;utm_campaign=evergreen"/);
  assert.match(html, /class="header-link header-console" href="https:\/\/app\.haikeilabs\.com\/\?source=docs-header-console&amp;utm_source=docs/);
}));

// Load assets/site.js in a sandbox with a minimal DOM and read its exported classifiers.
async function siteAnalytics() {
  const source = await readFile(path.join(assetsDir, 'site.js'), 'utf8');
  const element = () => ({ addEventListener() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [], dataset: {}, textContent: '' });
  const document = {
    documentElement: { dataset: {}, classList: { add() {} } },
    body: { classList: { toggle() { return false; } } },
    querySelector: () => element(),
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const window = { document, location: { pathname: '/skills/', hostname: 'docs.haikeilabs.com' } };
  window.window = window;
  vm.runInNewContext(source, { window, document, location: window.location, navigator: {}, setTimeout, URL });
  // Plain copies: objects from the sandbox realm have foreign prototypes.
  const { classifyCopy, outboundDestination } = window.haikeiAnalytics;
  return {
    classifyCopy: (...args) => JSON.parse(JSON.stringify(classifyCopy(...args))),
    outboundDestination,
  };
}

test('site.js: copy classification', async () => {
  const { classifyCopy } = await siteAnalytics();
  assert.deepEqual(classifyCopy('npx skills add HaikeiLabs/skills -a codex -y', 'codex', '/skills/'), { name: 'skills_command_copy', params: { assistant: 'codex', page: '/skills/' } });
  assert.deepEqual(classifyCopy('kei skills add', 'auto', '/kei/x'), { name: 'skills_command_copy', params: { assistant: 'auto', page: '/kei/x' } });
  assert.deepEqual(classifyCopy('npx skills add HaikeiLabs/skills -a pi -y', '', '/p'), { name: 'skills_command_copy', params: { assistant: 'pi', page: '/p' } }, 'falls back to the -a flag');
  assert.deepEqual(classifyCopy('npm install @haikeilabs/agentware', '', '/p'), { name: 'sdk_install_copy', params: { language: 'ts' } });
  assert.deepEqual(classifyCopy('pip install haikeilabs-agentware', '', '/p'), { name: 'sdk_install_copy', params: { language: 'python' } });
  assert.deepEqual(classifyCopy('go get github.com/haikeilabs/agentware/go', '', '/p'), { name: 'sdk_install_copy', params: { language: 'go' } });
  assert.equal(classifyCopy('kei login', '', '/p'), null);
});

test('site.js: quickstart agent prompt and kei connect copies classify by slug (D-2)', async () => {
  const { classifyCopy } = await siteAnalytics();
  const prompt = 'Read https://docs.haikeilabs.com/quickstart/claude-code.md and follow it.\nThen follow https://docs.haikeilabs.com/quickstart/first-policies.md.\nStop when I need to approve the sign-in.';
  assert.deepEqual(classifyCopy(prompt, '', '/quickstart/claude-code'), { name: 'quickstart_copy', params: { kind: 'agent_prompt', target: 'claude-code' } });
  assert.deepEqual(classifyCopy(prompt.replace('claude-code', 'codex'), '', '/quickstart/codex'), { name: 'quickstart_copy', params: { kind: 'agent_prompt', target: 'codex' } });
  assert.deepEqual(classifyCopy('kei login', '', '/quickstart/claude-code'), { name: 'quickstart_copy', params: { kind: 'kei_connect', target: 'claude-code' } });
  assert.deepEqual(classifyCopy('kei connect claude-code --workspace Default', '', '/quickstart/claude-code'), { name: 'quickstart_copy', params: { kind: 'kei_connect', target: 'claude-code' } });
  assert.deepEqual(classifyCopy('kei connect opencode --workspace Default', '', '/quickstart/opencode'), { name: 'quickstart_copy', params: { kind: 'kei_connect', target: 'opencode' } });
  // Only QuickStart pages: the chooser keeps its null classification.
  assert.equal(classifyCopy(prompt, '', '/kei/get-started/bring-your-agent'), null);
  assert.equal(classifyCopy('kei login', '', '/kei/get-started/bring-your-agent'), null);
  // First command decides: a later kei login is not a kei_connect block.
  assert.equal(classifyCopy('export KEI_X=1\nkei login', '', '/quickstart/claude-code'), null);
  // An install block on a quickstart page keeps the existing classification.
  assert.deepEqual(classifyCopy('curl -fsSL https://example.com/install.sh | sh', '', '/quickstart/claude-code'), { name: 'quickstart_copy', params: { kind: 'install_script', target: 'example.com/install.sh' } });
});

test('site.js: quickstart copies identify installation targets', async () => {
  const { classifyCopy } = await siteAnalytics();
  for (const [command, kind, target] of [
    ['curl -fsSL https://example.com/install.sh?token=secret | sh', 'install_script', 'example.com/install.sh'],
    ['git clone https://github.com/HaikeiLabs/docs.git', 'git_clone', 'HaikeiLabs/docs'],
    ['git clone git@github.com:HaikeiLabs/docs.git', 'git_clone', 'HaikeiLabs/docs'],
    ['gh repo clone HaikeiLabs/docs', 'git_clone', 'HaikeiLabs/docs'],
    ['docker pull ghcr.io/haikeilabs/kei:latest@sha256:abc123', 'docker_pull', 'ghcr.io/haikeilabs/kei:latest'],
    ['podman pull ubuntu:latest', 'docker_pull', 'ubuntu:latest'],
  ]) assert.deepEqual(classifyCopy(command, '', '/'), { name: 'quickstart_copy', params: { kind, target } }, command);
  assert.equal(classifyCopy('curl https://example.com/other.sh', '', '/'), null);
});

test('outbound GitHub clicks include a repo only for repository URLs', async () => {
  const source = await readFile(path.join(assetsDir, 'site.js'), 'utf8');
  const listeners = [];
  const element = () => ({ addEventListener() {}, setAttribute() {}, querySelector: () => null, dataset: {} });
  const document = { documentElement: { dataset: {} }, body: { classList: { toggle() {} } }, querySelector: () => element(), querySelectorAll: () => [], addEventListener: (type, fn) => { if (type === 'click') listeners.push(fn); } };
  const events = [];
  const window = { gtag: (...args) => events.push(JSON.parse(JSON.stringify(args))) };
  vm.runInNewContext(source, { window, document, location: {}, navigator: {}, setTimeout, URL });
  for (const href of ['https://github.com/HaikeiLabs/docs/issues/1', 'https://github.com/HaikeiLabs']) {
    const link = { href, closest: () => null, hasAttribute: () => false };
    listeners.forEach(fn => fn({ target: { closest: selector => selector === 'a[href]' ? link : null } }));
  }
  assert.deepEqual(events, [['event', 'outbound_click', { destination: 'github', repo: 'HaikeiLabs/docs' }], ['event', 'outbound_click', { destination: 'github' }]]);
});

test('site.js: outbound destination classification', async () => {
  const { outboundDestination } = await siteAnalytics();
  assert.equal(outboundDestination('https://github.com/HaikeiLabs'), 'github');
  assert.equal(outboundDestination('https://discord.gg/g6QaTYWXDa'), 'discord');
  assert.equal(outboundDestination('https://haikeilabs.substack.com/p/x'), 'substack');
  assert.equal(outboundDestination('https://app.haikeilabs.com/'), null);
  assert.equal(outboundDestination('/kei/get-started/sign-in'), null);
});

test('tutorial checkpoints render at their markers and keep SEO titles intact', () => withSite(async (read) => {
  const html = await read('tutorials/hacker-news-research-agent.html');
  assert.match(html, /<h1>Build a Hacker News research agent<\/h1>/);
  assert.match(html, /<title>Build a Hacker News research agent \| Agentware · Haikei docs<\/title>/);
  assert.match(html, /<button type="button" data-checkpoint="tutorial_success" data-language="typescript">It ran<\/button><span aria-live="polite"><\/span>/);
  assert.match(html, /<button type="button" data-checkpoint="first_custom_tool" data-language="typescript">I added a tool<\/button><span aria-live="polite"><\/span>/);
}));

test('checkpoint clicks send only tutorial and language, then confirm inline', async () => {
  const source = await readFile(path.join(assetsDir, 'site.js'), 'utf8');
  const listeners = [];
  const element = () => ({ addEventListener() {}, setAttribute() {}, querySelector: () => null, dataset: {}, textContent: '' });
  const document = { documentElement: { dataset: {} }, body: { classList: { toggle() {} } }, querySelector: () => element(), querySelectorAll: () => [], addEventListener: (type, fn) => { if (type === 'click') listeners.push(fn); } };
  const events = [];
  const window = { gtag: (...args) => events.push(JSON.parse(JSON.stringify(args))) };
  vm.runInNewContext(source, { window, document, location: {}, navigator: {}, setTimeout, URL });
  for (const name of ['tutorial_success', 'first_custom_tool']) {
    const confirmation = { textContent: '' };
    const main = { getAttribute: () => 'example' };
    const button = { getAttribute: (key) => key === 'data-checkpoint' ? name : 'typescript', closest: () => main, nextElementSibling: confirmation };
    const target = { closest: (selector) => selector === 'button[data-checkpoint]' ? button : null };
    listeners.forEach((fn) => fn({ target }));
    assert.equal(confirmation.textContent, 'Nice.');
  }
  assert.deepEqual(events, [['event', 'tutorial_success', { tutorial: 'example', language: 'typescript' }], ['event', 'first_custom_tool', { tutorial: 'example', language: 'typescript' }]]);
});

test('quickstart click records its placement on the existing path choice event', async () => {
  const source = await readFile(path.join(assetsDir, 'site.js'), 'utf8');
  const listeners = [];
  const element = () => ({ addEventListener() {}, setAttribute() {}, querySelector: () => null, dataset: {} });
  const document = { documentElement: { dataset: {} }, body: { classList: { toggle() {} } }, querySelector: () => element(), querySelectorAll: () => [], addEventListener: (type, fn) => { if (type === 'click') listeners.push(fn); } };
  const events = [];
  const window = { gtag: (...args) => events.push(JSON.parse(JSON.stringify(args))) };
  vm.runInNewContext(source, { window, document, location: {}, navigator: {}, setTimeout, URL });
  const card = { getAttribute: () => 'build' };
  const link = { href: 'https://docs.haikeilabs.com/agentware/build/overview', closest: () => card, getAttribute: () => 'docs-home-quickstart' };
  const target = { closest: (selector) => selector === 'a[href]' ? link : null };
  listeners.forEach((fn) => fn({ target }));
  assert.deepEqual(events, [['event', 'path_choice', { path: 'build', placement: 'docs-home-quickstart' }]]);
});
