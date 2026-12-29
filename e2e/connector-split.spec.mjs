import { expect, test } from '@playwright/test';
import { readdir } from 'node:fs/promises';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'connector pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;

test('every connector page fits 1,350 px at 1440x900', async ({ page }) => {
  test.setTimeout(120_000);
  // From the source files: index.json leaves these pages out while Connect data is hidden.
  const pages = (await readdir('content/kei/connectors')).map((name) => ({ path: `/kei/connectors/${name.replace(/\.md$/, '')}` }));
  expect(pages.length).toBeGreaterThan(6);
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const { path } of pages) {
    await page.goto(path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.querySelector('main').scrollHeight);
    if (height > maxHeight) tall.push(`${path} ${height}`);
  }
  expect(tall).toEqual([]);
});

for (const [from, to] of [
  ['/kei/connectors/database-connectors#postgres', '/kei/connectors/connect-postgres'],
  ['/kei/connectors/database-connectors#2-build-the-connection-string', '/kei/connectors/build-a-connection-string'],
  ['/kei/connectors/grant-a-connector#name-the-connector-when-you-grant-a-harness-tool', '/kei/connectors/name-the-connector-on-a-grant'],
  ['/kei/connectors/connectors#custom-mcp-servers', '/kei/connectors/mcp-connectors#custom-mcp-server-fields'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}

test('an old fragment also moves when the overview is already open, and Back still works', async ({ page }) => {
  await page.goto('/kei/overview');
  await page.goto('/kei/connectors/database-connectors');
  await page.evaluate(() => { location.hash = 'mysql'; });
  await expect(page).toHaveURL(/\/connect-mysql$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/database-connectors$/);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('an old fragment lands on the link to its new page', async ({ page }) => {
    await page.goto('/kei/connectors/database-connectors#snowflake-preview');
    await expect(page.locator('#snowflake-preview + a')).toHaveAttribute('href', '/kei/connectors/connect-snowflake');
  });
});
