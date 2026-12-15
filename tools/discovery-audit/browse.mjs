#!/usr/bin/env node
// browse — one step per call, for discovery audits.
//
// A Pi auditor can only use bash, so this CLI keeps the browsing session in a
// small state file: every invocation performs exactly one command (open, text,
// links, click, back, find, where) and appends one JSON line to the audit log.
//
// Env:
//   BROWSE_STATE  session state file (default ./.browse-state.json)
//   AUDIT_LOG     JSONL log of steps (default ./audit-log.jsonl)
//
// Exit codes: 0 ok, 1 a step failed (or `find` missed), 3 setup problem
// (packages or Chromium not installed): run `npm run audit:setup`.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const STATE_FILE = path.resolve(process.env.BROWSE_STATE || '.browse-state.json');
const AUDIT_LOG = path.resolve(process.env.AUDIT_LOG || 'audit-log.jsonl');
const VIEWPORT = { width: 1440, height: 900 };
const MAX_LINKS = 80;
const MAX_TEXT_LINES = 60;
const HISTORY_CAP = 50;
// How long a click may take to start a navigation or open a tab before it is
// treated as an in-page action (a menu, a tab, a disclosure).
const NAVIGATION_GRACE_MS = 3000;

const SETUP_EXIT = 3;
const SETUP_HINT = 'Run this once from the repo root: npm run audit:setup';

const USAGE = `browse — one-step headless browser for discovery audits

Usage: node browse.mjs <command> [args]

Commands:
  open <url>     navigate to a URL (http/https) and print the page summary
  text           title, h1-h3 outline and the first ${MAX_TEXT_LINES} lines of visible text
  links          numbered visible links and buttons (max ${MAX_LINKS})
  click <n|text> follow link/button number n, or match text (case-insensitive);
                 a click that opens a menu stays on the page and lists what appeared
  back           go back to the previous page
  find <text>    does the page contain the text; prints matching lines
  where          current URL and step count
  check          start Chromium and exit; not a step (exit 3: run npm run audit:setup)

Env:
  BROWSE_STATE   state file (default ./.browse-state.json)
  AUDIT_LOG      JSONL step log (default ./audit-log.jsonl)`;

class UsageError extends Error {}

// The browser or its packages are missing or cannot start. Not a step: the
// session and the audit log are left as they were.
class SetupError extends Error {}

function loadState() {
  const empty = { url: null, history: [], step: 0, reveal: [] };
  if (!existsSync(STATE_FILE)) return empty;
  try {
    const parsed = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    return {
      url: typeof parsed.url === 'string' ? parsed.url : null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      step: Number.isInteger(parsed.step) ? parsed.step : 0,
      // Texts of in-page clicks (menus opened) on the current URL, replayed
      // after every reload so the next command sees the same page.
      reveal: Array.isArray(parsed.reveal) ? parsed.reveal : [],
    };
  } catch {
    return empty;
  }
}

function saveState(state) {
  mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);
}

function appendLog(entry) {
  mkdirSync(path.dirname(AUDIT_LOG), { recursive: true });
  appendFileSync(AUDIT_LOG, `${JSON.stringify(entry)}\n`);
}

// Imported on first use, so a fresh checkout gets a setup hint, not a module
// resolution stack trace, and `where` works without Playwright.
async function loadChromium() {
  try {
    return (await import('@playwright/test')).chromium;
  } catch (err) {
    if (err?.code === 'ERR_MODULE_NOT_FOUND') {
      throw new SetupError(`the Playwright package is not installed (no node_modules).\n${SETUP_HINT}`);
    }
    throw err;
  }
}

function launchError(err) {
  const message = String(err?.message || err);
  if (/Executable doesn't exist/.test(message)) {
    const where = message.match(/Executable doesn't exist at (\S+)/)?.[1];
    return new SetupError(
      `Chromium is not installed for Playwright${where ? ` (looked for ${where})` : ''}.\n${SETUP_HINT}`,
    );
  }
  if (/missing dependencies|install-deps/i.test(message)) {
    return new SetupError(
      'Chromium is installed but the system libraries it needs are missing.\n' +
        'Run: npx playwright install --with-deps chromium (needs sudo on Linux)',
    );
  }
  return new SetupError(`Chromium could not start: ${message.split('\n')[0]}\n${SETUP_HINT}`);
}

async function startBrowser() {
  const chromium = await loadChromium();
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    throw launchError(err);
  }
}

async function launch() {
  const browser = await startBrowser();
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  return { browser, context, page };
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
}

async function goto(page, url) {
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await settle(page);
}

// The numbering used by `links` and `click <n>` comes from one shared snapshot:
// visible, enabled <a href>, <button> and <summary> elements in DOM order. Each listed
// element is tagged with data-browse-id so `click` acts on exactly the element
// it matched, never on a hidden copy with the same text (a closed sidebar
// group, a mobile nav).
async function collectEntries(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      // checkVisibility also catches content inside a closed <details>, which
      // keeps a layout box but is never rendered.
      if (
        typeof el.checkVisibility === 'function' &&
        !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })
      ) {
        return false;
      }
      const style = getComputedStyle(el);
      return style.visibility !== 'hidden' && style.display !== 'none';
    };
    const enabled = (el) =>
      !el.disabled &&
      !el.matches(':disabled') &&
      el.getAttribute('aria-disabled') !== 'true' &&
      !el.closest('[inert]');
    const textOf = (el) =>
      (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const out = [];
    document.querySelectorAll('[data-browse-id]').forEach((el) => el.removeAttribute('data-browse-id'));
    // <summary> opens a collapsed group (a docs sidebar section), so it is a
    // button for the auditor too.
    document.querySelectorAll('a[href], button, summary').forEach((el) => {
      if (!visible(el) || !enabled(el)) return;
      const text = textOf(el);
      if (!text) return;
      const id = String(out.length);
      el.setAttribute('data-browse-id', id);
      out.push({
        id,
        kind: el.tagName === 'A' ? 'link' : 'button',
        text,
        href:
          el.tagName === 'A'
            ? new URL(el.getAttribute('href'), location.href).href
            : null,
      });
    });
    return out;
  });
}

function matchEntry(entries, arg) {
  if (/^\d+$/.test(arg)) return entries[Number(arg) - 1];
  const needle = arg.toLowerCase();
  return (
    entries.find((e) => e.text.toLowerCase() === needle) ??
    entries.find((e) => e.text.toLowerCase().includes(needle))
  );
}

const entryKey = (e) => `${e.kind}|${e.text}|${e.href ?? ''}`;

// Re-open the menus an earlier invocation opened on this URL. Best effort: a
// menu that is gone just stays closed.
async function replayReveals(page, reveal) {
  for (const text of reveal) {
    const entry = (await collectEntries(page)).find((e) => e.text === text);
    if (!entry) continue;
    await page.locator(`[data-browse-id="${entry.id}"]`).click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
}

// Entries are numbered by their place in the full list (entry.id), so a
// number printed for a subset (links a menu revealed) is the number `click`
// uses.
function formatLinks(entries) {
  const lines = entries.slice(0, MAX_LINKS).map((entry) => {
    const n = Number(entry.id) + 1;
    return entry.kind === 'link' ? `${n}. ${entry.text} → ${entry.href}` : `${n}. ${entry.text} (button)`;
  });
  if (entries.length > MAX_LINKS) {
    lines.push(`… ${entries.length - MAX_LINKS} more not shown`);
  }
  return lines.join('\n');
}

async function pageSummary(page) {
  const url = page.url();
  const title = await page.title();
  return `URL: ${url}\nTitle: ${title}`;
}

async function pageText(page) {
  return page.evaluate(() => {
    const outline = [...document.querySelectorAll('h1, h2, h3')]
      .filter((el) => el.getBoundingClientRect().width > 0 || el.getBoundingClientRect().height > 0)
      .map((el) => `  ${el.tagName.toLowerCase()}: ${(el.innerText || '').replace(/\s+/g, ' ').trim()}`)
      .filter(Boolean);
    const body = (document.body?.innerText || '').split('\n').map((l) => l.trim()).filter(Boolean);
    return { outline, body };
  });
}

function normalizeOpenUrl(raw) {
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new UsageError(`not a valid URL: ${raw}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new UsageError(`only http/https URLs are supported: ${raw}`);
  }
  return parsed.href;
}

async function run({ cmd, arg }) {
  const state = loadState();
  const argvText = [cmd, arg].filter(Boolean).join(' ');

  const finish = (url, out, exitCode = 0) => {
    if (url !== state.url) state.reveal = [];
    state.url = url;
    state.step += 1;
    saveState(state);
    appendLog({ step: state.step, cmd: argvText, url, ts: new Date().toISOString() });
    if (out) process.stdout.write(`${out}\n`);
    process.exit(exitCode);
  };

  const fail = (message, exitCode = 1) => {
    appendLog({ step: state.step + 1, cmd: argvText, url: state.url ?? '', ts: new Date().toISOString(), error: message });
    process.stderr.write(`${message}\n`);
    process.exit(exitCode);
  };

  if (cmd === 'check') {
    // Preflight for run.sh: no session, no log line, no step.
    const browser = await startBrowser();
    const version = browser.version();
    await browser.close();
    process.stdout.write(`Chromium ready (${version})\n`);
    process.exit(0);
    return;
  }

  if (cmd === 'where') {
    if (!state.url) fail('no page open — run: browse open <url>');
    // where is free: it reports the budget used so far without consuming one.
    appendLog({ step: state.step, cmd: argvText, url: state.url, ts: new Date().toISOString() });
    process.stdout.write(`URL: ${state.url}\nstep ${state.step}\n`);
    process.exit(0);
    return;
  }

  if (cmd === 'open') {
    if (!arg) throw new UsageError('open needs a URL — usage: browse open <url>');
    const url = normalizeOpenUrl(arg);
    const { browser, page } = await launch();
    try {
      await goto(page, url);
      state.history = [...state.history, state.url].filter(Boolean).slice(-HISTORY_CAP);
      state.reveal = [];
      finish(page.url(), `${await pageSummary(page)}\n\nnext: browse text · browse links · browse find <text>`);
    } finally {
      await browser.close();
    }
    return;
  }

  if (!state.url) fail(`no page open — run: browse open <url> (state file: ${STATE_FILE})`);

  if (cmd === 'back') {
    const previous = state.history[state.history.length - 1];
    if (!previous) fail('no earlier page to go back to');
    const { browser, page } = await launch();
    try {
      await goto(page, previous);
      state.history = state.history.slice(0, -1);
      state.reveal = [];
      finish(page.url(), `${await pageSummary(page)}\n\nnext: browse text · browse links · browse find <text>`);
    } finally {
      await browser.close();
    }
    return;
  }

  const { browser, context, page } = await launch();
  try {
    await goto(page, state.url);
    await replayReveals(page, state.reveal);

    if (cmd === 'text') {
      const { outline, body } = await pageText(page);
      const lines = [
        await pageSummary(page),
        '',
        'Outline:',
        ...(outline.length ? outline : ['  (none)']),
        '',
        `Text (first ${MAX_TEXT_LINES} lines):`,
        ...body.slice(0, MAX_TEXT_LINES),
      ];
      if (body.length > MAX_TEXT_LINES) lines.push(`… ${body.length - MAX_TEXT_LINES} more lines not shown`);
      finish(page.url(), lines.join('\n'));
      return;
    }

    if (cmd === 'links') {
      const entries = await collectEntries(page);
      const header = entries.length
        ? `${entries.length} visible link(s)/button(s):`
        : 'no visible links or buttons on this page';
      finish(page.url(), `${header}\n${formatLinks(entries)}`);
      return;
    }

    if (cmd === 'click') {
      if (!arg) throw new UsageError('click needs a number or text — usage: browse click <n|text>');
      const entries = await collectEntries(page);
      const entry = matchEntry(entries, arg);
      if (!entry) {
        fail(
          /^\d+$/.test(arg)
            ? `no link or button numbered ${arg} on this page (${entries.length} visible) — run: browse links`
            : `no link or button matching "${arg}" on this page (${entries.length} visible) — run: browse links`,
        );
      }
      const currentUrl = page.url();
      // Every waiter gets its handler now: a waiter left unhandled rejects
      // when the browser closes and would crash the process.
      const popupPromise = context.waitForEvent('page', { timeout: NAVIGATION_GRACE_MS }).catch(() => null);
      const navigationPromise = page
        .waitForURL((u) => u.href !== currentUrl, { waitUntil: 'commit', timeout: NAVIGATION_GRACE_MS })
        .then(() => true)
        .catch(() => false);
      try {
        await page.locator(`[data-browse-id="${entry.id}"]`).click({ timeout: 5000 });
      } catch (err) {
        const reason = String(err.message || err).split('\n')[0];
        fail(`click on "${entry.text}" failed: ${reason}\nstill on ${state.url} — run: browse links`);
      }
      const outcome = await Promise.race([
        navigationPromise.then((navigated) => (navigated ? 'navigated' : null)),
        popupPromise.then((popup) => (popup ? popup : null)),
      ]).then(async (first) => first ?? (await navigationPromise ? 'navigated' : await popupPromise));

      if (outcome === 'navigated') {
        await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
        await settle(page);
        state.history = [...state.history, state.url].filter(Boolean).slice(-HISTORY_CAP);
        finish(page.url(), `${await pageSummary(page)}\n\nnext: browse text · browse links · browse back`);
        return;
      }
      if (outcome) {
        await outcome.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
        await settle(outcome);
        state.history = [...state.history, state.url].filter(Boolean).slice(-HISTORY_CAP);
        finish(outcome.url(), `${await pageSummary(outcome)}\n(opened a new tab)\n\nnext: browse text · browse links · browse back`);
        return;
      }

      // No navigation: an in-page action such as a dropdown menu. Report what
      // became visible and remember the click so the next command sees it.
      await settle(page);
      const before = new Set(entries.map(entryKey));
      const appeared = (await collectEntries(page)).filter((e) => !before.has(entryKey(e)));
      state.reveal = [...state.reveal, entry.text];
      const lines = [
        `no navigation: clicked "${entry.text}" on ${state.url}`,
        appeared.length ? `${appeared.length} newly visible link(s)/button(s):` : '(nothing new became visible)',
      ];
      if (appeared.length) lines.push(formatLinks(appeared));
      lines.push('', 'next: browse click <text> · browse links');
      finish(state.url, lines.join('\n'));
      return;
    }

    if (cmd === 'find') {
      if (!arg) throw new UsageError('find needs text — usage: browse find <text>');
      const body = (await pageText(page)).body;
      const needle = arg.toLowerCase();
      const matches = body.filter((line) => line.toLowerCase().includes(needle)).slice(0, 20);
      if (!matches.length) {
        // A miss is a result, not a failure: exit 1 signals "not on this page".
        finish(page.url(), `not on this page: "${arg}"`, 1);
        return;
      }
      finish(page.url(), `found "${arg}" on this page:\n${matches.join('\n')}`);
      return;
    }

    throw new UsageError(`unknown command: ${cmd}`);
  } finally {
    await browser.close();
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const arg = rest.join(' ');

if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
  process.stdout.write(`${USAGE}\n`);
  process.exit(cmd ? 0 : 1);
}

run({ cmd, arg }).catch((err) => {
  if (err instanceof SetupError) {
    process.stderr.write(`browse setup: ${err.message}\n`);
    process.exit(SETUP_EXIT);
  }
  if (err instanceof UsageError) {
    process.stderr.write(`${err.message}\n\n${USAGE}\n`);
    process.exit(1);
  }
  process.stderr.write(`browse failed: ${err.message}\n`);
  process.exit(1);
});
