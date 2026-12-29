import { expect, test } from '@playwright/test';

const definition = 'Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use: no separate router in your infrastructure.';

test('the Documentation menu opens the Kei overview', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.locator('.global-nav [data-menu="documentation"] summary').click();
  await page.locator('.global-nav').getByRole('link', { name: 'Overview', exact: true }).click();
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
    for (const name of ['Kei quickstart', 'How Kei fits your coding agent', 'Govern coding agent commands']) {
      await expect(page.locator('main').getByRole('link', { name }).first()).toBeVisible();
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    await page.screenshot({ path: `e2e/screenshots/kei-overview-${width}.png`, fullPage: true });
  });
}

for (const width of [1440, 375]) {
  test(`the docs home reaches Govern coding agent commands in one click at ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium');
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const link = page.locator('[data-path="bring"]').getByRole('link', { name: 'Limit what your agent can run' });
    await expect(link).toBeVisible();
    await page.locator('[data-path="bring"]').screenshot({ path: `e2e/screenshots/kei-limit-agent-home-${width}.png` });
    await link.click();
    await expect(page).toHaveURL(/\/kei\/policies\/govern-harness-commands$/);
    await expect(page.locator('main h1')).toHaveText('Govern coding agent commands');
  });
}

test('the Kei overview links the policy pages and the playground preset', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.goto('/kei/overview');
  const section = page.locator('main');
  await expect(section.getByRole('heading', { name: 'Limit what your agent can run' })).toBeVisible();
  await expect(section.getByRole('link', { name: 'policy playground' })).toHaveAttribute('href', 'https://playground.haikeilabs.com/policy?source=docs-kei-overview-limit-agent');
});
