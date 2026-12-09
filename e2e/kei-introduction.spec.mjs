import { test, expect } from '@playwright/test';

test('Kei introduction appears on Build and learning pages', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, url] of [['build', '/agentware/build/overview'], ['hub', '/agentware/course/'], ['lesson', '/agentware/course/tool-call/']]) {
      await page.goto(url);
      const intro = page.locator('.kei-introduction');
      await expect(intro).toBeVisible();
      await expect(intro.getByRole('link', { name: 'How Kei fits your harness' })).toHaveAttribute('href', '/guides/how-kei-fits-your-harness/');
      await page.screenshot({ path: `e2e/screenshots/kei-introduction-${name}-${width}.png` });
    }
  }
});
