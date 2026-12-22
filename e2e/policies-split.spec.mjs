import { expect, test } from '@playwright/test';

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'policy pages run against the full preview project');
});

// R32: nobody scrolls more than about half a page. 1.5 x 900 px.
const maxHeight = 1350;
// A runnable example stays whole and copyable on one page (R32, #186). Each of these pages is
// one complete example that is taller than the limit by itself, so its height is not checked.
const wholeExamples = ['/kei/reference/write-a-connector-tool-definition', '/kei/reference/connector-registration-example', '/kei/reference/build-a-provider-call'];

test('every policy, audit and reference page fits 1,350 px at 1440x900', async ({ page, request }) => {
  test.setTimeout(180_000);
  const pages = (await (await request.get('/index.json')).json()).filter((entry) => /^\/kei\/(?:policies|audit|reference)\//.test(entry.path) && !wholeExamples.includes(entry.path));
  expect(pages.length).toBeGreaterThan(22);
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const { path } of pages) {
    await page.goto(path, { waitUntil: 'load' });
    await page.waitForFunction(() => [...document.querySelectorAll('.mermaid-wrap')].every((diagram) => diagram.querySelector('svg')));
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.querySelector('main').scrollHeight);
    if (height > maxHeight) tall.push(`${path} ${height}`);
  }
  expect(tall).toEqual([]);
});

for (const [from, to] of [
  ['/kei/reference/contracts-vs-agentware#3-register-the-tool-with-kei', '/kei/reference/register-a-connector-tool'],
  ['/kei/policies/govern-harness-commands#skipped-deny-behavior', '/kei/policies/when-a-deny-is-skipped'],
  ['/kei/reference/sovereignty-posture#what-depends-on-haikei', '/kei/reference/what-depends-on-haikei'],
  ['/kei/reference/glossary#harness', '/kei/reference/agent-terms#harness'],
  ['/kei/reference/cli#sign-in-troubleshooting', '/kei/reference/cli-sign-in-errors'],
  // A link inside a table cell.
  ['/kei/reference/kei-vs-opa-cedar-gateways-sandboxes#cedar', '/kei/reference/kei-and-cedar'],
  // A merged page: the redirect keeps the fragment.
  ['/kei/policies/policy-precedence#effect-values', '/kei/reference/policy-effect-and-state#effect'],
]) {
  test(`${from} opens ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('an old fragment lands on the link to its new page', async ({ page }) => {
    await page.goto('/kei/policies/groups-and-autogroups#autogroups');
    await expect(page.locator('#autogroups + a')).toHaveAttribute('href', '/kei/policies/use-autogroups');
  });
});
