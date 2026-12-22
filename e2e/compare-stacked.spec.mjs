import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('stacked compare screenshots (B14)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1100 });
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
    await page.goto('/agentware/course/api/compare-the-formats/');
    const widget = page.locator('[data-widget="compare"]').first();
    await expect(widget.locator('.compare-pane')).toHaveCount(2);
    await widget.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `e2e/screenshots/compare-stacked-${theme}-1440.png` });
  }
});
