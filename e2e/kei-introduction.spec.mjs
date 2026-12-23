import { test, expect } from '@playwright/test';

test('Kei introduction appears on guides and the agent course', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, url] of [['guide', '/kei/guides/how-kei-fits-your-harness'], ['hub', '/tutorials/build-an-agent-you-can-trust/'], ['lesson', '/tutorials/build-an-agent-you-can-trust/setup/']]) {
      await page.goto(url);
      const intro = page.locator('.kei-introduction');
      await expect(intro).toBeVisible();
      await expect(intro.getByRole('link', { name: 'How Kei fits your coding agent' })).toHaveAttribute('href', '/kei/guides/how-kei-fits-your-harness');
      // D3b: the introduction keeps the prose measure, so nothing on the page sticks out.
      const introBox = await intro.boundingBox();
      const proseBox = await page.locator('article.prose').first().boundingBox();
      expect(Math.abs(introBox.width - proseBox.width), 'intro matches the prose measure').toBeLessThan(2);
      await page.screenshot({ path: `e2e/screenshots/kei-introduction-${name}-${width}.png` });
    }
  }
});

test('Kei introduction keeps the prose measure in dark mode (D3b)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/tutorials/build-an-agent-you-can-trust/setup/');
  const introBox = await page.locator('.kei-introduction').boundingBox();
  const proseBox = await page.locator('article.prose').first().boundingBox();
  expect(Math.abs(introBox.width - proseBox.width), 'intro matches the prose measure').toBeLessThan(2);
  await page.screenshot({ path: 'e2e/screenshots/kei-introduction-lesson-dark-1440.png', fullPage: true });
});
