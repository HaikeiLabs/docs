import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

test('the lesson sidebar goes full width when the layout wraps (M5)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built courses rather than fixture content');
  await page.setViewportSize({ width: 830, height: 1000 });
  await page.goto('/agentware/course/tool-call/');
  const boxes = await page.evaluate(() => {
    const rail = document.querySelector('.course-rail').getBoundingClientRect();
    const main = document.querySelector('main.content').getBoundingClientRect();
    return { rail: { x: rail.x, width: rail.width }, main: { x: main.x, width: main.width }, innerW: innerWidth, scrollW: document.documentElement.scrollWidth };
  });
  // The rail sits above the content and spans the same full column.
  expect(boxes.rail.width, 'rail is full width').toBeGreaterThanOrEqual(boxes.main.width - 2);
  expect(boxes.rail.x, 'rail starts at the content edge').toBeCloseTo(boxes.main.x, 0);
  expect(boxes.scrollW, 'no horizontal overflow').toBeLessThanOrEqual(boxes.innerW);
  await page.screenshot({ path: 'e2e/screenshots/lesson-rail-wrap-830.png', fullPage: false });
  await page.addInitScript(value => localStorage.setItem('haikei-theme', value), 'dark');
  await page.reload();
  await page.screenshot({ path: 'e2e/screenshots/lesson-rail-wrap-830-dark.png', fullPage: false });
});

test('course sidebars and code blocks keep their layout at desktop and mobile widths', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built courses rather than fixture content');

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 1000 });

    for (const base of ['/agentware/course/', '/evals/course/']) {
      await page.goto(base);
      const course = base.startsWith('/evals') ? 'evals' : 'agentware';
      await mkdir('e2e/screenshots', { recursive: true });
      await page.screenshot({ path: path.resolve(`e2e/screenshots/course-layout-after-${course}-${width}.png`) });
      if (course === 'agentware') {
        await page.goto('/agentware/course/tool-call/');
        await page.screenshot({ path: path.resolve(`e2e/screenshots/course-layout-after-lesson-${width}.png`) });
        await page.goto(base);
      }
      const lessonLinks = page.locator('.course-outline li a[data-lesson-link]');
      const lessonIds = await lessonLinks.evaluateAll(links => links.map(link => link.dataset.lessonLink));
      expect(lessonIds.length, `${base} lesson count`).toBeGreaterThan(0);

      const expectedGroups = base.startsWith('/evals')
        ? [['Foundations', 3], ['Skills and models', 2], ['Results and release', 3]]
        : [['Foundations', 6], ['Hands on', 1], ['Agentware', 3]];
      const groups = await page.locator('.course-outline h2').evaluateAll(headings => headings.map(heading => ({
        heading: heading.textContent,
        followedByOrderedList: heading.nextElementSibling?.tagName === 'OL',
        lessons: heading.nextElementSibling?.querySelectorAll(':scope > li').length ?? 0,
      })));
      expect(groups.map(group => group.heading)).toEqual(expectedGroups.map(([heading]) => heading));
      expect(groups.every(group => group.followedByOrderedList)).toBe(true);
      expect(groups.map(group => group.lessons)).toEqual(expectedGroups.map(([, count]) => count));

      const rows = await page.locator('.course-outline li').evaluateAll(items => items.map(item => {
        const rect = item.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, display: getComputedStyle(item).display };
      }));
      expect(rows.every(row => row.display === 'list-item' || row.display === 'block'), `${base} uses individual list rows`).toBe(true);
      expect(new Set(rows.map(row => row.top)).size, `${base} each lesson has its own row`).toBe(rows.length);
      for (let i = 1; i < rows.length; i++) expect(rows[i].top, `${base} row ${i} follows previous row`).toBeGreaterThanOrEqual(rows[i - 1].bottom);

      for (const id of lessonIds) {
        await page.goto(`${base}${id}/`);
        await expect(page.locator(`.course-outline li a[data-lesson-link="${id}"]`)).toHaveAttribute('aria-current', 'page');
        const blocks = page.locator('.lesson .course-step .code-block');
        for (const block of await blocks.all()) {
          const pre = block.locator('pre');
          await expect(pre).toHaveCSS('overflow-x', 'auto');
          await expect(pre.locator('.course-code-line').first()).toHaveCSS('white-space', 'pre');
          const markers = block.locator('.course-code-line .course-mark');
          for (const marker of await markers.all()) {
            const offsets = await marker.evaluate(el => {
              const row = el.closest('.course-code-line');
              return [el.getBoundingClientRect().top, row.querySelector(':scope > span:last-child').getBoundingClientRect().top];
            });
            expect(Math.abs(offsets[0] - offsets[1]), `${base}${id} marker aligns with its code line`).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  }
});
