import { test, expect } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'fixture', 'asset route cases use fixture-only content');
});

// Lesson pages load every CSS/JS file from one /assets/v/<hash>/ tree and widget data
// with ?v=<hash>, in both courses, with no failed same-origin request.
const courses = {
  agentware: [['basics', 'cycle'], ['api', 'compare'], ['loop', 'debugger'], ['runtime', 'rtdebugger'], ['gaps', 'gaps'], ['steps', null]],
  evals: [['graders/grade-three-answers', 'compare'], ['skill-evals/compare-two-runs', 'compare'], ['same-cases-many-models/compare-four-profiles', 'compare'], ['reading-a-report/find-what-broke', 'compare'], ['what-to-evaluate', null]],
};

function record(page) {
  const seen = [];
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === new URL(page.url() || 'http://127.0.0.1:4192').origin) seen.push({ path: url.pathname, search: url.search, status: response.status(), type: response.request().resourceType() });
  });
  page.on('requestfailed', request => seen.push({ path: new URL(request.url()).pathname, status: 'failed', type: request.resourceType() }));
  return seen;
}

for (const [course, lessons] of Object.entries(courses)) {
  for (const [id, widget] of lessons) {
    test(`${course}/${id} loads CSS, JS${widget ? `, the ${widget} widget and its data` : ''} from /assets/v/ with no 404`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const seen = record(page);
      await page.goto(`/${course}/course/${id}/`);
      if (widget) {
        const el = page.locator(`#${id.split('/')[0]} [data-widget="${widget}"]`).first();
        await expect(el).not.toHaveText(`Interactive ${widget} widget`);
        await expect(el).not.toHaveText('This course was updated. Reload the page.');
      }
      await page.waitForLoadState('networkidle');
      const hash = await page.evaluate(() => document.querySelector('script[type="module"]').getAttribute('src').match(/^\/assets\/v\/([0-9a-f]{10})\/course\/course\.js$/)?.[1]);
      expect(hash).toBeTruthy();
      const failed = seen.filter(entry => entry.status === 'failed' || entry.status >= 400);
      expect(failed).toEqual([]);
      const code = seen.filter(entry => /\.(css|js)$/.test(entry.path));
      expect(code.map(entry => entry.path)).toEqual(expect.arrayContaining([`/assets/v/${hash}/site.css`, `/assets/v/${hash}/site.js`, `/assets/v/${hash}/course/course.css`, `/assets/v/${hash}/course/course.js`]));
      for (const entry of code) expect(entry.path).toMatch(new RegExp(`^/assets/v/${hash}/`));
      if (widget) {
        expect(code.map(entry => entry.path)).toContain(`/assets/v/${hash}/course/widgets/${widget}.js`);
        const data = seen.filter(entry => entry.path.startsWith(`/${course}/course/data/`));
        expect(data.length).toBeGreaterThan(0);
        for (const entry of data) expect(entry.search).toBe(`?v=${hash}`);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('an old tab whose widget module is gone asks the reader to reload', async ({ page }) => {
  await page.route('**/course/widgets/cycle.js', route => route.fulfill({ status: 404, body: 'Not found' }));
  await page.goto('/agentware/course/basics/');
  await expect(page.locator('#basics [data-widget="cycle"]')).toHaveText('This course was updated. Reload the page.');
});

test('the legacy unversioned copies still load', async ({ request }) => {
  for (const file of ['brand.css', 'tokens.css', 'site.css', 'site.js', 'course/course.js', 'course/widgets/cycle.js']) {
    expect((await request.get(`/assets/${file}`)).status(), file).toBe(200);
  }
});

test('the brand faces load from /assets/v/ and nothing asks Google Fonts', async ({ page }) => {
  const google = [], fonts = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) google.push(url.href);
    if (request.resourceType() === 'font') fonts.push(url.pathname);
  });
  await page.goto('/agentware/course/loop/');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(async () => {
    await Promise.all(['400 16px Inter', '500 16px Inter', '600 16px Inter', '500 16px "JetBrains Mono"'].map(face => document.fonts.load(face)));
    return [...document.fonts].filter(face => face.status === 'loaded').map(face => `${face.family.replace(/"/g, '')} ${face.weight}`).sort();
  });
  expect(loaded).toEqual(['Inter 400', 'Inter 500', 'Inter 600', 'JetBrains Mono 500']);
  expect(google).toEqual([]);
  expect(fonts.length).toBeGreaterThan(0);
  for (const font of fonts) expect(font).toMatch(/^\/assets\/v\/[0-9a-f]{10}\/fonts\/[A-Za-z-]+\.woff2$/);
});
