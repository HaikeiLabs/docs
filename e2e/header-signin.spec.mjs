import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('sign in button top right, docs readable as guest (M1)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
    await page.goto('/');
    const signin = page.locator('.site-header .header-signin');
    await expect(signin).toHaveText('Sign in');
    await expect(signin).toHaveAttribute('href', /app\.haikeilabs\.com/);
    // Readable as a guest: the content is there without signing in.
    await expect(page.locator('main h1').first()).toBeVisible();
    const box = await signin.boundingBox();
    const toggle = await page.locator('.theme-toggle').boundingBox();
    expect(box.x + box.width, 'sign in sits left of the theme toggle').toBeLessThan(toggle.x);
    await page.screenshot({ path: `e2e/screenshots/header-signin-${theme}-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 64 } });
  }
});
