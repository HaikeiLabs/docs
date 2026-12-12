import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const courses = [
  { name: 'agentware', base: '/agentware/course/', last: '/agentware/course/gaps/', middle: '/agentware/course/tool-call/' },
  { name: 'evals', base: '/evals/course/', last: '/evals/course/build-one/', middle: '/evals/course/a-case/' },
  { name: 'agent', base: '/tutorials/build-an-agent-you-can-trust/', last: '/tutorials/build-an-agent-you-can-trust/your-tool/', middle: '/tutorials/build-an-agent-you-can-trust/policy/' },
];

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built site rather than fixture course content');
});

test('last-lesson Playground cards and the Learn menu link to their attributed tools on desktop and mobile', async ({ page }) => {
  await mkdir('e2e/screenshots', { recursive: true });

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/agentware/course/');
    if (width < 800) await page.getByRole('button', { name: 'Menu' }).click();
    const learn = page.locator(`${width < 800 ? '#site-nav' : '.site-header'} [data-menu="learn"]`);
    await learn.locator('summary').click();
    for (const [name, tool, placement] of [['Break my guardrails', 'play', 'game'], ['Agent builder', 'builder/task', 'builder'], ['Eval builder', 'evals', 'evals']]) {
      const link = learn.getByRole('link', { name });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', `https://playground.haikeilabs.com/${tool}?source=docs-header-playground-${placement}`);
    }

    for (const course of courses) {
      await page.goto(course.base);
      await expect(page.locator('.course-hub .playground-card')).toHaveCount(0);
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

test('all four tools on the tutorials index carry source placements', async ({ page }) => {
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
