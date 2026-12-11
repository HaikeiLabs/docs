import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const courses = [
  { name: 'agentware', base: '/agentware/course/', last: '/agentware/course/gaps/', middle: '/agentware/course/tool-call/', placement: 'docs-course-agentware-playground', tool: 'builder/task' },
  { name: 'evals', base: '/evals/course/', last: '/evals/course/build-one/', middle: '/evals/course/a-case/', placement: 'docs-course-evals-playground', tool: 'evals' },
  { name: 'agent', base: '/tutorials/build-an-agent-you-can-trust/', last: '/tutorials/build-an-agent-you-can-trust/your-tool/', middle: '/tutorials/build-an-agent-you-can-trust/policy/', placement: 'docs-course-agent-playground', tool: 'policy' },
];

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built site rather than fixture course content');
});

test('course Playground cards and the top bar link to their attributed tools on desktop and mobile', async ({ page }) => {
  await mkdir('e2e/screenshots', { recursive: true });

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    const headerPlayground = page.locator('.site-header .global-nav a[data-placement="docs-topbar-playground"]');
    await page.goto('/agentware/course/');
    await expect(headerPlayground).toHaveAttribute('href', 'https://playground.haikeilabs.com/?source=docs-topbar-playground');
    if (width < 800) {
      const mobilePlayground = page.locator('.site-header a.mobile-playground-link[data-placement="docs-topbar-playground"]');
      await expect(mobilePlayground).toBeVisible();
      await expect(mobilePlayground).toHaveAttribute('href', 'https://playground.haikeilabs.com/?source=docs-topbar-playground');
    }

    for (const course of courses) {
      await page.goto(course.base);
      const card = page.locator('.course-hub .playground-card');
      await expect(card).toBeVisible();
      await expect(card.locator('h2')).toHaveText('Try it in the Playground');
      await expect.poll(() => card.evaluate(el => el.previousElementSibling?.tagName)).toBe('ARTICLE');
      await expect(card.locator(`a[data-placement="${course.placement}"]`)).toHaveAttribute('href', `https://playground.haikeilabs.com/${course.tool}?source=${course.placement}`);
      await expect(card.locator(`a[data-placement="${course.placement}-home"]`)).toHaveAttribute('href', `https://playground.haikeilabs.com/?source=${course.placement}-home`);
      await page.screenshot({ path: path.resolve(`e2e/screenshots/docs-playground-paths-${course.name}-${width}.png`), fullPage: width < 800 });

      await page.goto(course.last);
      const lessonTool = { agentware: 'loop', evals: 'evals', agent: 'builder' }[course.name];
      const lessonCard = page.locator('.lesson .playground-card');
      await expect(lessonCard.locator('a[data-placement="docs-lesson-playground"]')).toHaveAttribute('href', `https://playground.haikeilabs.com/${lessonTool}?source=docs-lesson-playground`);
      await lessonCard.screenshot({ path: path.resolve(`e2e/screenshots/lesson-playground-${course.name}-${width}.png`) });

      await page.goto(course.middle);
      await expect(page.locator('.lesson .playground-card')).toHaveCount(0);
    }
  }
});

test('tutorial cards and all four tools on the tutorials index carry source placements', async ({ page }) => {
  await page.goto('/tutorials/build-an-agent-you-can-trust/');
  const card = page.locator('.playground-card');
  await expect(card).toBeVisible();
  await expect(card.locator('a[data-placement="docs-course-agent-playground"]')).toHaveAttribute('href', 'https://playground.haikeilabs.com/policy?source=docs-course-agent-playground');
  await expect(card.locator('a[data-placement="docs-course-agent-playground-home"]')).toHaveAttribute('href', 'https://playground.haikeilabs.com/?source=docs-course-agent-playground-home');

  await page.goto('/tutorials/');
  for (const [tool, placement] of [
    ['builder/task', 'docs-learn-playground-agent-builder'],
    ['evals', 'docs-learn-playground-eval-builder'],
    ['policy', 'docs-learn-playground-policy-playground'],
    ['play', 'docs-learn-playground-break-my-guardrails'],
  ]) {
    await expect(page.locator(`.playground-tools a[data-placement="${placement}"]`)).toHaveAttribute('href', `https://playground.haikeilabs.com/${tool}?source=${placement}`);
  }
});

test('Tutorial 2 starts at lesson 1, walks through lesson 8, and old tutorial URLs return 301', async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built site');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/tutorials/build-an-agent-you-can-trust/');
    await expect(page.locator('h1')).toHaveText('Build an agent you can trust');
    await page.screenshot({ path: path.resolve(`e2e/screenshots/docs-agent-course-hub-${width}.png`), fullPage: width < 800 });
    await page.getByRole('link', { name: 'Start lesson 1' }).click();
    await expect(page).toHaveURL(/\/tutorials\/build-an-agent-you-can-trust\/setup\/$/);
    await expect(page.locator('.lesson h1')).toHaveText('Set up the project');
    await page.screenshot({ path: path.resolve(`e2e/screenshots/docs-agent-course-lesson-${width}.png`), fullPage: width < 800 });
    for (let lesson = 2; lesson <= 8; lesson += 1) {
      await page.locator('.course-pager a[rel="next"]').click();
      await expect(page.locator('.lesson > p').first()).toContainText(`Lesson ${lesson} of 8`);
    }
    await expect(page.locator('.lesson h1')).toHaveText('Add your own tool');
  }
  for (const oldRoute of ['/tutorials/hacker-news-research-agent', '/tutorials/add-permissions-and-audit']) {
    const response = await request.get(new URL(oldRoute, testInfo.project.use.baseURL).href, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe('/tutorials/build-an-agent-you-can-trust/');
  }
});
