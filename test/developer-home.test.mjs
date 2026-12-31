// The developer home (R1, R3–R7) and the Examples page (R17), checked on the real content build.
import { test, before, after } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildDocs } from '../scripts/build.mjs';
import { checkBuiltLinks } from '../scripts/check-links.mjs';

const installLine = 'curl -fsSL https://haikeilabs.com/install.sh | bash';
let outputDir;
let home;
const read = (file) => readFile(path.join(outputDir, file), 'utf8');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const section = (id) => {
  const match = home.match(new RegExp(`<section [^>]*id="${id}"[\\s\\S]*?</section>`));
  assert.ok(match, `home has #${id}`);
  return match[0];
};
const panel = (id) => {
  const match = home.match(new RegExp(`<article class="agent-panel[^"]*" id="agent-${id}"[\\s\\S]*?</article>`));
  assert.ok(match, `home has the ${id} panel`);
  return match[0];
};
const cards = (html) => [...html.matchAll(/<li class="example-card"[\s\S]*?<\/li>/g)].map((match) => match[0]);

before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'developer-home-'));
  await buildDocs({ outputDir });
  home = await read('index.html');
});
after(() => rm(outputDir, { recursive: true, force: true }));

test('R1: the hero has the install line, both buttons and the policies link', async () => {
  const hero = section('start');
  assert.match(hero, /<h1[^>]*>Deploy trusted agents where you run them<\/h1>/);
  assert.ok(text(hero).includes(installLine));
  assert.match(await readFile(new URL('../content/kei/get-started/install-the-cli.md', import.meta.url), 'utf8'), new RegExp(installLine.replace(/[.|/]/g, '\\$&')));
  assert.match(hero, /<a class="button-primary" href="#pick-your-agent"[^>]*>Deploy your first agent<\/a>/);
  assert.match(hero, /<a class="button-secondary" href="\/kei\/guides\/roll-out-kei"[^>]*>Roll out to your company<\/a>/);
  assert.match(hero, /<a href="\/kei\/policies\/policies-explained"[^>]*>Set what your agents may run: Policies<\/a>/);
  assert.doesNotMatch(hero, /audit-sample|effect-pill/);
});

test('R1: the Where it runs panel has three rows and links the runtime setup page', () => {
  const panelHtml = section('start').match(/<div class="where-it-runs">[\s\S]*$/)[0];
  assert.deepEqual([...panelHtml.matchAll(/<dt>([^<]+)<\/dt>/g)].map((match) => match[1]), ['Your laptop', 'Your hardware', 'Your cloud']);
  for (const [, row] of panelHtml.matchAll(/<dd>([\s\S]*?)<\/dd>/g)) assert.match(text(row), /agent.*kei-proxy/);
  assert.match(text(panelHtml), /Kei holds identity, policy and the audit record/);
  assert.match(panelHtml, /href="\/agentware\/build\/runtime-setup"/);
});

test('the home does not say "guardrails": sections, title, meta descriptions and Markdown copy', async () => {
  assert.doesNotMatch(home.match(/<main[\s\S]*?<\/main>/)[0], /guardrail/i);
  for (const tag of home.match(/<title>[^<]*|<meta [^>]*>/g)) assert.doesNotMatch(tag, /guardrail/i);
  assert.doesNotMatch(await read('index.md'), /guardrail/i);
});

test('R3: six agents, each with a prompt, commands and an ending', () => {
  const pick = section('pick-your-agent');
  assert.deepEqual([...pick.matchAll(/<a class="agent-tab"[^>]*href="#agent-([\w-]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, id, label]) => [id, text(label)]), [
    ['claude-code', 'Claude Code'], ['codex', 'Codex'], ['opencode', 'OpenCode'], ['pi', 'Pi'], ['open-webui', 'Open WebUI'], ['your-own-agent', 'Your own agent'],
  ]);
  for (const id of ['claude-code', 'codex', 'opencode', 'pi', 'open-webui', 'your-own-agent']) {
    const html = panel(id);
    assert.match(text(html), /^\S.*Ask .*Copy prompt/, `${id} prompt`);
    assert.ok(text(html).includes('Run it yourself'), `${id} commands`);
    assert.equal((html.match(/effect-pill-permit/g) ?? []).length, 1, `${id} allow`);
    assert.equal((html.match(/effect-pill-deny/g) ?? []).length, 1, `${id} deny`);
  }
});

test('R3: the commands match the docs pages', async () => {
  const source = async (name) => readFile(new URL(`../content/${name}`, import.meta.url), 'utf8');
  const quickstart = await source('quickstart/first-policies.md');
  const setup = await source('kei/connect-your-harness/harness-setup.md');
  for (const id of ['claude-code', 'codex', 'opencode', 'pi']) {
    const command = `kei connect ${id} --workspace Default`;
    assert.ok(text(panel(id)).includes(command), command);
    assert.ok(setup.includes(command), `${command} is documented`);
  }
  for (const command of ['kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"', 'kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"', 'kei harness sync']) {
    assert.ok(text(panel('claude-code')).includes(command), command);
    assert.ok(quickstart.includes(command), `${command} is documented`);
  }
  assert.ok(text(panel('your-own-agent')).includes('uv run python ../examples/python/minimal-harness/main.py --fake'));
});

test('R3: each agent tab links its quickstart', () => {
  for (const id of ['claude-code', 'codex', 'opencode', 'pi', 'open-webui']) assert.ok(panel(id).includes(`href="/quickstart/${id === 'pi' ? 'pi-in-sandbox' : id}"`), id);
});

test('R3: the Pi panel says kei-proxy serve must run', () => {
  const pi = panel('pi');
  assert.match(text(pi), /Pi needs kei-proxy serve running/);
  assert.match(text(pi), /kei connect does not start it/);
  assert.match(pi, /href="\/agentware\/build\/start-the-runtime-daemon"/);
  assert.match(pi, /href="\/kei\/connect-your-harness\/connect-pi"/);
});

const accountLink = (source) => `href="https://app.haikeilabs.com/?source=${source}&amp;utm_source=docs&amp;utm_medium=docs&amp;utm_campaign=evergreen"`;
// Highlighting splits a command into spans, so only links and copy buttons keep their tags.
const plain = (html) => html.replace(/<(?!a\b|button\b)[^>]*>/g, '');
const inOrder = (where, html, needles) => needles.reduce((from, needle) => {
  const at = plain(html).indexOf(needle, from);
  assert.ok(at >= from && at !== -1, `${where}: "${needle}" is missing or comes too early`);
  return at;
}, 0);

test('the hero says to create an account before the install line, in the page and its Markdown copy', async () => {
  inOrder('hero', section('start'), [accountLink('docs-home-hero-account'), installLine]);
  inOrder('index.md', await read('index.md'), ['[Create your account](https://app.haikeilabs.com)', installLine]);
});

test('each agent that needs an account says so before its prompt and commands', () => {
  for (const id of ['claude-code', 'codex', 'opencode', 'pi', 'open-webui']) inOrder(id, panel(id), [accountLink(`docs-home-${id}-account`), 'data-prompt=', 'kei login']);
  const own = panel('your-own-agent');
  assert.doesNotMatch(own, /app\.haikeilabs\.com/);
  assert.match(text(own), /no Kei account/);
});

test('the setup guide and the quickstarts start with the account, then install, then sign in', async () => {
  const install = '/kei/get-started/install-the-cli';
  for (const [file, slug, rest] of [
    ['get-started', 'get-started', [installLine, 'kei login']],
    ...['claude-code', 'codex', 'opencode'].map((id) => [`quickstart/${id}`, id, [install, 'kei login']]),
    ['quickstart/pi-in-sandbox', 'pi-in-sandbox', [install, './setup.sh']],
  ]) {
    const main = (await read(`${file}.html`)).match(/<main[\s\S]*?<\/main>/)[0];
    inOrder(file, main, [accountLink(`docs-${slug}-console`), ...rest]);
    const step = text(main).slice(0, text(main).indexOf(rest[0] === install ? 'Install the kei CLI' : installLine));
    for (const fact of [/organization/, /owner/]) assert.match(step, fact, file);
    assert.match(text(main), /Default/, `${file} names the first workspace`);
  }
});

test('R4: the home shows each prompt once, and the tabs link the setup guide and llms.txt', async () => {
  // The example cards have prompts of their own; the "Your own agent" tab opens with the first one.
  const prompts = [...home.replace(section('examples'), '').matchAll(/data-prompt="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(prompts.filter((prompt, at) => prompts.indexOf(prompt) !== at), []);
  assert.equal(prompts.filter((prompt) => prompt.includes('/get-started.md and follow it to install')).length, 0, 'no second setup prompt beside the tabs');
  const pick = section('pick-your-agent');
  assert.ok(text(panel('claude-code')).includes('Read https://docs.haikeilabs.com/get-started.md and follow it'));
  assert.match(pick, /href="\/llms\.txt"/);
  assert.match(pick, /href="\/get-started\.md"/);
  assert.match(pick, /id="set-up-with-your-agent"/, 'old links to the section still land here');
  // R32: the guide is two files; the first one names the second.
  const guide = (await read('get-started.md')) + (await read('kei/get-started/add-policies-with-your-agent.md'));
  for (const step of [installLine, 'kei login', 'kei connect claude-code', 'kei policy create', 'kei harness sync --dry-run', 'kei-proxy serve', 'kei doctor']) assert.ok(guide.includes(step), step);
  const llms = await read('llms.txt');
  assert.ok(llms.includes('https://docs.haikeilabs.com/get-started.md'));
  assert.ok(llms.includes('](https://docs.haikeilabs.com/examples/)'));
});

test('R4: every Markdown address in llms.txt is a file the site serves', async () => {
  const addresses = [...(await read('llms.txt')).matchAll(/https:\/\/docs\.haikeilabs\.com\/(\S+\.md)\b/g)].map((match) => match[1]);
  assert.ok(addresses.length > 80);
  for (const address of new Set(addresses)) await read(address);
});

test('R5 and R17: the home and the Examples page share one list of public examples', async () => {
  const examples = section('examples');
  const index = await read('examples/index.html');
  const titles = (html) => cards(html).map((card) => text(card.match(/<h[23]>([\s\S]*?)<\/h[23]>/)[1]));
  assert.ok(titles(examples).length >= 4);
  for (const title of titles(examples)) assert.ok(titles(index).includes(title), title);
  for (const card of [...cards(examples), ...cards(index)]) {
    assert.match(card, /<button class="copy"[^>]*data-prompt="[^"]+"[^>]*>Copy prompt<\/button>/);
    assert.match(card, /<a href="https:\/\/github\.com\/HaikeiLabs\/[^"]+" target="_blank" rel="noopener noreferrer"[^>]*>View on GitHub[\s\S]*?class="external-arrow"/);
  }
  for (const href of ['agentware/tree/main/examples/python/minimal-harness', 'agentware/tree/main/examples/typescript/first-agent', 'agentware/tree/main/examples/go/minimal-harness', 'pi-agent-template']) {
    assert.ok(examples.includes(`https://github.com/HaikeiLabs/${href}"`), href);
    assert.ok((await read('examples/index.md')).includes(`https://github.com/HaikeiLabs/${href})`), `${href} is in the Markdown copy`);
  }
  // Not public: research-scout and agent-evals stay out until they are.
  for (const html of [home, index]) assert.doesNotMatch(html, /research-scout|agent-evals/);
  assert.match(examples, /href="\/examples\/"/);
});

test('R6: the rollout section has the four steps, each linked to its page', () => {
  const rollout = section('rollout');
  assert.match(rollout, /<h2[^>]*>Roll out to your organization<\/h2>/);
  assert.deepEqual([...rollout.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]), ['Sync Google Groups', 'Set policies by group', 'Have users install', 'Watch the audit log']);
  for (const href of ['/kei/connect-your-harness/sync-google-groups', '/kei/connect-your-harness/directory-sync', '/kei/policies/create-policies', '/kei/policies/test-before-you-sync', '/kei/get-started/have-users-install', '/kei/audit/logs', '/kei/guides/roll-out-kei']) assert.ok(rollout.includes(`href="${href}"`), href);
  // Employees get the prompt on Have users install, which adds no policies.
  assert.doesNotMatch(rollout, /data-prompt/);
});

test('R6 and R17: the header opens the rollout guide and the Examples page', async () => {
  for (const file of ['index.html', 'kei/overview.html']) {
    const header = (await read(file)).match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
    assert.match(header, /<a href="\/kei\/guides\/roll-out-kei"[^>]*><span>Roll out to your organization<\/span><\/a>/);
    assert.match(header, /<a href="\/examples\/"[^>]*><span>Examples<\/span><\/a>/);
    assert.doesNotMatch(header, /agentware\/tree\/main\/examples/);
  }
  assert.match(await read('examples/index.html'), /<details class="site-menu is-current" data-menu="build"/);
});

test('R7: one available capability, three coming soon, no dates', () => {
  const roadmap = section('roadmap');
  assert.deepEqual([...roadmap.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((match) => text(match[1]).match(/^(Available|Coming soon) (Tool-call tracing|Errors and alerts|Sessions and chat|Tokens, cost and evals)/)?.slice(1)), [
    ['Available', 'Tool-call tracing'], ['Coming soon', 'Errors and alerts'], ['Coming soon', 'Sessions and chat'], ['Coming soon', 'Tokens, cost and evals'],
  ]);
  assert.doesNotMatch(text(roadmap), /20\d\d|Q[1-4]|\b(?:January|February|March|April|June|July|August|September|October|November|December)\b/);
});

test('home copy: no "harness" outside commands and paths, no exclamation marks, no raw colors', async () => {
  const main = home.match(/<main[\s\S]*?<\/main>/)[0];
  const visible = text(main.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, ' ')).replace(/https:\/\/\S+|examples\/\S+/g, ''); // URLs and repository paths are addresses, not copy
  assert.doesNotMatch(visible, /harness/i);
  assert.doesNotMatch(visible, /!/);
  assert.doesNotMatch(main, /#[0-9a-f]{6}\b/i);
});

test('external links on the new pages open in a new tab and show the arrow', async () => {
  for (const file of ['index.html', 'examples/index.html', 'kei/get-started/add-policies-with-your-agent.html']) {
    const main = (await read(file)).match(/<main[\s\S]*?<\/main>/)[0];
    const external = [...main.matchAll(/<a\b[^>]*href="https?:\/\/(?!docs\.haikeilabs\.com|haikeilabs\.com)[^>]*>[\s\S]*?<\/a>/g)].map((match) => match[0]).filter((link) => !link.includes('class="markdown-link"')); // page actions are not prose
    assert.ok(external.length > 0, `${file} has external links`);
    for (const link of external) {
      assert.match(link, /target="_blank" rel="noopener noreferrer"/, `${file}: ${link}`);
      assert.equal((link.match(/class="external-arrow"/g) ?? []).length, 1, `${file}: ${link}`);
    }
  }
});

test('every link on the built site resolves, home anchors included', async () => {
  assert.ok(await checkBuiltLinks(outputDir) > 0);
});
