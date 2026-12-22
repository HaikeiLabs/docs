import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('lesson pager buttons render in dark mode (B5)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/agentware/course/schema/');
  const prev = page.locator('.course-pager a[rel="prev"]');
  const next = page.locator('.course-pager a[rel="next"]');
  await expect(prev).toBeVisible();
  await expect(next).toBeVisible();
  expect(await prev.evaluate(el => getComputedStyle(el).borderRadius)).toBe('9999px');
  // Two equal buttons, Previous on the left and Next on the right.
  const [left, right] = [await prev.boundingBox(), await next.boundingBox()];
  expect(Math.abs(left.width - right.width)).toBeLessThan(2);
  expect(right.x).toBeGreaterThan(left.x + left.width);
  await page.locator('.course-pager').scrollIntoViewIfNeeded();
  await page.locator('.course-pager').screenshot({ path: 'e2e/screenshots/lesson-pager-dark-1440.png' });
});
