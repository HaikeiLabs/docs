import { test, expect } from '@playwright/test';

test('lesson one gives its explanation and code room to read', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/agentware/course/tool-call/');
    const step = page.locator('.course-step').first();
    const textBox = await step.locator('.course-step-text').boundingBox();
    const codeBox = await step.locator('.code-block').boundingBox();
    expect(codeBox.y).toBeGreaterThan(textBox.y + textBox.height - 1);
    expect(textBox.width).toBeGreaterThan(width === 1440 ? 500 : 250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `e2e/screenshots/lesson-layout-after-${width}.png`, fullPage: true });
  }
});
