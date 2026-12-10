import { expect, test } from '@playwright/test';

const definition = 'Kei adds guardrails, tool-call policies, model routing and audit logs inside the harness you already use: no separate router in your infrastructure.';

test('the Kei top-nav link opens the Kei overview', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.locator('.global-nav').getByRole('link', { name: 'Kei', exact: true }).click();
  await expect(page).toHaveURL(/\/kei\/overview$/);
  await expect(page.locator('main h1')).toHaveText('What is Kei');
  await expect(page.locator('main')).toContainText(definition);
});

for (const width of [1440, 375]) {
  test(`Kei overview is the first Kei sidebar entry at ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium');
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/kei/overview');
    const tree = page.locator('[data-nav-tree="kei"]');
    await expect(tree.locator('a').first()).toHaveAttribute('href', '/kei/overview');
    for (const name of ['Kei quickstart', 'How Kei fits your harness', 'Govern harness commands']) {
      await expect(page.locator('main').getByRole('link', { name })).toBeVisible();
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    await page.screenshot({ path: `e2e/screenshots/kei-overview-${width}.png`, fullPage: true });
  });
}
