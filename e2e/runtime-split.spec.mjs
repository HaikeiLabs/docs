import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'runtime pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;

test('every runtime and workspace page fits 1,350 px at 1440x900', async ({ page, request }) => {
  test.setTimeout(120_000);
  const pages = (await (await request.get('/index.json')).json())
    .filter((entry) => /^\/kei\/(runtime\/|workspaces(\/|$)|runtime-cli-and-policies$)/.test(entry.path));
  expect(pages.length).toBeGreaterThan(20);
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
  ['/kei/workspaces#policies-do-not-show-up', '/kei/workspaces/find-missing-policies'],
  ['/kei/runtime/secret-manager#troubleshooting', '/kei/runtime/fix-credential-sync'],
  ['/kei/runtime/tenant-runtime#verify-policy-enforcement', '/kei/runtime/check-policy-enforcement'],
  ['/kei/runtime/runtime-credential#credential-leaked', '/kei/runtime/replace-the-runtime-credential'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}
