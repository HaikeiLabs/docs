import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'docs chrome runs against the full preview project');
});

for (const viewport of [{ name: '1440', width: 1440, height: 1000 }, { name: '375', width: 375, height: 812 }]) {
  for (const view of [
    { path: '/', title: 'Haikei docs' },
    { path: '/tutorials/', title: 'Tutorials and courses' },
    { path: '/agentware/course/', title: 'How do LLM tool calls work?' },
  ]) {
    test(`${view.path} matches the docs shell at ${viewport.name}px`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(view.path);
      await expect(page.locator('main h1').first()).toContainText(view.title);
      await expect(page.locator('.site-header .brand')).toHaveAttribute('href', 'https://haikeilabs.com');
      await expect(page.locator('.docs-label')).toHaveAttribute('href', '/');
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
  await search.fill('connectors, explained');
  const result = page.getByRole('option').filter({ hasText: 'Connectors, explained' }).getByRole('link');
  await expect(result).toBeVisible();
  await page.waitForTimeout(300);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/kei\/connectors\/connectors-explained$/);
  const events = await page.evaluate(() => JSON.parse(localStorage.getItem('docs-test-events') || '[]'));
  expect(JSON.stringify(events)).toContain('docs_search');
  expect(JSON.stringify(events)).not.toContain('connectors, explained');
  expect(JSON.stringify(events)).toContain('query_length');
  expect(JSON.stringify(events)).toContain('result_count');
});

test('mobile navigation switches products and expands the selected group', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const nav = page.locator('#site-nav');
  await expect(nav).toBeVisible();
  await nav.getByRole('button', { name: 'Kei' }).click();
  await expect(nav.locator('[data-nav-tree="kei"]')).toBeVisible();
  const group = nav.locator('[data-nav-tree="kei"] details').first();
  await group.locator('summary').click();
  await expect(group).toHaveAttribute('open', '');
  const reference = nav.locator('[data-nav-tree="kei"] details').filter({ hasText: 'Reference' }).first();
  await reference.locator('summary').click();
  await expect(nav.getByRole('link', { name: 'How Kei puts guardrails on coding agents' })).toBeVisible();
});

test('page actions copy Markdown and the assistant prompt', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/kei/reference/how-it-works');
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('# How Kei puts guardrails on coding agents');
  await page.getByRole('button', { name: 'Copy prompt' }).click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain('https://docs.haikeilabs.com/kei/reference/how-it-works.md');
  expect(prompt).toContain('Ask me what I’m building and which agents I run before you suggest changes.');
  await expect(page.getByRole('link', { name: 'View as Markdown' })).toHaveAttribute('href', '/kei/reference/how-it-works.md');
});
