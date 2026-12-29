// Header menus (R2), home cleanup (R8), footer (R9), Research placement (R25) and the
// "Build it with us" band (R10), checked on the real content build.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';

const pages = ['index.html', '404.html', 'kei/reference/cli.html', 'research/index.html', 'agentware/course/index.html', 'agentware/course/tool-call/index.html', 'skills/index.html'];
let outputDir;
const read = (file) => readFile(path.join(outputDir, file), 'utf8');
const part = (html, pattern, name) => { const match = html.match(pattern); assert.ok(match, name); return match[0]; };
const header = (html) => part(html, /<header class="site-header">[\s\S]*?<\/header>/, 'header');
const footer = (html) => part(html, /<footer class="site-footer"[\s\S]*?<\/footer>/, 'site footer');
const band = (html) => part(html, /<section class="community-band"[\s\S]*?<\/section>/, 'community band');
const links = (html) => [...html.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, body]) => ({
  attributes, href: attributes.match(/href="([^"]+)"/)[1], text: body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), arrow: body.includes('class="external-arrow"'),
}));
const assertExternal = (link) => {
  assert.match(link.attributes, /target="_blank"/, link.href);
  assert.match(link.attributes, /rel="noopener noreferrer"/, link.href);
  assert.ok(link.arrow, `${link.text} has the arrow icon`);
};
const menu = (html, name) => part(html, new RegExp(`<details class="site-menu[^"]*" data-menu="${name}"[\\s\\S]*?</details>`), `${name} menu`);

before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'chrome-'));
  await buildDocs({ outputDir });
});
after(() => rm(outputDir, { recursive: true, force: true }));

test('R2: every page has the logo, the three action menus, search, icons, Console and Sign in', async () => {
  for (const file of pages) {
    const top = header(await read(file));
    assert.match(top, /<a class="brand" href="https:\/\/haikeilabs\.com"[^>]*>[\s\S]*?<span class="wordmark">Haikei Labs<\/span><\/a>/, file);
    assert.deepEqual([...top.matchAll(/<summary[^>]*>([^<]+)/g)].map((match) => match[1]), ['Documentation', 'Build', 'Learn'], file);
    assert.doesNotMatch(top, /docs-label/, 'no Docs pill');
    assert.match(top, /class="header-search docs-search"/);
    assert.match(top, /<a class="icon-link" href="https:\/\/github\.com\/HaikeiLabs" target="_blank" rel="noopener noreferrer" aria-label="Haikei Labs on GitHub">\s*<svg/);
    assert.match(top, /<a class="icon-link" href="https:\/\/discord\.gg\/g6QaTYWXDa" target="_blank" rel="noopener noreferrer" aria-label="Haikei on Discord">\s*<svg/);
    assertExternal(links(top).find((link) => link.text === 'Console'));
    assert.ok(links(top).some((link) => link.text === 'Sign in' && link.href.startsWith('https://app.haikeilabs.com/')));
    assert.doesNotMatch(top, /Build \(Agentware\)|Deploy \(Kei\)/);
  }
});

test('R2: the menus carry the mockup entries, and every section stays reachable', async () => {
  const html = header(await read('index.html'));
  const texts = (name) => links(menu(html, name)).map((link) => link.text);
  assert.deepEqual(texts('documentation'), ['Overview', 'Claude Code', 'Codex', 'OpenCode', 'Pi in a sandbox', 'Open WebUI', 'Roll out to your organization', 'Give a group access', 'Sync an Entra security group', 'Haikei Skills', 'Kei reference']);
  const overviews = links(html).filter((link) => link.href === '/kei/overview');
  assert.deepEqual(overviews.map((link) => link.text), ['Overview'], 'one link to the Kei overview');
  // The menu was called Quickstart: analytics keep that placement.
  assert.match(overviews[0].attributes, /data-placement="docs-header-quickstart"/);
  assert.deepEqual(texts('build'), ['Build your first agent', 'TypeScript', 'Go', 'Python', 'Examples', 'Add Kei to your agent', 'Agentware reference']);
  assert.deepEqual(texts('learn'), ['Intro to tool calls 50 min', 'Evaluate an AI agent 8 lessons', 'Break my guardrails', 'Agent builder', 'Eval builder', 'Builds', 'Research']);
  const hrefs = links(html).map((link) => link.href);
  for (const href of ['/kei/overview', '/agentware/build/overview', '/skills/', '/builds/', '/research/', '/agentware/course/', '/evals/course/']) assert.ok(hrefs.includes(href), `${href} is in a menu`);
  for (const link of links(menu(html, 'learn') + menu(html, 'build')).filter((entry) => entry.href.startsWith('https://'))) assertExternal(link);
});

test('R2: the documentation policy group is "Set policies for your agent" and no menu label says guardrails except the game', async () => {
  const html = header(await read('index.html'));
  const headings = (block) => [...block.matchAll(/<p class="eyebrow site-menu-heading">([^<]+)<\/p>/g)].map((match) => match[1]);
  assert.deepEqual(headings(menu(html, 'documentation')), ['Set policies for your agent', 'For admins', 'Kei']);
  // "guardrails" is the policies feature's word only; the one exception is the
  // playground's product name, "Break my guardrails".
  const labels = (block) => headings(block).concat(links(block).map((link) => link.text));
  for (const file of ['index.html', 'kei/reference/cli.html']) {
    const page = await read(file);
    for (const name of ['documentation', 'build', 'learn']) {
      const offenders = labels(menu(header(page), name)).filter((label) => /guardrails/i.test(label) && label !== 'Break my guardrails');
      assert.deepEqual(offenders, [], `${file} ${name} menu`);
    }
  }
});

test('Quickstart is the first link of the header and the mobile menu, and is current on the docs home only', async () => {
  for (const file of pages) {
    const html = await read(file);
    for (const name of ['global-nav', 'sidebar-global']) {
      const nav = part(html, new RegExp(`<nav class="${name}"[\\s\\S]*?</nav>`), `${file} ${name}`);
      const current = file === 'index.html' ? ' aria-current="page"' : '';
      assert.ok(nav.slice(nav.indexOf('>') + 1).startsWith(`<a class="site-nav-link" href="/"${current}>Quickstart</a>`), `${file} ${name}`);
    }
  }
  const home = await read('index.html');
  assert.match(home, /<p class="eyebrow">Quickstart<\/p><h1 id="start-title">/);
  assert.doesNotMatch(home, /Developer home/i);
});

test('the product switch reads Kei, Agentware, Learn, Research, and opens the product of the page', async () => {
  for (const [file, current] of [['kei/reference/cli.html', 'kei'], ['agentware/build/go.html', 'agentware'], ['builds/index.html', 'learn'], ['research/index.html', 'research'], ['index.html', 'learn']]) {
    const tabs = [...(await read(file)).matchAll(/data-nav-product="([^"]+)" aria-pressed="([^"]+)">([^<]+)</g)];
    assert.deepEqual(tabs.map((tab) => tab[3]), ['Kei', 'Agentware', 'Learn', 'Research'], file);
    assert.deepEqual(tabs.filter((tab) => tab[2] === 'true').map((tab) => tab[1]), [current], file);
  }
});

test('R2: menu links open pages and anchors that exist', async () => {
  for (const link of links(header(await read('index.html'))).filter((entry) => entry.href.startsWith('/'))) {
    const [pathname, anchor] = link.href.split('#');
    const file = pathname.endsWith('/') ? `${pathname.slice(1)}index.html` : `${pathname.slice(1)}.html`;
    const html = await read(file);
    if (anchor) assert.ok(html.includes(`id="${anchor}"`), link.href);
  }
});

test('R2: the menu that holds the current section is marked', async () => {
  for (const [file, name] of [['kei/overview.html', 'documentation'], ['kei/reference/cli.html', 'documentation'], ['skills/index.html', 'documentation'], ['agentware/build/go.html', 'build'], ['agentware/course/tool-call/index.html', 'learn'], ['research/index.html', 'learn']]) {
    const marked = [...header(await read(file)).matchAll(/<details class="site-menu is-current" data-menu="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(marked, [name], file);
  }
});

test('R2: the mobile menu panel holds the same menus on docs pages and lessons', async () => {
  for (const file of pages) {
    const html = await read(file);
    const panel = part(html, /<aside class="sidebar[^"]*" id="site-nav">[\s\S]*?<\/aside>/, `${file} panel`);
    for (const name of ['documentation', 'build', 'learn']) assert.deepEqual(links(menu(panel, name)).map((link) => link.href), links(menu(header(html), name)).map((link) => link.href), `${file} ${name}`);
    for (const text of ['Console', 'Sign in']) assert.ok(links(panel).some((link) => link.text === text), `${file} ${text}`);
  }
});

test('R8: the docs home drops the Research pointer, the game card and extra Playground links', async () => {
  const html = await read('index.html');
  const main = part(html, /<main[\s\S]*?<\/main>/, 'main');
  assert.doesNotMatch(main, /home-research|\/research\/|Try to break an agent|playground\.haikeilabs\.com/);
  assert.match(html, /<body class="home-page">/);
  assert.doesNotMatch(html, /mobile-playground-link|Try the Playground/);
  assert.match(main, /<h1 id="start-title">Deploy trusted agents where you run them<\/h1>/, 'the R1 hero');
});

test('R9: the footer carries the marketing links, the copyright, the NVIDIA notice and the address', async () => {
  for (const file of pages) {
    const html = await read(file);
    const foot = footer(html);
    const entries = links(foot);
    assert.deepEqual(entries.map((link) => [link.text, link.href.replace(/\?source=.*/, '')]), [
      ['Manifesto', 'https://haikeilabs.com/manifesto'], ['Plans &amp; Team', 'https://haikeilabs.com/team'], ['Contact', 'https://haikeilabs.com/team#contact'], ['Journal', 'https://haikeilabs.com/blog'],
      ['Context Engineering essay', 'https://haikeilabs.com/manifesto/context-engineering'], ['Docs', '/'], ['Playground', 'https://playground.haikeilabs.com/'], ['GitHub', 'https://github.com/HaikeiLabs'],
      ['Discord', 'https://discord.gg/g6QaTYWXDa'], ['LinkedIn', 'https://www.linkedin.com/company/haikei-labs'], ['Terms', 'https://haikeilabs.com/terms'], ['Privacy', 'https://haikeilabs.com/privacy'],
    ], file);
    for (const link of entries.filter((entry) => ['Playground', 'GitHub', 'Discord', 'LinkedIn'].includes(entry.text))) assertExternal(link);
    assert.match(foot, /© 2026 Haikei Labs, Inc\. All rights reserved\./);
    assert.match(foot, /© 2026 NVIDIA and the NVIDIA logo are trademarks and\/or registered trademarks of NVIDIA Corporation in the U\.S\. and other countries\./);
    assert.match(foot, /<address>350 E 400 S STE 54112, Salt Lake City, UT 84111<\/address>/);
    assert.match(foot, /alt="NVIDIA Inception Program member" width="120" height="52"/);
  }
  const badge = 'nvidia-inception-program-badge-rgb-for-screen.svg';
  assert.deepEqual(await readFile(path.join(outputDir, 'assets/images/partners', badge)), await readFile(`node_modules/@haikeilabs/brand/assets/partners/${badge}`), 'the badge is byte-identical');
});

test('R25: research papers sit in the Research tree only, at unchanged URLs', async () => {
  const papers = ['/research/', '/research/policy-decision-and-enforcement', '/research/principal-model-revisions', '/research/principal-model-v1-0-2026-07-23', '/research/principal-model-v1-1-2026-10-07'];
  for (const file of ['kei/reference/cli.html', 'research/index.html']) {
    const html = await read(file);
    const tree = (name) => part(html, new RegExp(`<div class="nav-product-tree" data-nav-tree="${name}"[\\s\\S]*?</div>`), `${name} tree`);
    assert.doesNotMatch(tree('kei'), /href="\/research\//, file);
    assert.deepEqual(links(tree('research')).map((link) => link.href).sort(), papers, file);
  }
  assert.match(await read('research/index.html'), /data-nav-product="research" aria-pressed="true">Research</);
  const manifest = JSON.parse(await read('index.json'));
  for (const paper of papers) assert.equal(manifest.filter((entry) => entry.path === paper).length, 1, `${paper} stays in index.json`);
});

test('R10: every page ends with the Build it with us band, after the lesson nav and before the footer', async () => {
  for (const file of pages) {
    const html = await read(file);
    const section = band(html);
    assert.equal(html.match(/class="community-band"/g).length, 1, file);
    assert.ok(html.indexOf('community-band') > html.indexOf('</main>') && html.indexOf('community-band') < html.indexOf('class="site-footer"'), file);
    if (html.includes('course-pager')) assert.ok(html.indexOf('community-band') > html.indexOf('class="course-pager"'));
    const text = section.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    for (const copy of ['Build it with us', 'Agentware, examples and skills are open source. Found a bug? Open an issue.', 'github.com/HaikeiLabs', 'Stuck? Ask in Discord. The founders and other builders answer there.', 'Join the server', 'Send feedback', 'Was this page useful? Something confusing? Tell the team.', 'Helpful', 'Not helpful', 'What should we change?']) assert.ok(text.includes(copy), `${file}: ${copy}`);
    assert.match(section, /<a class="community-card" href="https:\/\/github\.com\/HaikeiLabs" target="_blank" rel="noopener noreferrer"/);
    assert.match(section, /<a class="community-card" href="https:\/\/discord\.gg\/g6QaTYWXDa" target="_blank" rel="noopener noreferrer"/);
    assert.match(section, /<button class="button-primary" type="submit">Send<\/button>/);
  }
});

test('R10: the feedback URL is one constant, and chrome styles use tokens only', async () => {
  const script = await readFile('assets/site.js', 'utf8');
  assert.equal(script.split('https://api.haikeilabs.com/api/v1/bug-reports').length - 1, 1);
  const css = await readFile('assets/site.css', 'utf8');
  assert.equal(css.split('{').length, css.split('}').length, 'braces balance');
  assert.doesNotMatch(css, /#[0-9a-f]{6}\b/i);
  assert.doesNotMatch(css, /background(?:-color)?:\s*var\(--color-accent-text\)/);
});
