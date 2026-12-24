import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Agentware pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;

test('every Agentware page and guide fits 1,350 px at 1440x900', async ({ page, request }) => {
  test.setTimeout(120_000);
  const pages = (await (await request.get('/index.json')).json()).filter((entry) => /^\/(agentware\/(build|reference)|guides)\//.test(entry.path));
  expect(pages.length).toBeGreaterThan(15);
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const { path } of pages) {
    await page.goto(path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.querySelector('main').scrollHeight);
    if (height > maxHeight) tall.push(`${path} ${height}`);
  }
  expect(tall).toEqual([]);
});

for (const [from, to] of [
  ['/agentware/build/runtime-setup#start-the-daemon-and-check-readiness', '/agentware/build/start-the-runtime-daemon'],
  ['/agentware/build/overview#six-harness-types', '/agentware/build/agents-that-connect-to-kei'],
  ['/agentware/build/go#register-tools-over-the-socket', '/agentware/build/register-tools-in-go'],
  ['/agentware/build/policy-and-audit#ci', '/agentware/build/agentware-for-teams#ci'],
  ['/agentware/reference/languages#model-providers', '/agentware/reference/openai-compatible-endpoints'],
  // The course redirect carries no #fragment, so the browser keeps the old one; nothing on
  // the lesson forwards it, and it opens the top of the lesson (PR body lists the ids).
  ['/agentware/guides/why-deterministic-evals#quickstart', '/evals/course/what-to-evaluate/#quickstart'],
  ['/kei/guides/how-kei-fits-your-harness#how-each-harness-connects', '/kei/guides/how-coding-agents-connect#how-each-coding-agent-connects'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}
