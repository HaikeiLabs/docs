import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';
import { chromium } from '@playwright/test';

const exec = promisify(execFile);

// The audit CLI needs a real Chromium; CI installs it before the e2e step but
// after `npm test`, so skip (do not fail) when the browser binary is absent.
const browserReady = existsSync(chromium.executablePath());

const BROWSE = new URL('../tools/discovery-audit/browse.mjs', import.meta.url).pathname;

const pages = {
  '/': `<!doctype html><html><head><title>Acme Docs Home</title></head><body>
<h1>Welcome to Acme</h1>
<nav><a href="/guides/">Guides</a> <a href="/products/">Products</a></nav>
<p>Acme builds small widgets for people who ship things.</p>
<button>Show more</button>
<span style="display:none"><a href="/secret/">secret link</a></span>
<p><a href="/agentware/course/">Intro to tool calls</a></p>
</body></html>`,
  '/agentware/course/': `<!doctype html><html><head><title>Agentware course</title></head><body>
<h1>Intro to tool calls</h1>
<p>Learn what a tool call is and how an agent makes one.</p>
<a href="/">Home</a>
</body></html>`,
  // A docs page shaped like the live sidebar: nav groups are <details>, and a
  // closed group keeps its links laid out (non-zero rect) but not rendered.
  '/docs/': `<!doctype html><html><head><title>Acme Docs Page</title></head><body>
<aside>
  <details class="nav-group"><summary>Policies</summary><ul>
    <li><a href="/policies/">Policies, explained</a></li>
    <li><a href="/policies/harness/">Govern harness commands</a></li>
  </ul></details>
  <nav class="mobile-nav" style="display:none"><a href="/policies/harness/">Govern harness commands</a></nav>
</aside>
<main>
  <h1>Connect a harness</h1>
  <p>Read <a href="/policies/harness/">Govern harness commands</a> to limit what an agent may run.</p>
  <button disabled>Disabled action</button>
</main>
</body></html>`,
  // A visible link that a transparent overlay swallows clicks for.
  '/covered/': `<!doctype html><html><head><title>Acme Covered</title></head><body>
<h1>Covered page</h1>
<a href="/products/">Covered link</a>
<div style="position:fixed;inset:0;background:transparent"></div>
</body></html>`,
  '/policies/': `<!doctype html><html><head><title>Policies explained</title></head><body><h1>Policies</h1></body></html>`,
  '/policies/harness/': `<!doctype html><html><head><title>Govern harness commands</title></head><body>
<h1>Govern harness commands</h1><p>Kei is the policy layer for harness commands.</p></body></html>`,
  // A header menu button that opens a dropdown without navigating.
  '/menu/': `<!doctype html><html><head><title>Acme Marketing</title></head><body>
<header>
  <button id="build" aria-expanded="false">Build</button>
  <div id="menu" hidden><a href="/guides/">SDK docs</a></div>
</header>
<h1>Ship with Acme</h1>
<script>
document.getElementById('build').addEventListener('click', (e) => {
  const menu = document.getElementById('menu');
  menu.hidden = !menu.hidden;
  e.currentTarget.setAttribute('aria-expanded', String(!menu.hidden));
});
</script>
</body></html>`,
  '/guides/': `<!doctype html><html><head><title>Acme Guides</title></head><body>
<h1>Guides</h1>
<h2>Getting started</h2>
<p>Start here to install the SDK and run your first job.</p>
<a href="/">Home</a>
</body></html>`,
  '/products/': `<!doctype html><html><head><title>Acme Products</title></head><body>
<h1>Products</h1>
<p>The widget catalog lives here.</p>
<a href="/">Home</a>
</body></html>`,
};

let server;
let base;

test.before(async () => {
  server = createServer((req, res) => {
    const body = pages[req.url] ?? '<!doctype html><html><head><title>Not found</title></head><body><h1>404</h1></body></html>';
    res.writeHead(req.url in pages ? 200 : 404, { 'content-type': 'text/html' });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => new Promise((resolve) => server.close(resolve)));

async function withRunDir(fn) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'disc-audit-'));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function browse(dir, args) {
  return exec('node', [BROWSE, ...args], {
    env: {
      ...process.env,
      BROWSE_STATE: path.join(dir, 'state.json'),
      AUDIT_LOG: path.join(dir, 'log.jsonl'),
    },
    encoding: 'utf8',
  });
}

const state = async (dir) => JSON.parse(await readFile(path.join(dir, 'state.json'), 'utf8'));
const logLines = async (dir) =>
  (await readFile(path.join(dir, 'log.jsonl'), 'utf8')).trim().split('\n').map((line) => JSON.parse(line));

const linkNumberFor = (linksOut, text) => {
  const match = linksOut.match(new RegExp(`^(\\d+)\\. .*${
    text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }`, 'm'));
  assert.ok(match, `links output has no entry for ${text}:\n${linksOut}`);
  return match[1];
};

test('open navigates and records the URL in the state file', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    const { stdout } = await browse(dir, ['open', `${base}/`]);
    assert.match(stdout, /Acme Docs Home/);
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/`);
    assert.equal(saved.step, 1);
  }));

test('links lists numbered visible links and buttons, hiding invisible ones', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    const { stdout } = await browse(dir, ['links']);
    assert.match(stdout, /1\. Guides → /);
    assert.match(stdout, /2\. Products → /);
    assert.match(stdout, /Show more/);
    assert.doesNotMatch(stdout, /secret/);
  }));

test('click by number follows the link and updates state', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    const { stdout: linksOut } = await browse(dir, ['links']);
    const n = linkNumberFor(linksOut, 'Guides');
    const { stdout } = await browse(dir, ['click', n]);
    assert.match(stdout, /Acme Guides/);
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/guides/`);
    assert.ok(saved.history.includes(`${base}/`), 'previous URL kept in history');
  }));

test('click by text matches case-insensitively', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    const { stdout } = await browse(dir, ['click', 'products']);
    assert.match(stdout, /Acme Products/);
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/products/`);
  }));

test('click out of range fails with a helpful message', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    await assert.rejects(browse(dir, ['click', '99']), (err) => {
      assert.match(err.stderr, /no link or button numbered 99/);
      assert.match(err.stderr, /run: browse links/);
      return err.code === 1;
    });
  }));

test('back returns to the previous page', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    await browse(dir, ['click', 'products']);
    const { stdout } = await browse(dir, ['back']);
    assert.match(stdout, /Acme Docs Home/);
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/`);
  }));

test('back with no history fails', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    await assert.rejects(browse(dir, ['back']), (err) => {
      assert.match(err.stderr, /no earlier page/);
      return err.code === 1;
    });
  }));

test('find prints matching lines and exits 0; missing text exits 1', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    const { stdout } = await browse(dir, ['find', 'widgets']);
    assert.match(stdout, /widgets/);
    await assert.rejects(browse(dir, ['find', 'zebra']), (err) => {
      assert.match(err.stdout, /not on this page/);
      return err.code === 1;
    });
  }));

test('where prints the current URL and step count', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    await browse(dir, ['click', 'products']);
    const { stdout } = await browse(dir, ['where']);
    assert.match(stdout, new RegExp(`${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/products/`));
    assert.match(stdout, /step 2/);
  }));

test('state persists across invocations in one run directory', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    // A fresh process must land on the saved URL without an explicit open.
    const { stdout } = await browse(dir, ['text']);
    assert.match(stdout, /Acme Docs Home/);
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/`);
  }));

test('commands before the first open fail with a hint', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await assert.rejects(browse(dir, ['links']), (err) => {
      assert.match(err.stderr, /no page open/);
      assert.match(err.stderr, /browse open/);
      return err.code === 1;
    });
  }));

test('every command appends one JSON log line with step, cmd, url and ts', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/`]);
    await browse(dir, ['click', 'products']);
    await browse(dir, ['back']);
    const lines = await logLines(dir);
    assert.equal(lines.length, 3);
    lines.forEach((line, i) => {
      assert.equal(line.step, i + 1);
      assert.equal(typeof line.cmd, 'string');
      assert.ok(line.url.startsWith(base));
      assert.ok(!Number.isNaN(Date.parse(line.ts)));
    });
    assert.match(lines[0].cmd, /^open /);
    assert.match(lines[1].cmd, /^click /);
    assert.equal(lines[2].url, `${base}/`);
  }));

// --- visible-only links and clicks -------------------------------------------

test('links skips links in closed nav groups, hidden copies and disabled buttons', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/docs/`]);
    const { stdout } = await browse(dir, ['links']);
    assert.doesNotMatch(stdout, /Policies, explained/);
    assert.doesNotMatch(stdout, /Disabled action/);
    assert.equal(stdout.match(/Govern harness commands/g)?.length, 1, stdout);
  }));

test('click by text picks the visible copy, not a hidden sidebar duplicate', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/docs/`]);
    const { stdout } = await browse(dir, ['click', 'Govern harness commands']);
    assert.match(stdout, /Govern harness commands/);
    assert.equal((await state(dir)).url, `${base}/policies/harness/`);
  }));

test('click on a link that is not visible fails cleanly and keeps the session', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/docs/`]);
    await assert.rejects(browse(dir, ['click', 'Policies, explained']), (err) => {
      assert.match(err.stderr, /no link or button matching "Policies, explained"/);
      assert.doesNotMatch(err.stderr, /Target page, context or browser has been closed/);
      return err.code === 1;
    });
    const { stdout } = await browse(dir, ['where']);
    assert.match(stdout, /\/docs\//);
    assert.match(stdout, /step 1/);
  }));

test('a click that fails in the browser reports why and keeps the session', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/covered/`]);
    await assert.rejects(browse(dir, ['click', 'Covered link']), (err) => {
      assert.match(err.stderr, /click on "Covered link" failed/);
      assert.match(err.stderr, /still on/);
      assert.doesNotMatch(err.stderr, /Target page, context or browser has been closed/);
      return err.code === 1;
    });
    const saved = await state(dir);
    assert.equal(saved.url, `${base}/covered/`);
    const { stdout } = await browse(dir, ['text']);
    assert.match(stdout, /Covered page/);
  }));

// --- clicks that do not navigate -----------------------------------------------

test('a closed sidebar group can be opened and its links followed', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/docs/`]);
    const { stdout } = await browse(dir, ['click', 'Policies']);
    assert.match(stdout, /no navigation/);
    assert.match(stdout, /Policies, explained → .*\/policies\//);
    const { stdout: next } = await browse(dir, ['click', 'Policies, explained']);
    assert.match(next, /Policies explained/);
    assert.equal((await state(dir)).url, `${base}/policies/`);
  }));

test('a menu button that opens a dropdown succeeds and lists the new links', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    await browse(dir, ['open', `${base}/menu/`]);
    const started = Date.now();
    const { stdout } = await browse(dir, ['click', 'Build']);
    assert.ok(Date.now() - started < 10000, 'a non-navigating click must not wait for a page load');
    assert.match(stdout, /no navigation/);
    assert.match(stdout, /SDK docs → .*\/guides\//);
    assert.equal((await state(dir)).url, `${base}/menu/`);
    // The opened menu survives into the next invocation.
    const { stdout: next } = await browse(dir, ['click', 'SDK docs']);
    assert.match(next, /Acme Guides/);
    assert.equal((await state(dir)).url, `${base}/guides/`);
  }));

// --- run.sh: each task gets its own state and log ------------------------------

const RUN_SH = new URL('../tools/discovery-audit/run.sh', import.meta.url).pathname;

// A stand-in for pi: drives browse with whatever env run.sh gave it, clicks
// FAKE_PI_CLICK and reports the step count from `where` as its verdict.
const FAKE_PI = `#!/usr/bin/env node
const { execFileSync } = require('node:child_process');
const msg = process.argv[process.argv.indexOf('-p') + 1];
const start = msg.match(/Start URL[^:]*: (\\S+)/)[1];
const cli = msg.match(/Browse CLI: node (\\S+)/)[1];
const run = (...args) => execFileSync('node', [cli, ...args], { encoding: 'utf8' });
run('open', start);
run('click', process.env.FAKE_PI_CLICK);
const steps = Number(run('where').match(/step (\\d+)/)[1]);
console.log('\`\`\`json\\n' + JSON.stringify({ task: 'fake', found: true, steps, path: [], confusion: [] }) + '\\n\`\`\`');
`;

async function runTask(dir, task, click) {
  const bin = path.join(dir, 'bin');
  await mkdir(bin, { recursive: true });
  await writeFile(path.join(bin, 'pi'), FAKE_PI);
  await chmod(path.join(bin, 'pi'), 0o755);
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, AUDIT_RESULTS_DIR: path.join(dir, 'results'), FAKE_PI_CLICK: click };
  delete env.BROWSE_STATE;
  delete env.AUDIT_LOG;
  await exec('bash', [RUN_SH, task, `docs=${base}`], { cwd: dir, env, encoding: 'utf8' });
  const [day] = await readdir(path.join(dir, 'results'));
  const out = path.join(dir, 'results', day);
  return {
    result: JSON.parse(await readFile(path.join(out, `${task}.json`), 'utf8')),
    log: (await readFile(path.join(out, `${task}-log.jsonl`), 'utf8')).trim().split('\n').map((l) => JSON.parse(l)),
  };
}

test('run.sh gives each task its own state and log and verifies the final page', { skip: !browserReady }, () =>
  withRunDir(async (dir) => {
    const first = await runTask(dir, 'find-course-tool-calls', 'Intro to tool calls');
    assert.equal(first.result.final_url, `${base}/agentware/course/`);
    assert.equal(first.result.verified, true);
    assert.equal(first.result.steps, 2);
    // `where` is logged but free, so it repeats the current step.
    const counted = (log) => log.filter((l) => l.cmd !== 'where').map((l) => l.step);
    assert.deepEqual(counted(first.log), [1, 2]);

    // A second task in the same working directory starts from zero.
    const second = await runTask(dir, 'what-is-kei', 'Guides');
    assert.equal(second.result.steps, 2);
    assert.deepEqual(counted(second.log), [1, 2]);
    assert.ok(second.log.every((l) => !l.url.includes('/agentware/course/')), 'no steps from the first task');
    assert.equal(second.result.final_url, `${base}/guides/`);
    assert.equal(existsSync(path.join(dir, '.browse-state.json')), false, 'no shared default state file');
  }));
