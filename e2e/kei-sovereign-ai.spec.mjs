import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const pages = [
  { name: 'sovereignty-posture', route: '/kei/reference/sovereignty-posture' },
  { name: 'model-profiles', route: '/kei/runtime/model-profiles' },
];

for (const entry of pages) {
  test(`${entry.name} renders at desktop and mobile widths`, async ({ page }) => {
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(entry.route);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
      await expect(page.locator('body')).not.toHaveCSS('overflow-x', 'scroll');
      await mkdir('e2e/screenshots', { recursive: true });
      await page.screenshot({
        path: path.resolve(`e2e/screenshots/kei-${entry.name}-${width}.png`),
        fullPage: true,
      });
    }
  });
}
