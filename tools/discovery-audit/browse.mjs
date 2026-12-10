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

import { chromium } from '@playwright/test';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const STATE_FILE = path.resolve(process.env.BROWSE_STATE || '.browse-state.json');
const AUDIT_LOG = path.resolve(process.env.AUDIT_LOG || 'audit-log.jsonl');
const VIEWPORT = { width: 1440, height: 900 };
const MAX_LINKS = 80;
const MAX_TEXT_LINES = 60;
const HISTORY_CAP = 50;

const USAGE = `browse — one-step headless browser for discovery audits

Usage: node browse.mjs <command> [args]

Commands:
  open <url>     navigate to a URL (http/https) and print the page summary
  text           title, h1-h3 outline and the first ${MAX_TEXT_LINES} lines of visible text
  links          numbered visible links and buttons (max ${MAX_LINKS})
  click <n|text> follow link/button number n, or match text (case-insensitive)
  back           go back to the previous page
  find <text>    does the page contain the text; prints matching lines
  where          current URL and step count

Env:
  BROWSE_STATE   state file (default ./.browse-state.json)
  AUDIT_LOG      JSONL step log (default ./audit-log.jsonl)`;

class UsageError extends Error {}

function loadState() {
  if (!existsSync(STATE_FILE)) return { url: null, history: [], step: 0 };
  try {
    const parsed = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    return {
      url: typeof parsed.url === 'string' ? parsed.url : null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      step: Number.isInteger(parsed.step) ? parsed.step : 0,
    };
  } catch {
    return { url: null, history: [], step: 0 };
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

async function launch() {
  const browser = await chromium.launch({ headless: true });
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
// visible <a href> and <button> elements in DOM order. rawIndex is the
// element's index among ALL a[href]/button elements so a later invocation can
// resolve the same element with page.locator(...).nth(rawIndex).
async function collectEntries(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.visibility !== 'hidden' &&
        style.display !== 'none'
      );
    };
    const textOf = (el) =>
      (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const out = [];
    document.querySelectorAll('a[href], button').forEach((el, rawIndex) => {
      if (!visible(el)) return;
      const text = textOf(el);
      if (!text) return;
      out.push({
        rawIndex,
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

function formatLinks(entries) {
  const lines = entries.slice(0, MAX_LINKS).map((entry, i) =>
    entry.kind === 'link'
      ? `${i + 1}. ${entry.text} → ${entry.href}`
      : `${i + 1}. ${entry.text} (button)`,
  );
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
      finish(page.url(), `${await pageSummary(page)}\n\nnext: browse text · browse links · browse find <text>`);
    } finally {
      await browser.close();
    }
    return;
  }

  const { browser, context, page } = await launch();
  try {
    await goto(page, state.url);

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
      let entry;
      if (/^\d+$/.test(arg)) {
        entry = entries[Number(arg) - 1];
        if (!entry) {
          fail(
            `no link or button numbered ${arg} on this page (${entries.length} visible) — run: browse links`,
          );
        }
      } else {
        const needle = arg.toLowerCase();
        entry =
          entries.find((e) => e.text.toLowerCase() === needle) ??
          entries.find((e) => e.text.toLowerCase().includes(needle));
        if (!entry) {
          fail(`no link or button matching "${arg}" on this page (${entries.length} visible) — run: browse links`);
        }
      }
      const currentUrl = page.url();
      const popupPromise = context.waitForEvent('page', { timeout: 15000 });
      const navigation = page
        .waitForURL((u) => u.href !== currentUrl, { waitUntil: 'load', timeout: 15000 })
        .catch(() => null);
      await page.locator('a[href], button').nth(entry.rawIndex).click({ timeout: 5000 });
      await navigation;
      await settle(page);
      // A click on a target=_blank link opens a popup around click time; give
      // it a short grace period instead of paying a fixed timeout every step.
      const popup = await Promise.race([
        popupPromise.catch(() => null),
        new Promise((resolve) => setTimeout(() => resolve(null), 750)),
      ]);
      const active = popup ?? page;
      if (popup) await settle(popup);
      state.history = [...state.history, state.url].filter(Boolean).slice(-HISTORY_CAP);
      const location = active === page ? '' : `\n(opened a new tab)`;
      finish(active.url(), `${await pageSummary(active)}${location}\n\nnext: browse text · browse links · browse back`);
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
  if (err instanceof UsageError) {
    process.stderr.write(`${err.message}\n\n${USAGE}\n`);
    process.exit(1);
  }
  process.stderr.write(`browse failed: ${err.message}\n`);
  process.exit(1);
});
