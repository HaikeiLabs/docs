// The per-agent quickstarts (R13) and the company rollout pages (R14–R16) in a browser.
import { expect, test } from '@playwright/test';

const pages = [
  ['/quickstart/claude-code', 'Connect Claude Code to Kei', 'quickstart-claude-code'],
  ['/quickstart/codex', 'Connect Codex to Kei', 'quickstart-codex'],
  ['/quickstart/opencode', 'Connect OpenCode to Kei', 'quickstart-opencode'],
  ['/quickstart/pi', 'Connect Pi to Kei', 'quickstart-pi'],
  ['/quickstart/first-policies', 'Test an allow and a deny', 'quickstart-first-policies'],
  ['/quickstart/pi-first-policies', 'Test an allow and a deny in Pi', 'quickstart-pi-first-policies'],
  ['/quickstart/open-webui', 'Connect Open WebUI to Kei', 'quickstart-open-webui'],
  ['/quickstart/cursor', 'Connect the Cursor CLI to Kei', 'quickstart-cursor'],
  ['/quickstart/cursor-first-policies', 'Test an allow and a deny in the Cursor CLI', 'quickstart-cursor-first-policies'],
  ['/kei/connect-your-harness/sync-google-groups', 'Sync Google Groups', 'sync-google-groups'],
  ['/kei/get-started/have-users-install', 'Have users install', 'have-users-install'],
  ['/guides/roll-out-kei/', 'Roll out Kei to your company', 'roll-out-kei'],
];

// Each H2 section's height, from its heading to the next one.
const sectionHeights = () => {
  const article = document.querySelector('main article.prose');
  const starts = [...article.querySelectorAll(':scope > h2')];
  const end = article.getBoundingClientRect().bottom;
  return starts.map((heading, index) => ({
    heading: heading.textContent,
    height: Math.round((starts[index + 1]?.getBoundingClientRect().top ?? end) - heading.getBoundingClientRect().top),
  }));
};

for (const [url, title, name] of pages) {
  for (const width of [1440, 375]) {
    test(`${title} at ${width}px`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium');
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('main h1')).toHaveText(title);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), 'no sideways scroll').toBe(false);
      await page.screenshot({ path: `e2e/screenshots/${name}-${width}.png`, fullPage: true });
      if (width === 1440) {
        const heights = await page.evaluate(sectionHeights);
        expect(heights.length).toBeGreaterThan(0);
        for (const { heading, height } of heights) expect(height, `${heading} fits in half a screen`).toBeLessThanOrEqual(450);
        const height = await page.locator('main').evaluate((main) => main.scrollHeight);
        info.annotations.push({ type: 'main height', description: `${url} ${height}px` });
        expect(height, 'page height').toBeLessThanOrEqual(1350);
      }
    });
  }
}

test('the Quickstart menu opens the Claude Code quickstart', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('.global-nav [data-menu="quickstart"] summary').click();
  await page.locator('.global-nav [data-menu="quickstart"]').getByRole('link', { name: 'Claude Code' }).click();
  await expect(page).toHaveURL(/\/quickstart\/claude-code$/);
  await expect(page.locator('main h1')).toHaveText('Connect Claude Code to Kei');
});

test('the rollout guide leads to each step', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  for (const [link, title] of [['Sync Google Groups', 'Sync Google Groups'], ['Write a policy', 'Write a policy'], ['Have users install', 'Have users install'], ['read the audit log', 'Read the audit log']]) {
    await page.goto('/guides/roll-out-kei/');
    await page.locator('main article').getByRole('link', { name: link, exact: true }).first().click();
    await expect(page.locator('main h1')).toHaveText(title);
  }
});
