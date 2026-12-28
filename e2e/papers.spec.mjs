import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { papers } from '../scripts/papers.mjs';
import { stripHtmlComments } from '../scripts/render.mjs';

// R32: nobody scrolls more than about half a page (1.5 x 900px at 1440x900).
const maxHeight = 1350;
const overviews = Object.keys(papers).map((file) => `/${file.replace(/\.md$/, '')}`);

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'real content only');
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('every research page fits one and a half screens', async ({ page, request }) => {
  test.setTimeout(120_000);
  const paths = (await (await request.get('/index.json')).json()).map((entry) => entry.path).filter((url) => url.startsWith('/research/'));
  expect(paths.length).toBeGreaterThan(80);
  const tall = [];
  for (const url of paths) {
    await page.goto(url);
    const height = await page.evaluate(async () => { await document.fonts.ready; return document.querySelector('main').scrollHeight; });
    if (height > maxHeight) tall.push(`${url}: ${height}px`);
  }
  expect(tall).toEqual([]);
});

test('an old #fragment link opens the section that has the heading', async ({ page }) => {
  for (const [old, section] of [
    ['/research/principal-model-v1-1-2026-10-07#724-oauth-state-validation', '/research/principal-model-v1-1-2026-10-07/72-security-properties#724-oauth-state-validation'],
    ['/research/principal-model-v1-0-2026-07-23#44-trust-boundaries', '/research/principal-model-v1-0-2026-07-23/44-trust-boundaries#44-trust-boundaries'],
    ['/research/policy-decision-and-enforcement#3-how-policies-combine-deny-overrides', '/research/policy-decision-and-enforcement/3-how-policies-combine-deny-overrides#3-how-policies-combine-deny-overrides'],
    // The older Kei address redirects first; the browser carries the fragment along.
    ['/kei/reference/whitepaper-policy-decision-and-enforcement#conclusion', '/research/policy-decision-and-enforcement/conclusion#conclusion'],
  ]) {
    await page.goto(old);
    await expect(page).toHaveURL(section);
    await expect(page.locator(`[id="${section.split('#')[1]}"]`)).toBeInViewport();
  }
});

test('a fragment that stays on the overview, or is unknown, does not move the reader', async ({ page }) => {
  for (const hash of ['#the-principal-model-in-kei', '#main', '#no-such-heading', '#%E0%A4%A']) {
    await page.goto(`/research/policy-decision-and-enforcement${hash}`);
    await expect(page.locator('h1')).toHaveText(/Where policy decisions happen/);
    expect(new URL(page.url()).pathname).toBe('/research/policy-decision-and-enforcement');
  }
});

test('without JavaScript an old fragment still lands on the section link', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/research/principal-model-v1-1-2026-10-07#82-chatgpt-enterprise');
  await expect(page.locator('nav[aria-label="Sections of this paper"]').getByRole('link', { name: '8. Related Work' })).toBeInViewport();
  await context.close();
});

test('the overview downloads the full paper without author comments', async ({ page }) => {
  for (const url of overviews) {
    await page.goto(url);
    const download = page.waitForEvent('download');
    await page.locator('article').getByRole('link', { name: 'Markdown', exact: true }).click();
    expect(await readFile(await (await download).path(), 'utf8')).toBe(stripHtmlComments(await readFile(`content${url}.md`, 'utf8')));
  }
});

test('next links lead from the overview through the paper, and the section links back', async ({ page }) => {
  await page.goto('/research/policy-decision-and-enforcement');
  const sections = await page.locator('nav[aria-label="Sections of this paper"] a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  for (const section of sections) {
    await page.locator('.pager-next').click();
    await expect(page).toHaveURL(section);
  }
  await page.locator('article').getByRole('link', { name: /^Where policy decisions happen/ }).click();
  await expect(page).toHaveURL('/research/policy-decision-and-enforcement');
});
