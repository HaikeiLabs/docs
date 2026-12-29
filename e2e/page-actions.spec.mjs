import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'page actions run against the full preview project');
});

test('course pages offer Markdown and a lesson-specific prompt', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/agentware/course/');
  await expect(page.getByRole('link', { name: 'View as Markdown' })).toHaveAttribute('href', '/agentware/course/index.md');
  await page.goto('/agentware/course/tool-call/');
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('What is a tool call?');
  await page.getByRole('button', { name: 'Copy prompt' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('What is a tool call?');
  await expect(page.getByRole('link', { name: 'View as Markdown' })).toHaveAttribute('href', '/agentware/course/lessons/tool-call.md');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.screenshot({ path: `e2e/screenshots/lesson-actions-${width}.png` });
  }
});

test('quickstarts are labeled in navigation', async ({ page }) => {
  await page.goto('/agentware/build/overview');
  await expect(page.locator('[data-nav-tree="agentware"]')).toContainText('Get started');
  await expect(page.locator('[data-nav-tree="agentware"]')).toContainText('Build your first agent');
  await page.goto('/kei/get-started/sign-in');
  await expect(page.locator('[data-nav-tree="kei"]')).toContainText('Get started');
});

test('page actions copy Markdown and the assistant prompt', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/kei/reference/how-it-works');
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('# How Kei applies policies to coding agents');
  await page.getByRole('button', { name: 'Copy prompt' }).click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain('https://docs.haikeilabs.com/kei/reference/how-it-works.md');
  expect(prompt).toContain('Ask me what I’m building and which agents I run before you suggest changes.');
  await expect(page.getByRole('link', { name: 'View as Markdown' })).toHaveAttribute('href', '/kei/reference/how-it-works.md');
});

test('Copy Markdown uses the cleaned served copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/kei/overview');
  const served = await page.evaluate(() => fetch('/kei/overview.md').then(response => response.text()));
  expect(served).not.toContain('<!--');
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(served);
});
