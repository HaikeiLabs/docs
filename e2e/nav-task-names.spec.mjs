import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('task-named nav screenshots (B1, D2)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
    await page.goto('/kei/overview');
    await expect(page.locator('.global-nav > a, .global-nav > details > summary')).toHaveText(['Quickstart', 'Documentation', 'Build', 'Learn']);
    await page.screenshot({ path: `e2e/screenshots/nav-task-names-${theme}-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 64 } });
    // Desktop sidebar: the kei tree highlights the group to start with.
    await page.goto('/kei/reference/cli');
    const tree = page.locator('[data-nav-tree="kei"]');
    await expect(tree.locator('details.nav-start-here > summary')).toHaveText('Get started');
    await page.screenshot({ path: `e2e/screenshots/nav-start-here-${theme}-1440.png`, clip: { x: 0, y: 0, width: 420, height: 900 } });
  }
  // Mobile menu: the Learn tree with the highlighted Start here entry.
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') {
      await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
      await page.evaluate(() => localStorage.setItem('haikei-theme', 'dark'));
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const nav = page.locator('#site-nav');
    await expect(nav).toBeVisible();
    await expect(nav.locator('.nav-product-tab')).toHaveText(['Kei', 'Agentware', 'Learn', 'Research']);
    const learnTree = nav.locator('[data-nav-tree="learn"]');
    await expect(learnTree.locator('details summary').first()).toHaveText('Courses');
    await expect(learnTree.locator('li.nav-start-here a').first()).toHaveText('Start here');
    await page.screenshot({ path: `e2e/screenshots/nav-learn-menu-${theme}-375.png` });
  }
});
