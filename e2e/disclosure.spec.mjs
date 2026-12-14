import { expect, test } from '@playwright/test';

// R32 batch 1: long reference tables sit in a closed native disclosure.
const tables = [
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

test('the focus ring of an overflowing table is drawn inside its clipped box', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const [url, id] = tables[0];
  await page.goto(`${url}#${id}`);
  const table = page.locator(`#${id} table`);
  expect(await table.evaluate(node => node.scrollWidth > node.clientWidth), 'the table overflows').toBe(true);
  await page.locator(`#${id} summary`).focus();
  await page.keyboard.press('Tab');
  await expect(table).toBeFocused();
  const ring = await table.evaluate(node => [getComputedStyle(node).outlineStyle, getComputedStyle(node).outlineWidth, getComputedStyle(node).outlineOffset]);
  expect(ring).toEqual(['solid', '2px', '-2px']);
});

test('screenshots: a reference table closed and open in both themes', async ({ page }) => {
  const [url, id] = tables[0];
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('haikei-theme', new URLSearchParams(location.search).get('theme')));
  for (const theme of ['light', 'dark']) {
    await page.goto(`${url}?theme=${theme}`);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const disclosure = page.locator(`#${id}`);
    await disclosure.screenshot({ path: `e2e/screenshots/disclosure-closed-${theme}-1440.png` });
    await disclosure.locator('summary').click();
    await page.mouse.move(0, 0);
    await expect(disclosure.locator('table')).toBeVisible();
    await disclosure.screenshot({ path: `e2e/screenshots/disclosure-open-${theme}-1440.png` });
  }
});
