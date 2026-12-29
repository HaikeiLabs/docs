import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'docs chrome runs against the full preview project');
});

for (const viewport of [{ name: '1440', width: 1440, height: 1000 }, { name: '375', width: 375, height: 812 }]) {
  for (const view of [
    { path: '/', title: 'Deploy trusted agents where you run them' },
    { path: '/builds/', title: 'Learn' },
    { path: '/agentware/course/', title: 'Intro to tool calls' },
  ]) {
    test(`${view.path} matches the docs shell at ${viewport.name}px`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(view.path);
      await expect(page.locator('main h1').first()).toContainText(view.title);
      await expect(page.locator('.site-header .brand')).toHaveAttribute('href', 'https://haikeilabs.com');
      // Quickstart is in the header, or in the Menu panel on a phone, and is current on the docs home only.
      const quickstart = page.locator(viewport.width <= 800 ? '#site-nav .sidebar-global' : '.site-header').getByRole('link', { name: 'Quickstart', exact: true, includeHidden: true });
      await expect(quickstart).toHaveAttribute('href', '/');
      if (view.path === '/') await expect(quickstart).toHaveAttribute('aria-current', 'page');
      else await expect(quickstart).not.toHaveAttribute('aria-current');
      await expect(page.locator('.global-nav')).not.toContainText('Docs home');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${view.path} overflows at ${viewport.width}px`).toBe(false);
      await page.screenshot({ path: `test-results/screenshots/docs-${view.path === '/' ? 'home' : view.path.slice(1).replaceAll('/', '-')}-${viewport.name}.png`, fullPage: true });
    });
  }
}

test('search supports slash, arrow keys and Enter without sending query text', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.removeItem('docs-test-events');
    window.gtag = (...args) => {
      const events = JSON.parse(localStorage.getItem('docs-test-events') || '[]');
      events.push(args);
      localStorage.setItem('docs-test-events', JSON.stringify(events));
    };
  });
  await page.keyboard.press('/');
  const search = page.locator('.header-search [data-search-box]');
  await expect(search).toBeFocused();
  await search.fill('policies, explained');
  const result = page.getByRole('option').filter({ hasText: 'Policies, explained' }).getByRole('link');
  await expect(result).toBeVisible();
  await page.waitForTimeout(300);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/kei\/policies\/policies-explained$/);
  const events = await page.evaluate(() => JSON.parse(localStorage.getItem('docs-test-events') || '[]'));
  expect(JSON.stringify(events)).toContain('docs_search');
  expect(JSON.stringify(events)).not.toContain('policies, explained');
  expect(JSON.stringify(events)).toContain('query_length');
  expect(JSON.stringify(events)).toContain('result_count');
});

test('Quickstart opens the docs home from the header and from the mobile menu', async ({ page }) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/kei/overview');
    if (width === 375) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Quickstart', exact: true }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect(page.locator('main .eyebrow').first()).toHaveText('Quickstart');
  }
});

test('the slash in the search box is vertically centered', async ({ page }) => {
  for (const width of [1440, 1024, 801]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of ['/', '/kei/overview', '/agentware/course/', '/404.html']) {
      await page.goto(url);
      const offset = await page.locator('.docs-search').evaluate((box) => {
        const middle = (rect) => rect.top + rect.height / 2;
        const text = document.createRange();
        text.selectNodeContents(box.querySelector('.search-shortcut'));
        return middle(text.getBoundingClientRect()) - middle(box.querySelector('input').getBoundingClientRect());
      });
      expect(Math.abs(offset), `${url} at ${width}px`).toBeLessThanOrEqual(0.5);
    }
  }
});

test('mobile navigation switches products and expands the selected group', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const nav = page.locator('#site-nav');
  await expect(nav).toBeVisible();
  await nav.getByRole('button', { name: 'Kei' }).click();
  await expect(nav.locator('[data-nav-tree="kei"]')).toBeVisible();
  await expect(nav.locator('[data-nav-tree="kei"] a').first()).toHaveAttribute('href', '/kei/overview');
  const group = nav.locator('[data-nav-tree="kei"] details').filter({ hasText: 'Get started' }).first();
  await group.locator('> summary').click();
  await expect(group).toHaveAttribute('open', '');
  const howItWorks = nav.locator('[data-nav-tree="kei"] details').filter({ has: page.getByText('How Kei works', { exact: true }) }).first();
  await howItWorks.locator('> summary').click();
  await expect(nav.getByRole('link', { name: 'How Kei applies policies to coding agents' })).toBeVisible();
});

test('nested sidebar pages open from the arrow, and open with their parent', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kei/get-started/install-the-cli');
  const tree = page.locator('#site-nav [data-nav-tree="kei"]');
  const agent = tree.getByRole('link', { name: 'Claude Code', exact: true });
  await expect(tree.getByRole('link', { name: 'Installer options' })).toBeVisible();
  await expect(agent).toBeHidden();
  // The arrow works from the keyboard and leaves the reader on the page.
  await tree.locator('summary[aria-label="Pages under Connect your coding agent"]').press('Enter');
  await expect(agent).toBeVisible();
  await expect(page).toHaveURL(/install-the-cli$/);
  await agent.click();
  await expect(page).toHaveURL(/\/quickstart\/claude-code$/);
  await expect(agent).toHaveAttribute('aria-current', 'page');
  await expect(agent).toBeVisible();
});
