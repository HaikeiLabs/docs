import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

test('Learn lists courses and guides and links to the playground', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/tutorials/');
    await expect(page.getByRole('heading', { name: 'Courses', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Guides', exact: true })).toBeVisible();
    await page.screenshot({ path: path.resolve(`e2e/screenshots/learn-index-${width}.png`) });
    const sidebar = page.locator('[data-nav-tree="learn"]');
    await expect(sidebar.getByText('Guides', { exact: true })).toBeAttached();
    await expect(sidebar.getByRole('link', { name: 'Try the Playground', includeHidden: true })).toHaveAttribute('href', /https:\/\/playground\.haikeilabs\.com\//);
  }
});
