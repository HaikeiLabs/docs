import { test, expect } from '@playwright/test';

// The hub H1 keeps to the text column. The fixture title is short, so the test sets a
// long, live-length title first: the rule must hold for any title, not just the fixture's.
const longTitle = 'How do LLM tool calls work? A course from scratch';

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => { await page.addInitScript(value => { if (!localStorage.getItem('haikei-theme')) localStorage.setItem('haikei-theme', value); }, theme); });

    for (const width of [1280, 390]) {
      test(`the hub H1 is no wider than the first paragraph at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/agentware/course/');
        const edges = await page.evaluate(title => {
          const hub = document.querySelector('.course-hub');
          const h1 = hub.querySelector('h1');
          h1.textContent = title;
          const p = hub.querySelector('.prose p');
          return { h1: h1.getBoundingClientRect().right, p: p.getBoundingClientRect().right };
        }, longTitle);
        expect(edges.h1).toBeLessThanOrEqual(edges.p);
      });
    }
  });
}
