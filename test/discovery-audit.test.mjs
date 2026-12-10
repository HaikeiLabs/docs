import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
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
