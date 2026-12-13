import { expect, test } from '@playwright/test';

// R32 batch 1: long reference tables sit in a closed native disclosure.
const tables = [
  ['/kei/reference/kei-vs-opa-cedar-gateways-sandboxes', 'kei-opa-cedar-comparison', 'Coding-agent support'],
  ['/kei/reference/deterministic-guardrails', 'decision-model-comparison', 'Conflict resolution'],
  ['/kei/runtime/secret-manager', 'credential-sync-errors', 'unresolved_connector_ids'],
];

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built site rather than fixture content');
});

for (const [url, id, text] of tables) {
  test(`${url}: the reference table opens and closes from the keyboard`, async ({ page }) => {
    await page.goto(url);
    const disclosure = page.locator(`details#${id}`);
    const summary = disclosure.locator('summary');
    const table = disclosure.locator('table');
    await expect(summary).toBeVisible();
    await expect(table).toBeHidden();
    // Closed content stays in the page for search engines and find in page.
    expect(await table.textContent()).toContain(text);
    await summary.focus();
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(table).toBeVisible();
    await page.keyboard.press('Space');
    await expect(table).toBeHidden();
  });

  test(`${url}#${id} opens the reference table`, async ({ page }) => {
    await page.goto(`${url}#${id}`);
    await expect(page.locator(`#${id} table`)).toBeVisible();
    await expect(page.locator(`#${id} summary`)).toBeInViewport();
  });
}

test('a link to the table, or to something inside it, opens it on the same page', async ({ page }) => {
  const [url, id] = tables[0];
  await page.goto(url);
  const disclosure = page.locator(`#${id}`);
  await page.evaluate(hash => { location.hash = hash; }, id);
  await expect(disclosure).toHaveAttribute('open', '');

  await page.goto(url);
  await disclosure.locator('tr').last().evaluate(row => { row.id = 'inner-row'; });
  await page.evaluate(() => { location.hash = 'inner-row'; });
  await expect(disclosure).toHaveAttribute('open', '');
  await expect(page.locator('#inner-row')).toBeInViewport();
});

test('an open reference table fits a phone and scrolls inside its box', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [url, id] of tables) {
    await page.goto(`${url}#${id}`);
    await expect(page.locator(`#${id} table`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(375);
  }
});
