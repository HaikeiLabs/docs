import { test, expect } from '@playwright/test';
import { mergedPages } from '../scripts/redirects.mjs';

// R20: a merged page stays easy to scan. No section (a heading up to the next heading) is
// taller than half a 1440x900 screen. Screenshots and diagrams do not count: they are one
// glance each. The compatibility table is generated from the Agentware README.
const halfScreen = 450;
const generated = ['compatible-versions'];
const pages = [...new Set([...Object.values(mergedPages), '/kei/runtime/runtime-credential', '/kei/reference/policy-decision-examples'])];

test('no section of a merged page is taller than half a screen', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'real content only');
  await page.setViewportSize({ width: 1440, height: 900 });
  const tall = [];
  for (const url of pages) {
    await page.goto(url, { waitUntil: 'networkidle' });
    const sections = await page.evaluate(() => {
      const headings = [...document.querySelectorAll('main h2[id], main h3[id]')];
      const end = (heading) => {
        let bottom = heading.getBoundingClientRect().bottom;
        let media = 0;
        for (let next = heading.nextElementSibling; next && !/^H[23]$/.test(next.tagName); next = next.nextElementSibling) {
          bottom = Math.max(bottom, next.getBoundingClientRect().bottom);
          const figure = next.matches('img, .mermaid') ? next : next.querySelector('img, .mermaid, svg[role="graphics-document document"]');
          media += figure?.getBoundingClientRect().height ?? 0;
        }
        return bottom - media;
      };
      return headings.map((heading) => ({ id: heading.id, height: Math.round(end(heading) - heading.getBoundingClientRect().top) }));
    });
    expect(sections.length, url).toBeGreaterThan(0);
    tall.push(...sections.filter((section) => section.height > halfScreen && !generated.includes(section.id)).map((section) => `${url}#${section.id}: ${section.height}px`));
  }
  expect(tall).toEqual([]);
});

test('merged addresses open their new home and keep the fragment', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'real content only');
  for (const [from, to] of Object.entries(mergedPages)) {
    await page.goto(from);
    expect(new URL(page.url()).pathname, from).toBe(to);
  }
  await page.goto('/kei/get-started/connect-this-machine#runtime-credential');
  expect(new URL(page.url()).hash).toBe('#runtime-credential');
  await expect(page.locator('#runtime-credential')).toBeVisible();
});
