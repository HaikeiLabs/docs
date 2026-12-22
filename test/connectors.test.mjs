import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const page = (relativePath) =>
  readFile(new URL(`../content/kei/${relativePath}`, import.meta.url), 'utf8');

// Long connector pages are split by provider and task (R32): a subject is its overview plus
// the pages that hold its sections.
const pages = async (...slugs) => (await Promise.all(slugs.map((slug) => page(`connectors/${slug}.md`)))).join('\n');
const catalog = () => pages('connector-catalog', 'connectors-with-contracts', 'database-catalog', 'connectors-without-contracts');
const auth = () => pages('connector-auth', 'connector-sso-and-oauth', 'connector-secret-references', 'planned-connector-auth', 'where-connector-credentials-live', 'auth-model-by-connector');

function tableRows(source) {
  return source
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

function dataRows(source) {
  return tableRows(source).filter(
    (row) => row[0] !== 'Connector' && !row.every((cell) => /^-+$/.test(cell)),
  );
}

function connectorRow(source, name) {
  return dataRows(source).find((row) => row[0].startsWith(name));
}

// Operations with proto contracts under proto/kei/connectors/ in
// kei-connector-contracts, keyed by the proto directory name.
const CONTRACT_OPERATIONS = {
  github: ['github.issues.get', 'github.issues.list', 'github.pulls.get', 'github.contents.put'],
  linear: ['linear.issues.get', 'linear.issues.create', 'linear.issues.search'],
  http_api: ['http_api.records.list', 'http_api.records.get'],
  database: ['database.query.run'],
};

// Connectors with a proto contract under proto/kei/connectors/.
// The database engines run database.query.run with their own dialect.
const CONTRACTED_CONNECTORS = [
  'GitHub',
  'Linear',
  'Generic HTTP API',
  'Database',
  'Postgres',
  'Supabase',
  'MySQL',
  'Microsoft SQL Server',
  'Snowflake',
  'Notion',
];

// Connectors in preview: documented, not creatable yet.
const PREVIEW = ['Snowflake'];

// Connectors shipped behind a feature flag (owner decision, 2026-12-14):
// nothing is generally available yet.
const SHIPPED_BEHIND_FLAG = [
  'GitHub',
  'Linear',
  'Generic HTTP API',
  'Google Drive',
  'Gmail',
  'Generic MCP server',
  'Notion',
  'Postgres',
  'Supabase',
  'MySQL',
  'Microsoft SQL Server',
];

// Connectors whose operation contract has not landed yet.
const PLANNED_CONTRACT_CONNECTORS = [
  'Google Drive',
  'Gmail',
  'Generic MCP',
  'Omni',
  'Power BI',
  'Google Sheets',
  'Airtable',
  'HubSpot',
  'Atlassian',
  'Sentry',
];

test('catalog links every contracted operation to its proto file', async () => {
  const source = await catalog();
  for (const [connector, operations] of Object.entries(CONTRACT_OPERATIONS)) {
    assert.match(
      source,
      new RegExp(`https://github\\.com/HaikeiLabs/kei-connector-contracts/blob/main/proto/kei/connectors/${connector}/`),
      `missing contracts link for ${connector}`,
    );
    for (const operation of operations) {
      assert.ok(source.includes(operation), `missing operation ${operation}`);
    }
  }
});

test('catalog intro defines usable today and operation contract as separate columns', async () => {
  const source = await catalog();
  assert.match(source, /"Usable today" shows/);
  assert.match(source, /"Operation contract" means/);
  assert.match(source, /kei connectors create --help/);
  assert.match(source, /proto\/kei\/connectors\//);
});

test('every catalog row states usable today and operation contract', async () => {
  const source = await catalog();
  const rows = dataRows(source);
  assert.equal(rows.length, 20, `expected 20 catalog rows, found ${rows.length}`);
  for (const row of rows) {
    assert.match(
      row.at(-2),
      /^(?:Yes|No|Preview|Behind a feature flag)$/,
      `${row[0]} must state Usable today Yes, No, Behind a feature flag, or Preview`,
    );
    assert.match(
      row.at(-1),
      /^(?:Available|Planned)$/,
      `${row[0]} must state Operation contract Available or Planned`,
    );
  }
});

test('every catalog row that is neither shipped nor preview states not usable today', async () => {
  const source = await catalog();
  for (const row of dataRows(source)) {
    if (PREVIEW.some((n) => row[0].startsWith(n))) {
      assert.equal(row.at(-2), 'Preview', `${row[0]} is in preview`);
      continue;
    }
    if (SHIPPED_BEHIND_FLAG.some((n) => row[0].startsWith(n))) {
      assert.equal(row.at(-2), 'Behind a feature flag', `${row[0]} ships behind a feature flag`);
      continue;
    }
    assert.equal(row.at(-2), 'No', `${row[0]} is not in the kei connectors create provider list yet`);
  }
});

test('operation contract is available only for connectors with protos', async () => {
  const source = await catalog();
  for (const name of CONTRACTED_CONNECTORS) {
    const row = connectorRow(source, name);
    assert.ok(row, `missing catalog row for ${name}`);
    assert.equal(row.at(-1), 'Available', `${name} has a proto contract`);
  }
  for (const name of PLANNED_CONTRACT_CONNECTORS) {
    const row = connectorRow(source, name);
    assert.ok(row, `missing catalog row for ${name}`);
    assert.equal(row.at(-1), 'Planned', `${name} has no proto contract yet`);
  }
});

test('usable today and operation contract are independent', async () => {
  const source = await catalog();
  const database = connectorRow(source, 'Database');
  assert.ok(database, 'missing catalog row for Database');
  assert.equal(database.at(-2), 'No', 'Database is not creatable with kei connectors create today');
  assert.equal(database.at(-1), 'Available', 'Database has a proto contract');
  for (const name of ['Google Drive', 'Gmail', 'Generic MCP server']) {
    const row = connectorRow(source, name);
    assert.ok(row, `missing catalog row for ${name}`);
    assert.equal(row.at(-2), 'Behind a feature flag', `${name} ships behind a feature flag`);
    assert.equal(row.at(-1), 'Planned', `${name} has no proto contract yet`);
  }
});

test('catalog records the pilot test gate', async () => {
  const source = await catalog();
  assert.match(source, /unmarshal/i);
  assert.match(source, /Go, Python, (?:and )?Rust/);
});

test('auth page documents every credential model from the matrix', async () => {
  const source = await auth();
  for (const term of [
    '`sso_reuse`',
    'tier 1',
    'tier 2',
    '`secret_ref`',
    '`opaque_ref`',
    '`KEI_SECRETS_BACKEND`',
    '`kei_token_exchange`',
    '`service_principal_key`',
    '`saml`',
  ]) {
    assert.ok(source.includes(term), `missing auth model ${term}`);
  }
  assert.match(source, /Kei policies/);
});

test('Notion uses a shared integration token once enabled and has an operation contract', async () => {
  const authRow = connectorRow(await auth(), 'Notion');
  assert.match(authRow[1], /`secret_ref` \(internal integration token\)/);
  assert.match(authRow[1], /`oauth` \(planned\)/);
  assert.equal(authRow[2], 'Shared');
  const row = connectorRow(await catalog(), 'Notion');
  assert.match(row[2], /internal integration token/);
  assert.equal(row.at(-2), 'Behind a feature flag');
  assert.equal(row.at(-1), 'Available');
});

test('auth page never publishes ticket ids or banned wording', async () => {
  const source = await auth();
  assert.doesNotMatch(source, /HAI-\d+/);
  assert.doesNotMatch(source, /guardrails?/i);
});

test('explained and contracts pages describe operation contracts', async () => {
  const explained = await pages('connectors-explained', 'operation-contracts');
  assert.match(explained, /operation contract/i);
  assert.match(explained, /proto/i);
  assert.match(explained, /decision-only/);
  assert.match(explained, /buf generates/);

  // R32: the contracts reference is an overview; operation contracts and the runtime have their own pages.
  const reference = (name) => readFile(new URL(`../content/kei/reference/${name}.md`, import.meta.url), 'utf8');
  const contracts = (await Promise.all(['contracts-vs-agentware', 'operation-contracts', 'operation-contract-versions', 'decision-only-runtime'].map(reference))).join('\n');
  assert.match(contracts, /\]\(\/kei\/reference\/operation-contracts\)/);
  assert.match(contracts, /^# Operation contracts/m);
  assert.match(contracts, /proto/i);
  assert.match(contracts, /no gRPC services/);
  assert.match(contracts, /buf breaking/);
  assert.match(contracts, /decision-only/);
});

test('database connector pages cover the four engines and the Snowflake preview', async () => {
  const overview = await page('connectors/database-connectors.md');
  const engines = ['connect-postgres', 'connect-supabase', 'connect-mysql', 'connect-sql-server', 'connect-snowflake'];
  for (const engine of engines) assert.ok(overview.includes(`](/kei/connectors/${engine})`), `missing link to ${engine}`);
  const source = [overview, await pages(...engines, 'database-connector-details', 'snowflake-agent-inputs', 'store-a-connection-string', 'create-a-database-connector', 'deliver-a-connection-string', 'how-agents-query-a-database')].join('\n');
  for (const dialect of ['DIALECT_POSTGRES', 'DIALECT_SUPABASE', 'DIALECT_MYSQL', 'DIALECT_MSSQL', 'DIALECT_SNOWFLAKE']) {
    assert.ok(source.includes(dialect), `missing dialect ${dialect}`);
  }
  assert.match(source, /Per-user database credentials are not supported yet/);
  assert.match(source, /Writes are not modeled/);
  assert.match(source, /shipped behind a feature flag and are not generally available yet/);
  for (const flag of ['--provider postgres', '--provider mysql', '--provider mssql', '--secret-file', '--credential-ref']) {
    assert.ok(source.includes(flag), `missing create flag ${flag}`);
  }
  assert.match(source, /--account-model per_user` is rejected/);
  assert.match(source, /RunQueryResponse/);
  assert.match(source, /\/kei\/runtime\/secret-manager/);
  assert.doesNotMatch(source, /HAI-\d+/);
});

test('catalog links the database setup page', async () => {
  const source = await catalog();
  assert.match(source, /\/kei\/connectors\/database-connectors/);
});

test('grant page documents naming a connector on tool grants', async () => {
  const source = await pages('name-the-connector-on-a-grant', 'name-the-connector-with-the-cli', 'name-the-connector-in-the-console');
  assert.match(source, /^# Name the connector when you grant an agent tool/m);
  assert.match(source, /connector_not_named/);
  assert.match(source, /--allow tool:get_users --connector mysql-seed/);
  assert.match(source, /--no-connector/);
  assert.match(source, /This tool will not receive connector credentials/);
  assert.match(source, /\*\*Connector\*\* picker/);
  assert.match(source, /Known limitation: time-bound access grants/);
  assert.doesNotMatch(source, /HAI-\d+/);
});

test('database, time-bound, and denial pages explain connector_not_named', async () => {
  for (const relativePath of [
    'connectors/database-denial-codes.md',
    'connectors/grant-a-database-tool-with-the-cli.md',
    'policies/time-bound-access-limits.md',
    'policies/common-denial-reasons.md',
  ]) {
    const source = await page(relativePath);
    assert.match(source, /connector_not_named/, `${relativePath} must explain connector_not_named`);
    assert.match(source, /name-the-connector-on-a-grant/, `${relativePath} must link the grant section`);
  }
  const database = await page('connectors/grant-a-database-tool-with-the-cli.md');
  assert.match(database, /--connector analytics-ro/);
  assert.doesNotMatch(database, /use an access grant with an expiry instead/);
});
