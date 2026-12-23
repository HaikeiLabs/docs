import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../content/', import.meta.url);
const connectorsDir = new URL('kei/connectors/', root);
const wideDirs = [new URL('agentware/', root), new URL('kei/guides/', root)];

async function markdownFiles(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      if (entry.isDirectory()) return markdownFiles(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`);
      if (!entry.name.endsWith('.md')) return [];
      return [{ label: `${prefix}${entry.name}`, url: new URL(entry.name, dir) }];
    }),
  );
  return files.flat();
}

const linesOf = async (file) => ({
  label: file.label,
  lines: (await readFile(file.url, 'utf8')).split('\n'),
});

// Backticked names such as `kei-proxy` must match the same way as plain text.
const plain = (line) => line.replace(/`/g, '');

// Connectors never route data through a proxy: after Kei allows a call, the
// agent talks to the data source itself, so provider payloads and results
// never pass through kei-proxy or Kei. Mentions of kei-proxy stay correct
// when they describe authorization, credential release, the OAuth consent
// flow, or sign-in, and a deny line may say data never passes through.
// "through ... proxy authorize" is the decision request, not a data path.
const THROUGH_PROXY = /\bthrough\s+(?:(?:kei's|the|a|an|its|our|your|authorized|approved)\s+)*(?:kei[-\s])?proxy\b(?!\s+authorize\b)/i;
const THROUGH_KEI = /\bthrough\s+kei\b/i;
const ALLOWED_LINE = /\bnever\b|consent|sign in|sign-in/i;

// Connector status (owner decision, 2026-12-14): connectors are shipped
// behind a feature flag and are not generally available yet. No connector
// page may promise a future kei CLI release or call a connector live.
const STATUS_PATTERNS = [/next kei CLI release/i, /\blive in\b/i];

test('connector pages do not promise a future release or call connectors live', async () => {
  for (const file of await markdownFiles(connectorsDir)) {
    const { label, lines } = await linesOf(file);
    for (const [index, line] of lines.entries()) {
      for (const pattern of STATUS_PATTERNS) {
        assert.doesNotMatch(
          line,
          pattern,
          `${label}:${index + 1} states stale connector status: ${line.trim()}`,
        );
      }
    }
  }
});

test('connector pages never route data through kei-proxy or Kei', async () => {
  for (const file of await markdownFiles(connectorsDir)) {
    const { label, lines } = await linesOf(file);
    for (const [index, line] of lines.entries()) {
      if (!ALLOWED_LINE.test(line)) {
        assert.doesNotMatch(
          plain(line),
          THROUGH_PROXY,
          `${label}:${index + 1} routes data through a proxy; the agent calls the data source itself: ${line.trim()}`,
        );
      }
      if (THROUGH_KEI.test(plain(line))) {
        assert.match(
          line,
          ALLOWED_LINE,
          `${label}:${index + 1} routes data through Kei; only denials, consent and sign-in may say "through Kei": ${line.trim()}`,
        );
      }
    }
  }
});

test('agentware and guides pages never route data through a proxy', async () => {
  for (const dir of wideDirs) {
    for (const file of await markdownFiles(dir)) {
      const { label, lines } = await linesOf(file);
      for (const [index, line] of lines.entries()) {
        if (ALLOWED_LINE.test(line)) continue;
        assert.doesNotMatch(
          plain(line),
          THROUGH_PROXY,
          `${label}:${index + 1} routes data through a proxy; the agent calls the provider itself: ${line.trim()}`,
        );
      }
    }
  }
});

// The one consistent status note, on every page that states connector status.
const STATUS_PAGES = [
  'kei/connectors/connectors.md',
  'kei/connectors/connectors-explained.md',
  'kei/connectors/connector-catalog.md',
  'kei/connectors/create-a-connector.md',
  'kei/connectors/http-api-connectors.md',
  'kei/connectors/database-connectors.md',
  'kei/connectors/database-catalog.md',
  'kei/connectors/create-a-database-connector.md',
  'kei/connectors/deliver-a-connection-string.md',
  'agentware/guides/why-mcp-and-a-shell-are-hard-to-limit.md',
  'agentware/reference/connector-deny-hints.md',
];

const CALLOUT = /shipped behind a feature flag and are not generally available yet/;

test('every status page carries the feature-flag note', async () => {
  for (const relative of STATUS_PAGES) {
    const source = await readFile(new URL(relative, root), 'utf8');
    assert.match(source, CALLOUT, `${relative} must carry the feature-flag status note`);
  }
});

// Connectors shipped behind a feature flag (owner decision, 2026-12-14):
// every connector. The catalog marks them behind a feature flag instead of
// usable today or not usable today.
const SHIPPED_ROWS = [
  ['connectors-with-contracts.md', 'GitHub'],
  ['connectors-with-contracts.md', 'Linear'],
  ['connectors-with-contracts.md', 'Generic HTTP API'],
  ['connectors-without-contracts.md', 'Google Drive'],
  ['connectors-without-contracts.md', 'Gmail'],
  ['connectors-without-contracts.md', 'Generic MCP server'],
  ['connectors-without-contracts.md', 'Notion'],
  ['database-catalog.md', 'Postgres'],
  ['database-catalog.md', 'Supabase'],
  ['database-catalog.md', 'MySQL'],
  ['database-catalog.md', 'Microsoft SQL Server'],
];

test('the catalog marks shipped connectors as behind a feature flag', async () => {
  for (const [file, name] of SHIPPED_ROWS) {
    const source = await readFile(new URL(`kei/connectors/${file}`, root), 'utf8');
    const row = source.split('\n').find((line) => line.startsWith(`| ${name} `));
    assert.ok(row, `missing ${name} row in ${file}`);
    assert.match(row, /Behind a feature flag/, `${name} must be marked behind a feature flag`);
  }
});

// The agent sends the HTTP API credential itself: the runtime never places or
// forwards it (review 2026-12-14).
test('the HTTP API page makes the agent the caller of the request', async () => {
  const source = await readFile(new URL('kei/connectors/http-api-connectors.md', root), 'utf8');
  assert.match(source, /Header the agent sends the API key in/);
  assert.doesNotMatch(source, /runtime places/);
  assert.match(source, /kei-proxy` releases the API key, and the agent sends it as an HTTP header on each request/);
});

// Connector payloads and credentials stay in your environment, not in a
// tenant-side runtime (review 2026-12-14).
test('connectors-explained keeps payloads in your environment', async () => {
  const source = await readFile(new URL('kei/connectors/connectors-explained.md', root), 'utf8');
  assert.match(source, /Connector payloads and credentials stay in your environment/);
  assert.doesNotMatch(source, /tenant-side runtime/);
});
