import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('check-your-understanding block screenshots (B4)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await mkdir('e2e/screenshots', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/agentware/course/build-time/one-call-shape/');
  const quiz = page.locator('#build-time .course-quiz');
  await expect(quiz.locator('legend')).toHaveText('Check your understanding');
  await quiz.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'e2e/screenshots/lesson-check-understanding-1440.png', clip: { x: 0, y: 0, width: 1440, height: 1000 } });
  await quiz.locator('[data-quiz-reveal]').click();
  await expect(quiz.locator('[data-feedback]')).toBeVisible();
  await quiz.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'e2e/screenshots/lesson-check-understanding-revealed-1440.png' });
  await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
  await page.evaluate(() => localStorage.removeItem('aw-course-done'));
  await page.reload();
  await quiz.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'e2e/screenshots/lesson-check-understanding-dark-1440.png' });
  await quiz.locator('[data-quiz-reveal]').click();
  await expect(quiz.locator('[data-feedback]')).toBeVisible();
  await quiz.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'e2e/screenshots/lesson-check-understanding-revealed-dark-1440.png' });
});
