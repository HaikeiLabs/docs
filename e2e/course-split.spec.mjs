import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'course pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;
const agent = '/tutorials/build-an-agent-you-can-trust';

test('every course and tutorial page fits 1,350 px at 1440x900, in every tab and at every stop', async ({ page, request }) => {
  test.setTimeout(300_000);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>https:\/\/docs\.haikeilabs\.com(\/[^<]*)<\/loc>/g)].map((match) => match[1]).filter((path) => /^\/(agentware\/course|evals\/course|tutorials)\//.test(path));
  expect(paths.length).toBeGreaterThan(60);
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const path of paths) {
    await page.goto(path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const measure = async (name) => {
      const height = await page.evaluate(() => document.querySelector('main').scrollHeight);
      if (height > maxHeight) tall.push(`${path}${name} ${height}`);
    };
    const choices = page.locator('.course-step .widget :is([role="tab"], [data-style], [data-stop], [data-go]):visible');
    for (const widget of await page.locator('.course-step [data-widget]:visible').all()) await expect(widget).not.toHaveText(/^Interactive \S+ widget$/);
    await measure('');
    for (let i = 0; i < await choices.count(); i += 1) {
      await choices.nth(i).click();
      await measure(` choice ${i + 1}`);
    }
  }
  expect(tall).toEqual([]);
});

test('compare panes stay inside their widget, and the source line follows them', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/evals/course/graders/grade-three-answers/', '/agentware/course/reasoning/send-reasoning-back/', '/agentware/course/tags/compare-the-tags/']) {
    await page.goto(path);
    const tabs = page.locator('.compare-widget [role="tab"]');
    await expect(tabs.first()).toBeVisible();
    for (let i = 0; i < await tabs.count(); i += 1) {
      await tabs.nth(i).click();
      const over = await page.locator('.compare-panes').evaluate((panes) => Math.round(panes.lastElementChild.getBoundingClientRect().bottom - panes.getBoundingClientRect().bottom));
      expect(over, `${path} tab ${i + 1}`).toBeLessThanOrEqual(0);
    }
  }
});

test('the focus ring of a compare pane is drawn around its box, not clipped by it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/agentware/course/api/compare-the-formats/');
  const block = page.locator('.compare-block').first();
  await expect(block).toBeVisible();
  // From the last tab, the next stop is the first pane.
  await page.locator('.compare-widget [role="tab"][aria-selected="true"]').focus();
  await page.keyboard.press('Tab');
  await expect(block.locator('pre')).toBeFocused();
  await expect(block).toHaveCSS('outline-style', 'solid');
  await expect(block).toHaveCSS('outline-width', '2px');
  await expect(block).toHaveCSS('outline-offset', '2px');
  await expect(block.locator('pre')).toHaveCSS('outline-style', 'none');
});

test('the rail has one active item on a part page', async ({ page }) => {
  await page.goto('/evals/course/graders/grade-three-answers/');
  const color = (selector) => page.locator(`.course-rail ${selector}`).evaluate((el) => getComputedStyle(el).color);
  const ink = await page.evaluate(() => getComputedStyle(document.querySelector('.lesson h1')).color);
  expect(await color('[aria-current="true"]')).toBe(ink);
  expect(await color('[aria-current="page"]')).not.toBe(ink);
});

for (const [from, to] of [
  ['/agentware/course/api/#api-how-do-you-send-the-result-back-to-openai', '/agentware/course/api/send-the-result/#api-how-do-you-send-the-result-back-to-openai'],
  // A hub sends #<lesson>-<section> to the lesson in its own course.
  ['/evals/course/#graders-no-tool-or-no-assertion', '/evals/course/graders/no-tool-or-no-assertion/#graders-no-tool-or-no-assertion'],
  [`${agent}/kei/#kei-ask-kei-proxy-before-every-call`, `${agent}/kei/ask-kei-proxy/#kei-ask-kei-proxy-before-every-call`],
  ['/tutorials/add-permissions-and-audit#2-read-the-audit-record', '/tutorials/read-your-agents-audit-record'],
  ['/tutorials/add-permissions-and-audit#next-steps', '/tutorials/run-your-agent-with-kei#next-steps'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  });
}

test('an old link into a closed reference opens it', async ({ page }) => {
  await page.goto('/agentware/course/api/#api-full-api-reference');
  await expect(page).toHaveURL('/agentware/course/api/send-the-result/#api-full-api-reference');
  await expect(page.locator('#api-full-api-reference h2')).toBeInViewport();
});

test('an old fragment also moves when the lesson is already open, and Back still works', async ({ page }) => {
  await page.goto('/evals/course/');
  await page.goto('/evals/course/graders/');
  await page.evaluate(() => { location.hash = 'graders-watch-the-grader-score-three-answers'; });
  await expect(page).toHaveURL(/\/graders\/grade-three-answers\/#/);
  await page.goBack();
  await expect(page).toHaveURL(/\/evals\/course\/graders\/$/);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('an old fragment lands on the link to its part, and the pager works', async ({ page }) => {
    await page.goto('/evals/course/graders/#graders-no-tool-or-no-assertion');
    await expect(page.locator('#graders-no-tool-or-no-assertion + a')).toHaveAttribute('href', '/evals/course/graders/no-tool-or-no-assertion/');
    await page.locator('.course-pager a[rel="next"]').click();
    await expect(page).toHaveURL(/\/graders\/grade-three-answers\/$/);
  });
});

test('a lesson counts as complete from the question on its last part, on every page', async ({ page }) => {
  await page.goto('/evals/course/graders/');
  await expect(page.locator('.course-quiz')).toHaveCount(0);
  await expect(page.locator('[data-progress]')).toHaveText('0 of 8');
  for (const title of ['Watch the grader score three answers', 'No tool, or no assertion?', 'How an eval is scored']) {
    await page.locator('.course-pager a[rel="next"]').click();
    await expect(page.locator('.lesson h1')).toHaveText(title);
    await expect(page.locator('[data-lesson-link="graders"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.course-parts [aria-current="page"]')).toHaveText(title);
  }
  await page.locator('[data-quiz-reveal]').click();
  await expect(page.locator('[data-progress]')).toHaveText('1 of 8');
  await expect(page.locator('.course-quiz [data-feedback]')).toBeVisible();
  await page.locator('.course-pager a[rel="next"]').click();
  await expect(page).toHaveURL(/\/skill-evals\/$/);
  await expect(page.locator('[data-progress]')).toHaveText('1 of 8');
  // The link back in the line above the title.
  await page.goto('/evals/course/graders/grade-three-answers/');
  await page.locator('.lesson > p').first().getByRole('link').click();
  await expect(page).toHaveURL(/\/evals\/course\/graders\/$/);
  await expect(page.locator('[data-lesson-link="graders"] [data-check]')).toContainText('✓');
  await page.goto('/evals/course/');
  await expect(page.locator('main [data-lesson-link="graders"] [data-check]')).toContainText('✓');
});
