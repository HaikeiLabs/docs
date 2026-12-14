import { test, expect } from '@playwright/test';

// Brand: a deny node is red with the ⊘ sign in both themes, never amber or the default green.
const expected = {
  light: { deny: ['rgb(254, 242, 242)', 'rgb(254, 202, 202)', 'rgb(185, 28, 28)'], warn: ['rgb(255, 251, 235)', 'rgb(253, 230, 138)', 'rgb(180, 83, 9)'] },
  dark: { deny: ['rgba(248, 113, 113, 0.14)', 'rgba(248, 113, 113, 0.45)', 'rgb(248, 113, 113)'], warn: ['rgba(180, 83, 9, 0.12)', 'rgba(253, 230, 138, 0.22)', 'rgb(252, 211, 77)'] },
};
const pages = { '/kei/reference/example-deny-beats-allow': { deny: 1 }, '/kei/reference/example-nothing-matches': { deny: 1, warn: 1 }, '/kei/reference/how-kei-decides': { deny: 1, warn: 1 } };

for (const theme of ['light', 'dark']) {
  test(`deny nodes are red with ⊘ in the ${theme} theme`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'real content only');
    await page.addInitScript((value) => localStorage.setItem('haikei-theme', value), theme);
    for (const [url, counts] of Object.entries(pages)) {
      await page.goto(url);
      for (const [kind, count] of Object.entries(counts)) {
        const nodes = page.locator(`.mermaid-wrap .node.${kind}`);
        await expect(nodes, `${url} ${kind}`).toHaveCount(count);
        for (const node of await nodes.all()) {
          const colors = await node.evaluate((el) => {
            const rect = getComputedStyle(el.querySelector('rect'));
            return [rect.fill, rect.stroke, getComputedStyle(el.querySelector('.nodeLabel')).color];
          });
          expect(colors, `${url} ${kind}`).toEqual(expected[theme][kind]);
          if (kind === 'deny') await expect(node).toContainText('⊘ Deny');
        }
      }
    }
  });
}
