import { expect, test } from '@playwright/test';

const command = 'curl -fsSL https://haikeilabs.com/install.sh | bash';

for (const theme of ['light', 'dark']) {
  for (const width of [1440, 375]) {
    test(`install page shows the one command at ${width}px in ${theme}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium');
      await page.addInitScript(value => localStorage.setItem('haikei-theme', value), theme);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto('/kei/get-started/install-the-cli');
      await expect(page.locator('main h1')).toHaveText('Install the kei CLI');
      await expect(page.locator('main pre').first()).toContainText(command);
      await expect(page.getByRole('heading', { name: 'What is what' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow).toBe(false);
      await page.screenshot({ path: `e2e/screenshots/install-cli-${theme}-${width}.png`, fullPage: true });
    });
  }
}
