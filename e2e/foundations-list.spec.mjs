import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('Foundations lessons expose numbered course navigation', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const id of ['tool-call', 'schema', 'api', 'tags', 'reasoning', 'mcp']) {
    await page.goto(`/agentware/course/${id}/`);
    await page.screenshot({ path: `e2e/screenshots/foundations-${id}-1440.png`, fullPage: true });
  }
  const list = page.locator('.course-outline ol').first();
  expect(await list.evaluate(el => getComputedStyle(el).listStyleType)).not.toBe('none');
  await expect(list.locator('li').first()).toContainText('What is a tool call?');
  await expect(page.locator('.course-outline ol')).toHaveCount(3);
  expect(await page.locator('.course-outline ol').evaluateAll(lists => lists.map(list => list.start))).toEqual([1, 7, 8]);
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto('/agentware/course/tool-call/');
  await page.screenshot({ path: 'e2e/screenshots/foundations-tool-call-375.png', fullPage: true });
});
