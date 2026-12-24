import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

// The product guides. Each slug is a public URL that other pages and the
// playground link to; keep in step with test/guides.test.mjs.
const guides = [
  { slug: 'how-kei-fits-your-harness', title: 'How Kei fits your coding agent', product: 'kei' },
  { slug: 'why-build-your-own-harness', title: 'Why build your own agent?', product: 'agentware' },
  { slug: 'tool-call-middleware', title: 'Agentware tool-call middleware', product: 'agentware' },
  // Merged (D2): the four eval guides below replaced the old slugs above them and in
  // agentware-split.spec.mjs; their old addresses redirect (old-addresses.test.mjs).
  { slug: 'run-evals-on-your-model', title: 'Run evals on your model', product: 'agentware' },
  { slug: 'run-evals-in-ci', title: 'Run evals in CI', product: 'agentware' },
  { slug: 'catch-regressions', title: 'Catch regressions', product: 'agentware' },
  { slug: 'eval-suite-reference', title: 'Eval suite reference', product: 'agentware' },
];

for (const guide of guides) {
  test(`guide ${guide.slug} renders with working links`, async ({ page, request }) => {
    const route = `/${guide.product}/guides/${guide.slug}`;
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(guide.title);
    await expect(page).toHaveTitle(new RegExp(guide.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);

    // No broken internal links in the guide body.
    const hrefs = await page.locator('main a[href^="/"]').evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href').split('#')[0]))]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const linked = await request.get(href);
      expect(linked.status(), `${route} links to ${href}`).toBeLessThan(400);
    }

    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
      await mkdir('e2e/screenshots', { recursive: true });
      await page.screenshot({ path: path.resolve(`e2e/screenshots/guides-${guide.slug}-${width}.png`), fullPage: true });
    }
  });
}
