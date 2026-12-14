import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'onboarding pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;
// openwebui.md waits for PR #180, which edits it.
const waiting = ['/kei/connect-your-harness/openwebui'];
const inScope = /^\/(?:kei\/(?:get-started|connect-your-harness)\/|kei\/overview|quickstart\/|skills\/|get-started$|guides\/roll-out-kei\/)/;

test('every onboarding page fits 1,350 px at 1440x900', async ({ page, request }) => {
  test.setTimeout(120_000);
  const listed = (await (await request.get('/index.json')).json()).map((entry) => entry.path);
  // These two steps stay out of the sidebar and index.json.
  const paths = [...listed.filter((path) => inScope.test(path) && !waiting.includes(path)), '/kei/get-started/sign-in', '/kei/get-started/give-a-group-access'];
  expect(paths.length).toBeGreaterThan(40);
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const path of paths) {
    await page.goto(path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.querySelector('main').scrollHeight);
    if (height > maxHeight) tall.push(`${path} ${height}`);
  }
  expect(tall).toEqual([]);
});

for (const [from, to] of [
  ['/kei/connect-your-harness/harness-setup#pi', '/kei/connect-your-harness/connect-pi'],
  ['/kei/connect-your-harness/directory-sync#3-configure-the-kei-directory-sync', '/kei/connect-your-harness/configure-entra-sync'],
  ['/kei/get-started/bring-your-agent#if-the-deny-doesnt-happen', '/kei/get-started/fix-a-missing-deny'],
  // A merged address redirects first; the browser keeps the fragment.
  ['/kei/runtime/troubleshooting#verify', '/kei/get-started/fix-a-runtime-container#check-the-fix'],
  ['/quickstart/codex#4-add-two-policies', '/quickstart/first-policies#add-two-policies'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}

test('the Claude Code quickstart leads to the allow and deny in one click', async ({ page }) => {
  await page.goto('/quickstart/claude-code');
  await page.locator('main article').getByRole('link', { name: 'Add two policies' }).click();
  await expect(page.locator('main h1')).toHaveText('Test an allow and a deny');
});
