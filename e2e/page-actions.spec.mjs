import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'page actions run against the full preview project');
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
