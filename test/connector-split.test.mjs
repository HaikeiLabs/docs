import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { buildDocs, hiddenNavGroups } from '../scripts/build.mjs';
import { createMarkdown } from '../scripts/render.mjs';

// R32 batch 4: each long connector page became a short overview. This is every heading id the
// long page had, and the page (and section) that holds it now. '' means it is still there.
const c = '/kei/connectors/';
const sections = {
  'database-connectors': {
    'what-you-get': `${c}database-connector-details`,
    'before-you-start': `${c}prepare-a-database#before-you-start`,
    '1-create-a-read-only-role': `${c}prepare-a-database#create-a-read-only-role`,
    postgres: `${c}connect-postgres`,
    supabase: `${c}connect-supabase`,
    mysql: `${c}connect-mysql`,
    'microsoft-sql-server': `${c}connect-sql-server`,
    '2-build-the-connection-string': `${c}build-a-connection-string`,
    '3-choose-where-the-connection-string-lives': `${c}store-a-connection-string`,
    '4-create-the-connector': `${c}create-a-database-connector`,
    'with-the-cli': `${c}create-a-database-connector`,
    'in-the-console': `${c}add-a-database-in-the-console`,
    'check-it-is-active': `${c}check-a-database-connector`,
    '5-grant-queryrun-to-a-group': `${c}grant-a-database`,
    'if-your-harness-queries-through-its-own-tool': `${c}grant-a-database-to-an-agent-tool`,
    'edit-or-rotate': `${c}rotate-a-database-connector`,
    'what-the-harness-does': `${c}how-agents-query-a-database`,
    'snowflake-preview': `${c}connect-snowflake`,
    'create-the-service-user-role-and-warehouse': `${c}create-snowflake-access`,
    'what-the-harness-needs': `${c}snowflake-agent-inputs`,
    'learn-more': '',
  },
  'grant-a-connector': {
    prerequisites: '',
    '1-create-the-connector': `${c}create-a-connector`,
    'with-the-cli': `${c}create-a-connector`,
    'in-the-console': `${c}add-a-connector-in-the-console`,
    '2-set-the-credential': `${c}connect-your-own-account`,
    'oauth-per-user': `${c}connect-your-own-account`,
    'opaque-reference-connectors-httpapi-skillsrepo': `${c}set-a-shared-credential#secret-references`,
    'shared-oauth-connectors': `${c}set-a-shared-credential#shared-oauth`,
    '3-test-the-connector': `${c}test-a-connector`,
    '4-grant-access-with-a-policy': `${c}allow-or-deny-a-connector`,
    'name-the-connector-when-you-grant-a-harness-tool': `${c}name-the-connector-on-a-grant`,
    'check-it-worked': `${c}check-connector-access`,
    'with-the-cli-1': `${c}name-the-connector-with-the-cli`,
    'in-the-console-1': `${c}name-the-connector-in-the-console`,
    'known-limitation-time-bound-access-grants': `${c}name-the-connector-on-a-grant#known-limitation-time-bound-access-grants`,
    'best-practices': `${c}test-a-connector#best-practices`,
    'learn-more': '',
  },
  connectors: {
    'add-connect-and-grant-access': '',
    linear: `${c}connect-linear`,
    'per-user-connection': `${c}connect-a-connector-account#per-user-connection`,
    'custom-mcp-servers': `${c}mcp-connectors#custom-mcp-server-fields`,
    'credential-store-scope': `${c}set-a-shared-credential#credential-store-scope`,
    'google-drive-setup': `${c}connect-google-drive`,
    'who-writes': `${c}connect-google-drive#who-writes`,
    'set-up-drive-for-your-own-account': `${c}google-cloud-for-drive`,
    'quota-project-and-403-errors': `${c}google-drive-local-tools#quota-project-and-403-errors`,
    'find-a-google-shared-drive-id': `${c}find-a-shared-drive-id`,
  },
  'connectors-explained': {
    'how-connectors-work': '',
    'operation-contracts': `${c}operation-contracts`,
    'connector-kinds': `${c}native-connectors`,
    'native-connectors': `${c}native-connectors`,
    'httpapi-generic-rest-api': `${c}http-api-connectors`,
    'mcp-connectors': `${c}mcp-connectors`,
    'connector-identity-and-labels': `${c}connector-names-and-labels`,
    credentials: `${c}connector-credentials`,
    'who-writes': `${c}operation-contracts#who-writes`,
    'learn-more': '',
  },
  'connector-catalog': {
    'connectors-with-operation-contracts': `${c}connectors-with-contracts`,
    'connectors-without-operation-contracts': `${c}connectors-without-contracts`,
  },
  'connector-auth': {
    'sso-reuse': `${c}connector-sso-and-oauth#sso-reuse`,
    oauth: `${c}connector-sso-and-oauth#oauth`,
    'secret-references': `${c}connector-secret-references`,
    'token-exchange': `${c}planned-connector-auth#token-exchange`,
    'service-principal-keys': `${c}planned-connector-auth#service-principal-keys`,
    saml: `${c}planned-connector-auth#saml`,
    'where-each-credential-lives': `${c}where-connector-credentials-live`,
    'which-connectors-use-which-model': `${c}auth-model-by-connector`,
  },
};

let outputDir;
let manifest;
before(async () => {
  outputDir = await mkdtemp(path.join(os.tmpdir(), 'haikei-docs-connectors-'));
  await buildDocs({ outputDir });
  manifest = JSON.parse(await readFile(path.join(outputDir, 'index.json'), 'utf8'));
});
after(() => rm(outputDir, { recursive: true, force: true }));
const built = (file) => readFile(path.join(outputDir, file), 'utf8');
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);

test('a link followed by {#old-id} keeps the old anchor and names its new page', () => {
  const html = createMarkdown().render('- [Postgres](/a/postgres#role) {#postgres}{#pg}: the role\n', {});
  assert.match(html, /<li><span id="postgres" data-moved="\/a\/postgres#role"><\/span><span id="pg" data-moved="\/a\/postgres#role"><\/span><a href="\/a\/postgres#role">Postgres<\/a>: the role/);
  assert.equal(html.match(/<script>/g).length, 1);
  assert.doesNotMatch(createMarkdown().render('## Title {#id}\n\n[a](/b) and `{#c}`\n', {}), /data-moved|<script>/);
});

for (const [page, fragments] of Object.entries(sections)) {
  test(`every old section link on ${page} reaches its new page`, async () => {
    const html = await built(`kei/connectors/${page}.html`);
    const all = ids(html);
    assert.deepEqual(all.filter((id, at) => all.indexOf(id) !== at), [], 'no id is used twice');
    for (const [id, target] of Object.entries(fragments)) {
      assert.ok(all.includes(id), `${page}#${id} is still an anchor`);
      const moved = html.match(new RegExp(`<span id="${id}" data-moved="([^"]+)"`))?.[1] ?? '';
      assert.equal(moved, target, `${page}#${id}`);
      if (!target) continue;
      const [pathname, hash] = target.split('#');
      const targetHtml = await built(`${pathname.slice(1)}.html`);
      if (hash) assert.ok(ids(targetHtml).includes(hash), `${target} has that section`);
    }
  });
}

test('the old connector addresses stay: none of them redirects', async () => {
  const rules = (await built('_redirects')).split('\n').map((line) => line.split(/\s+/)[0]);
  for (const page of Object.keys(sections)) assert.ok(!rules.some((from) => from.startsWith(`${c}${page}`)), page);
});

// While Connect data is hidden, its pages open at their addresses and are listed nowhere.
test('every connector page is built, is listed only when Connect data shows, has a Markdown copy, and links back', async () => {
  const listed = !hiddenNavGroups.has('Connect data');
  const pages = (await readdir(path.join(outputDir, c))).filter((name) => name.endsWith('.html')).map((name) => `${c}${name.replace(/\.html$/, '')}`);
  const children = new Set(Object.values(sections).flatMap((map) => Object.values(map)).filter(Boolean).map((target) => target.split('#')[0]));
  const [sitemap, llms] = [await built('sitemap.xml'), await built('llms.txt')];
  for (const child of children) assert.ok(pages.includes(child), `${child} is built`);
  const overviews = Object.keys(sections).map((page) => `${c}${page}`);
  const links = async (pathname) => [...(await built(`${pathname.slice(1)}.md`)).matchAll(/\]\((\/kei\/connectors\/[\w-]+)/g)].map((match) => match[1]);
  const direct = new Set((await Promise.all(overviews.map(links))).flat());
  const near = new Set([...direct, ...(await Promise.all([...direct].map(links))).flat()]);
  for (const pathname of pages) {
    assert.equal(manifest.some((entry) => entry.path === pathname), listed, `${pathname} in index.json`);
    assert.equal(sitemap.includes(`<loc>https://docs.haikeilabs.com${pathname}</loc>`), listed, `${pathname} in sitemap.xml`);
    assert.equal(llms.includes(`https://docs.haikeilabs.com${pathname}.md`), listed, `${pathname}.md in llms.txt`);
    const markdown = await built(`${pathname.slice(1)}.md`);
    if (overviews.includes(pathname)) continue;
    // The first paragraph after the title gives one line of context and the way back.
    const opening = markdown.replace(/^---[\s\S]*?\n---\n/, '').trim().split(/\n\n/)[1];
    assert.ok(overviews.some((overview) => opening.includes(`](${overview})`)), `${pathname} opens with a link to its overview`);
    assert.ok(near.has(pathname), `${pathname} is within two clicks of an overview`);
  }
});
