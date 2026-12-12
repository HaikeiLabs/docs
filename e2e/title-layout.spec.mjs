import { expect, test } from '@playwright/test';

// Review of #171: the title spans the content column and the page actions sit on their own line below it.
const pages = [
  ['course hub', '/evals/course/'],
  ['course hub (tutorial)', '/tutorials/build-an-agent-you-can-trust/'],
  ['lesson', '/agentware/course/tool-call/'],
  ['build page', '/agentware/build/overview'],
  ['guide', '/guides/how-kei-fits-your-harness/'],
  ['Kei page', '/kei/reference/how-it-works'],
];
const hubs = [
  ['agentware', '/agentware/course/'],
  ['evals', '/evals/course/'],
  ['agent', '/tutorials/build-an-agent-you-can-trust/'],
];

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'checks the built site rather than fixture content');
});

test('titles span the content column with the page actions on the line below', async ({ page }) => {
  for (const width of [1440, 1024, 375]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [name, url] of pages) {
      await page.goto(url);
      const [title, actions, prose] = await Promise.all(['h1', '.page-links', 'article.prose'].map(selector => page.locator(selector).first().boundingBox()));
      expect(Math.abs(title.width - prose.width), `${name} ${width}: the title is as wide as the content`).toBeLessThan(2);
      expect(actions.y, `${name} ${width}: the actions sit below the title`).toBeGreaterThanOrEqual(title.y + title.height);
      expect(Math.abs(actions.x - title.x), `${name} ${width}: the actions start at the title edge`).toBeLessThan(2);
    }
  }
});

test('course hubs go from the intro straight to Start lesson 1', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.addInitScript(value => localStorage.setItem('haikei-theme', value), theme);
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const [name, url] of hubs) {
      await page.goto(url);
      await expect(page.locator('.course-hub .playground-card')).toHaveCount(0);
      await expect(page.locator('.course-hub > article.prose + p > a.button-primary')).toHaveText('Start lesson 1');
      await page.screenshot({ path: `e2e/screenshots/course-hub-${name}-${theme}-1440.png` });
    }
  }
});

test('the Kei introduction is one compact paragraph with its link inline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const [name, url] of [['agent', '/tutorials/build-an-agent-you-can-trust/'], ['lesson', '/tutorials/build-an-agent-you-can-trust/setup/'], ['guide', '/guides/how-kei-fits-your-harness/']]) {
    await page.goto(url);
    const intro = page.locator('.kei-introduction');
    await expect(intro.locator('p > a')).toHaveText('How Kei fits your coding agent');
    expect((await intro.boundingBox()).height, `${name}: the introduction stays compact`).toBeLessThan(70);
  }
});
