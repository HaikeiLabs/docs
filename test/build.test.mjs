import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildDocs } from '../scripts/build.mjs';

const assetsDir = new URL('../assets/', import.meta.url).pathname;

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(file));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(file);
  }
  return files;
}

async function resolvesInternalUrl(url, currentFile, outputDir) {
  const relativeFile = path.relative(outputDir, currentFile).split(path.sep).join('/');
  const pageUrl = new URL(`/${relativeFile}`, 'https://docs.haikeilabs.com');
  const targetUrl = new URL(url, pageUrl);
  if (targetUrl.origin !== pageUrl.origin) return true;
  const pathname = decodeURIComponent(targetUrl.pathname);
  // A path that _redirects sends somewhere else also resolves.
  const redirects = await readFile(path.join(outputDir, '_redirects'), 'utf8').catch(() => '');
  if (redirects.split('\n').some((line) => line.split(/\s+/)[0] === pathname)) return true;
  const target = path.resolve(outputDir, `.${pathname}`);
  if (target !== outputDir && !target.startsWith(`${outputDir}${path.sep}`)) return false;
  const candidates = [target, `${target}.html`, path.join(target, 'index.html')];
  for (const candidate of candidates) {
    try {
      if ((await stat(candidate)).isFile()) return true;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return false;
}

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-test-'));
  const contentDir = path.join(root, 'content');
  const outputDir = path.join(root, 'dist');
  await mkdir(path.join(contentDir, 'kei', 'setup'), { recursive: true });
  await mkdir(path.join(contentDir, 'agentware', 'build'), { recursive: true });
  await writeFile(path.join(contentDir, 'agentware/build/overview.md'), '---\ntitle: Agentware\ndescription: Test page.\ntype: reference\nproduct: agentware\n---\n\nOverview.\n');
  return { root, contentDir, outputDir };
}

test('build fails when a make-and-maintain page has no validation metadata', async () => {
  const paths = await fixture();
  try {
    await writeFile(path.join(paths.contentDir, 'kei/setup/example.md'), '---\ntitle: Example\ndescription: Test page.\ntype: make-and-maintain\nproduct: kei\n---\n\nDo the task.\n');
    await assert.rejects(buildDocs({ ...paths, assetsDir }), /require validated: YYYY-MM-DD/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build rejects a missing Agentware overview and broken internal links', async () => {
  const paths = await fixture();
  try {
    await rm(path.join(paths.contentDir, 'agentware/build/overview.md'));
    await writeFile(path.join(paths.contentDir, 'kei/setup/example.md'), '---\ntitle: Example\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n[Missing](/kei/setup/missing)\n');
    await assert.rejects(buildDocs({ ...paths, assetsDir }), (error) => {
      assert.match(error.message, /require content\/agentware\/build\/overview\.md/);
      assert.match(error.message, /\/kei\/setup\/missing/);
      return true;
    });
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('static pages expose escaped descriptions, canonical URLs, sitemap and robots', async () => {
  const paths = await fixture();
  try {
    await writeFile(path.join(paths.contentDir, 'kei/setup/example.md'), '---\ntitle: Example\ndescription: "Build & test <tools> safely"\ntype: reference\nproduct: kei\n---\n\nBody.\n');
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'kei/setup/example.html'), 'utf8');
    assert.match(html, /<meta name="description" content="Build &amp; test &lt;tools&gt; safely">/);
    assert.match(html, /<link rel="canonical" href="https:\/\/docs\.haikeilabs\.com\/kei\/setup\/example">/);
    const alias = await readFile(path.join(paths.outputDir, 'agentware/index.html'), 'utf8');
    assert.match(alias, /rel="canonical" href="https:\/\/docs\.haikeilabs\.com\/agentware\/build\/overview"/);
    const sitemap = await readFile(path.join(paths.outputDir, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /<loc>https:\/\/docs\.haikeilabs\.com\/kei\/setup\/example<\/loc>/);
    assert.doesNotMatch(sitemap, /\.md<\/loc>|\.html<\/loc>|\/agentware<\/loc>/);
    assert.match(await readFile(path.join(paths.outputDir, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/docs\.haikeilabs\.com\/sitemap\.xml/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build accepts validated pages and writes static HTML with a raw Markdown twin', async () => {
  const paths = await fixture();
  try {
    const source = '---\ntitle: Example\ndescription: Test page.\ntype: make-and-maintain\nproduct: kei\nvalidated: 2026-10-17\nvalidated_with: kei v0.1.32\n---\n\nRun `kei --version`.\n';
    await writeFile(path.join(paths.contentDir, 'kei/setup/example.md'), source);
    const pages = await buildDocs({ ...paths, assetsDir });
    assert.equal(pages.length, 2);
    const html = await readFile(path.join(paths.outputDir, 'kei/setup/example.html'), 'utf8');
    const twin = await readFile(path.join(paths.outputDir, 'kei/setup/example.md'), 'utf8');
    assert.match(html, /Last validated 2026-10-17 with kei v0\.1\.32/);
    assert.match(html, /Run <code>kei --version<\/code>/);
    assert.equal(twin, source);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('sidebar groups pages as Get started, Make and maintain, and Reference', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'kei', 'get-started'), { recursive: true });
    await mkdir(path.join(paths.contentDir, 'kei', 'make-and-maintain'), { recursive: true });
    await mkdir(path.join(paths.contentDir, 'kei', 'reference'), { recursive: true });
    await writeFile(path.join(paths.contentDir, 'kei/get-started/sign-in.md'), '---\ntitle: Sign in\ndescription: Test page.\ntype: read-and-use\nproduct: kei\nnav_group: Get started\nnav_order: 1\n---\n\nSign in.\n');
    await writeFile(path.join(paths.contentDir, 'kei/get-started/connect.md'), '---\ntitle: Connect\ndescription: Test page.\ntype: read-and-use\nproduct: kei\nnav_group: Get started\nnav_order: 2\n---\n\nConnect.\n');
    await writeFile(path.join(paths.contentDir, 'kei/make-and-maintain/runtime.md'), '---\ntitle: Deploy a runtime\ndescription: Test page.\ntype: read-and-use\nproduct: kei\nnav_group: Make and maintain\nnav_order: 1\n---\n\nDeploy it.\n');
    await writeFile(path.join(paths.contentDir, 'kei/reference/cli.md'), '---\ntitle: "Reference: kei CLI"\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\nUse it.\n');
    const pages = await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'index.html'), 'utf8');
    assert.equal(pages.length, 5);
    assert.match(html, /<summary class="nav-section">Start here<\/summary>/);
    assert.match(html, /<summary class="nav-section">Make and maintain<\/summary>/);
    assert.match(html, /<summary class="nav-section">Reference<\/summary>/);
    // The fixture's Agentware overview has no nav_group, so Agentware shows a Reference group first.
    assert.equal((html.match(/class="nav-section"/g) ?? []).length, 4);
    assert.ok(html.indexOf('<p class="nav-product">Agentware</p>') < html.indexOf('<p class="nav-product">Kei</p>'));
    const groups = [
      ['Start here', 'href="/kei/get-started/connect"'],
      ['Make and maintain', 'href="/kei/make-and-maintain/runtime"'],
      ['Reference', 'href="/kei/reference/cli"'],
    ];
    for (const [label, link] of groups) {
      const start = html.indexOf(`<summary class="nav-section">${label}</summary>`, html.indexOf('<p class="nav-product">Kei</p>'));
      const next = html.indexOf('<summary class="nav-section">', start + 1);
      const section = html.slice(start, next === -1 ? html.indexOf('</nav>', start) : next);
      assert.ok(section.includes(link), `${label} should contain ${link}`);
    }
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('navigation uses explicit groups and order, defaulting unconfigured pages to Reference by path', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'agentware', 'build'), { recursive: true });
    const page = (title, nav = '') => `---\ntitle: ${title}\ndescription: Test page.\ntype: reference\nproduct: agentware\n${nav}---\n\nBody.\n`;
    await writeFile(path.join(paths.contentDir, 'agentware/build/z-first.md'), page('First', 'nav_group: Make and maintain\nnav_order: 1\n'));
    await writeFile(path.join(paths.contentDir, 'agentware/build/a-second.md'), page('Second', 'nav_group: Make and maintain\nnav_order: 2\n'));
    await writeFile(path.join(paths.contentDir, 'agentware/build/b-default.md'), page('Default'));
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'index.html'), 'utf8');
    const first = html.indexOf('href="/agentware/build/z-first"');
    const second = html.indexOf('href="/agentware/build/a-second"');
    const defaultPage = html.indexOf('href="/agentware/build/b-default"');
    assert.ok(first >= 0 && second > first, 'nav_order controls order even when paths sort differently');
    const reference = html.indexOf('<summary class="nav-section">Reference</summary>');
    assert.ok(defaultPage > reference, 'pages without nav_group default to Reference');
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build writes clean HTML and Markdown paths with extensionless sidebar links', async () => {
  const outputDir = path.resolve('.scratch/clean-urls/dist');
  try {
    await buildDocs({ outputDir, assetsDir });
    const htmlPath = path.join(outputDir, 'kei/get-started/sign-in.html');
    const markdownPath = path.join(outputDir, 'kei/get-started/sign-in.md');
    const html = await readFile(htmlPath, 'utf8');
    const sidebar = await readFile(path.join(outputDir, 'index.html'), 'utf8');
    assert.ok(html);
    assert.ok(markdownPath);
    assert.equal(await readFile(markdownPath, 'utf8'), await readFile(path.resolve('content/kei/get-started/sign-in.md'), 'utf8'));
    await assert.rejects(stat(path.join(outputDir, 'content')), { code: 'ENOENT' });
    await readFile(path.join(outputDir, '404.html'), 'utf8');
    assert.doesNotMatch(sidebar, /href="\/kei\/get-started\/sign-in"/);
    for (const file of await htmlFiles(outputDir)) {
      const html = await readFile(file, 'utf8');
      assert.doesNotMatch(html, /href="\/content\//, `${file} contains a /content/ href`);
      assert.doesNotMatch(html, /href="(?!https?:)[^"]*\.html(?:[?#][^"]*)?"/, `${file} contains an internal .html href`);
      const urls = [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((match) => match[1]);
      for (const url of urls) {
        // TODO(learn-dallin): remove this exception when docs-guides lands the linked page.
        if (url === '/guides/how-kei-fits-your-harness/' && !await resolvesInternalUrl(url, file, outputDir)) continue;
        assert.ok(await resolvesInternalUrl(url, file, outputDir), `${file} has a broken internal URL: ${url}`);
      }
    }
  } finally {
    await rm(path.resolve('.scratch'), { recursive: true, force: true });
  }
});

test('built pages ship theme-init before stylesheets, header links, TOC and pager while keeping the URL contract', async () => {
  const paths = await fixture();
  try {
    const page = (title, extra = '') => `---\ntitle: ${title}\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n## One\n\n## Two\n\n## Three\n\n\`\`\`sh\nkei help\n\`\`\`\n${extra}`;
    await writeFile(path.join(paths.contentDir, 'kei/setup/a.md'), page('Alpha'));
    await writeFile(path.join(paths.contentDir, 'kei/setup/b.md'), page('Beta'));
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'kei/setup/a.html'), 'utf8');
    assert.ok(html.indexOf("haikei-theme") < html.indexOf('rel="stylesheet"'));
    assert.match(html, /href="https:\/\/github\.com\/HaikeiLabs\/docs\/edit\/main\/content\/kei\/setup\/a\.md">Edit on GitHub/);
    assert.match(html, /href="\/kei\/setup\/a\.md" data-page-action="view_markdown">View as Markdown/);
    const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
    assert.match(header, /href="https:\/\/haikeilabs\.com"/);
    assert.match(header, /class="header-link header-signin" href="https:\/\/app\.haikeilabs\.com\/\?source=docs-header-signin&amp;utm_source=docs&amp;utm_medium=docs&amp;utm_campaign=evergreen">Sign in</);
    // M1: the docs stay readable as a guest — the sign-in button is an invitation, not a gate.
    assert.doesNotMatch(html, /Sign in to continue|Sign in to view/);
    assert.match(header, /href="\/">Docs</);
    assert.match(header, /<nav class="global-nav" aria-label="Site">/);
    assert.match(header, /href="https:\/\/github\.com\/HaikeiLabs" target="_blank" rel="noopener noreferrer" aria-label="Haikei Labs on GitHub"></);
    assert.match(html, /class="toc"/);
    assert.match(html, /class="pager-next" href="\/kei\/setup\/b"/);
    assert.equal((await stat(path.join(paths.outputDir, 'assets/site.js'))).isFile(), true);
    assert.equal((await stat(path.join(paths.outputDir, 'kei/setup/a.md'))).isFile(), true);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('Mermaid pages render diagram containers and load the pinned renderer while raw Markdown stays unchanged', async () => {
  const paths = await fixture();
  try {
    const source = '---\ntitle: Mermaid example\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n```mermaid\ngraph TD\n  A[Policy] --> B[Allow]\n```\n';
    const plain = '---\ntitle: Plain example\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n```sh\necho hello\n```\n';
    await writeFile(path.join(paths.contentDir, 'kei/setup/diagram.md'), source);
    await writeFile(path.join(paths.contentDir, 'kei/setup/plain.md'), plain);
    await buildDocs({ ...paths, assetsDir });
    const diagram = await readFile(path.join(paths.outputDir, 'kei/setup/diagram.html'), 'utf8');
    const ordinary = await readFile(path.join(paths.outputDir, 'kei/setup/plain.html'), 'utf8');
    assert.match(diagram, /<pre class="mermaid">[\s\S]*A\[Policy\] --&gt; B\[Allow\]/);
    assert.match(diagram, /https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/mermaid\/10\.9\.1\/mermaid\.min\.js/);
    const siteJs = await readFile(path.join(paths.outputDir, 'assets/site.js'), 'utf8');
    assert.match(siteJs, /mermaid\.initialize\(/);
    assert.match(siteJs, /primaryColor: '#d1fae5'/);
    assert.match(siteJs, /primaryColor: '#064e3b'/);
    assert.doesNotMatch(ordinary, /mermaid(?:\.min\.js|\.initialize)/);
    assert.equal(await readFile(path.join(paths.outputDir, 'kei/setup/diagram.md'), 'utf8'), source);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build publishes index.json with nav_title for renderer consumers, each page with a Markdown twin', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'kei', 'get-started'), { recursive: true });
    const page = (title, navTitle = '') => `---\ntitle: ${title}\n${navTitle ? `nav_title: ${navTitle}\n` : ''}description: Test page.\ntype: reference\nproduct: kei\n---\n\nBody.\n`;
    await writeFile(path.join(paths.contentDir, 'kei/setup/runtime.md'), page('The Kei runtime and CLI', 'Runtime'));
    await writeFile(path.join(paths.contentDir, 'kei/get-started/sign-in.md'), page('Sign in to Kei'));
    await buildDocs({ ...paths, assetsDir });
    const index = JSON.parse(await readFile(path.join(paths.outputDir, 'index.json'), 'utf8'));
    assert.deepEqual(index, [
      { slug: 'agentware/build/overview', title: 'Agentware', path: '/agentware/build/overview', product: 'agentware', nav_title: 'Agentware quickstart' },
      { slug: 'kei/setup/runtime', title: 'The Kei runtime and CLI', path: '/kei/setup/runtime', product: 'kei', nav_title: 'Runtime' },
    ]);
    for (const entry of index) {
      assert.deepEqual(Object.keys(entry), ['slug', 'title', 'path', 'product', 'nav_title']);
      assert.equal((await stat(path.join(paths.outputDir, `${entry.path}.md`))).isFile(), true);
    }
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('Get started sidebar, prev/next chain and manifest follow the order field, then title', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'kei', 'get-started'), { recursive: true });
    const page = (title, order) => `---\ntitle: ${title}\ndescription: Test page.\ntype: read-and-use\nproduct: kei\nnav_group: Get started\n${order ? `order: ${order}\n` : ''}---\n\nBody.\n`;
    // Alphabetical by title would be Alpha, Bravo, Charlie, Delta, Echo.
    await writeFile(path.join(paths.contentDir, 'kei/get-started/echo.md'), page('Echo', 1));
    await writeFile(path.join(paths.contentDir, 'kei/get-started/delta.md'), page('Delta', 2));
    await writeFile(path.join(paths.contentDir, 'kei/get-started/charlie.md'), page('Charlie', 3));
    await writeFile(path.join(paths.contentDir, 'kei/get-started/bravo.md'), page('Bravo'));
    await writeFile(path.join(paths.contentDir, 'kei/get-started/alpha.md'), page('Alpha'));
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'kei/get-started/delta.html'), 'utf8');
    const sidebar = [...html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/)[0].matchAll(/<li><a href="([^"]+)"/g)].map((m) => m[1]);
    const expected = ['echo', 'delta', 'charlie', 'alpha', 'bravo'].map((slug) => `/kei/get-started/${slug}`);
    assert.deepEqual(sidebar.filter((href) => href.startsWith('/kei/')), expected);
    assert.match(html, /class="pager-prev" href="\/kei\/get-started\/echo"/);
    assert.match(html, /class="pager-next" href="\/kei\/get-started\/charlie"/);
    const index = JSON.parse(await readFile(path.join(paths.outputDir, 'index.json'), 'utf8'));
    assert.deepEqual(index.map((entry) => entry.path).filter((href) => href.startsWith('/kei/')), expected);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build rejects an order that is not a positive integer', async () => {
  const paths = await fixture();
  try {
    await writeFile(path.join(paths.contentDir, 'kei/setup/a.md'), '---\ntitle: A\ndescription: Test page.\ntype: reference\nproduct: kei\norder: first\n---\n\nBody.\n');
    await assert.rejects(buildDocs({ ...paths, assetsDir }), /order must be a positive integer/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('_redirects 301s moved Agentware and tutorial pages to their new homes', async () => {
  const paths = await fixture();
  try {
    await buildDocs({ ...paths, assetsDir });
    const redirects = await readFile(path.join(paths.outputDir, '_redirects'), 'utf8');
    for (const line of [
      '/agentware/languages/ /agentware/reference/languages 301',
      '/agentware/languages /agentware/reference/languages 301',
      '/agentware/languages/go /agentware/build/go 301',
      '/tutorials/build-a-protected-agent /tutorials/add-permissions-and-audit 301',
      '/tutorials/hacker-news-research-agent /tutorials/build-an-agent-you-can-trust/ 301',
      '/tutorials/add-permissions-and-audit /tutorials/build-an-agent-you-can-trust/ 301',
    ]) assert.ok(redirects.includes(`${line}\n`), `missing redirect: ${line}`);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('header and footer link the Discord community, opening safely in a new tab', async () => {
  const paths = await fixture();
  try {
    await writeFile(path.join(paths.contentDir, 'kei/setup/a.md'), '---\ntitle: Alpha\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\nBody.\n');
    await buildDocs({ ...paths, assetsDir });
    for (const file of ['kei/setup/a.html', 'index.html']) {
      const html = await readFile(path.join(paths.outputDir, file), 'utf8');
      const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
      assert.match(header, /<a [^>]*href="https:\/\/discord\.gg\/g6QaTYWXDa"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*aria-label="Haikei on Discord"/);
      const footer = html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
      assert.match(footer, /href="https:\/\/discord\.com\/invite\/g6QaTYWXDa" target="_blank" rel="noopener noreferrer"/);
    }
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('real content: h1s drop the " | Agentware" suffix and the Hacker News tutorial says no Kei account is needed', async () => {
  const contentDir = new URL('../content/', import.meta.url).pathname;
  const outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-real-'));
  try {
    await buildDocs({ contentDir, outputDir, assetsDir });
    for (const file of await htmlFiles(outputDir)) {
      const h1 = (await readFile(file, 'utf8')).match(/<h1>([^<]*)<\/h1>/);
      if (h1) assert.doesNotMatch(h1[1], / \| Agentware$/, `${path.relative(outputDir, file)} h1 keeps the suffix`);
    }
    const source = await readFile(path.join(contentDir, 'tutorials/hacker-news-research-agent.md'), 'utf8');
    const description = source.match(/^description: "(.*)"$/m)[1];
    assert.match(description, /No Kei account required/);
    assert.ok(description.length <= 160);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('onboarding prototype redirects use permanent canonical locations for both slash variants', async () => {
  const paths = await fixture();
  try {
    await buildDocs({ ...paths, assetsDir });
    const rules = (await readFile(path.join(paths.outputDir, '_redirects'), 'utf8')).trim().split('\n').map((line) => line.split(/\s+/));
    for (const [from, destination] of [
      ['/agentware/languages', '/agentware/reference/languages'],
      ['/agentware/languages/', '/agentware/reference/languages'],
      ['/tutorials/build-a-protected-agent', '/tutorials/add-permissions-and-audit'],
      ['/tutorials/build-a-protected-agent/', '/tutorials/add-permissions-and-audit'],
    ]) {
      const rule = rules.find(([source]) => source === from);
      assert.deepEqual(rule, [from, destination, '301']);
    }
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build emits brand 0.8.0 CSS with amber risk tokens', async () => {
  const paths = await fixture();
  try {
    await buildDocs({ ...paths, assetsDir });
    const css = await readFile(path.join(paths.outputDir, 'assets/brand.css'), 'utf8');
    assert.match(css, /--color-risk-ink:\s*#b45309/i);
    assert.match(css, /\.button-primary/);
    const html = await readFile(path.join(paths.outputDir, 'index.html'), 'utf8');
    assert.match(html, /href="\/assets\/v\/[0-9a-f]{10}\/brand\.css"/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('404 uses the shared shell and offers both starting paths', async () => {
  const paths = await fixture();
  try {
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, '404.html'), 'utf8');
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<title>Page not found · Haikei docs<\/title>/);
    assert.match(html, /href="\/assets\/images\/favicon\.svg"/);
    assert.match(html, /class="theme-toggle"/);
    assert.match(html, /class="nav-toggle"/);
    assert.match(html, /Go to docs home/);
    assert.match(html, /Build your own agent/);
    assert.match(html, /Bring the agent you use/);
  } finally { await rm(paths.root, { recursive: true, force: true }); }
});

test('research pages build under /research/ with a Learn menu entry and their own sidebar tree (R25)', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'research'), { recursive: true });
    await writeFile(path.join(paths.contentDir, 'research/index.md'), '---\ntitle: Research\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\nPapers.\n');
    await writeFile(path.join(paths.contentDir, 'research/paper.md'), '---\ntitle: A paper\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\nBody.\n');
    await buildDocs({ ...paths, assetsDir });
    const html = await readFile(path.join(paths.outputDir, 'research/paper.html'), 'utf8');
    const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
    assert.match(header, /<a href="\/research\/" data-placement="docs-header-learn"><span>Research<\/span><\/a>/);
    assert.match(html, /<div class="nav-product-tree" data-nav-tree="research"><p class="nav-product">Research<\/p>[\s\S]*?<a href="\/research\/paper" aria-current="page">A paper<\/a>/);
    assert.equal((await stat(path.join(paths.outputDir, 'research/index.html'))).isFile(), true);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('build rejects research pages nested below content/research/<slug>.md', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'research/deep'), { recursive: true });
    await writeFile(path.join(paths.contentDir, 'research/deep/paper.md'), '---\ntitle: A paper\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\nBody.\n');
    await assert.rejects(buildDocs({ ...paths, assetsDir }), /research pages must use content\/research\/<slug>\.md/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('the policy decision and enforcement white paper keeps its old Kei reference URLs as 301s to Research', async () => {
  const paths = await fixture();
  try {
    await buildDocs({ ...paths, assetsDir });
    const rules = (await readFile(path.join(paths.outputDir, '_redirects'), 'utf8')).trim().split('\n').map((line) => line.split(/\s+/));
    for (const [from, destination] of [
      ['/kei/reference/whitepaper-policy-decision-and-enforcement', '/research/policy-decision-and-enforcement'],
      ['/kei/reference/whitepaper-policy-decision-and-enforcement.md', '/research/policy-decision-and-enforcement.md'],
      // The Principal Model v1.1 banner links repository paths as written; they resolve from its page.
      ['/research/docs/whitepapers/policy-decision-and-enforcement.md', '/research/policy-decision-and-enforcement'],
      ['/research/docs/whitepapers/policy-decision-and-enforcement.pdf', 'https://haikeilabs.com/whitepapers/policy-decision-and-enforcement.pdf'],
    ]) assert.deepEqual(rules.find(([source]) => source === from), [from, destination, '301']);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('link check ignores links after a verbatim:begin marker but still checks links before it', async () => {
  const paths = await fixture();
  try {
    await mkdir(path.join(paths.contentDir, 'research'), { recursive: true });
    const page = (before) => `---\ntitle: Old\ndescription: Test page.\ntype: reference\nproduct: kei\n---\n\n${before}\n\n<!-- verbatim:begin -->\n\nSee [the old path](docs/whitepapers/x.md).\n`;
    await writeFile(path.join(paths.contentDir, 'research/old.md'), page('Intro.'));
    await buildDocs({ ...paths, assetsDir });
    await writeFile(path.join(paths.contentDir, 'research/old.md'), page('See [missing](/research/missing).'));
    await assert.rejects(buildDocs({ ...paths, assetsDir }), /research\/old\.md: \/research\/missing/);
  } finally {
    await rm(paths.root, { recursive: true, force: true });
  }
});

test('real content: each Principal Model version page and the Research index link its PDF', async () => {
  const research = new URL('../content/research/', import.meta.url).pathname;
  const index = await readFile(path.join(research, 'index.md'), 'utf8');
  const versions = (await readdir(research)).filter((name) => /^principal-model-v\d+-\d+-.+\.md$/.test(name));
  assert.equal(versions.length, 2);
  for (const name of versions) {
    const pdf = `https://haikeilabs.com/whitepapers/${name.replace(/\.md$/, '.pdf')}`;
    const source = await readFile(path.join(research, name), 'utf8');
    const intro = source.split('<!-- verbatim:begin -->')[0];
    assert.ok(intro.includes(`](${pdf})`), `${name} links ${pdf} above the verbatim text`);
    assert.ok(index.includes(`](${pdf})`), `research/index.md links ${pdf}`);
  }
});
