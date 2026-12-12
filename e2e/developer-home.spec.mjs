import { expect, test } from '@playwright/test';

const ids = ['claude-code', 'codex', 'opencode', 'cursor', 'pi', 'open-webui', 'your-own-agent'];

test.beforeEach(async ({}, info) => {
  test.skip(info.project.name !== 'chromium', 'checks the built site rather than fixture content');
});

const setTheme = (page, theme) => page.addInitScript((value) => localStorage.setItem('haikei-theme', value), theme);

test('agent tabs switch by click, arrow keys and address, and show one panel', async ({ page }) => {
  await page.goto('/');
  const tab = (name) => page.getByRole('tab', { name });
  await expect(page.getByRole('tab')).toHaveCount(7);
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect(page.locator('#agent-claude-code')).toBeVisible();
  await tab('Codex').click();
  await expect(tab('Codex')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#agent-codex')).toBeVisible();
  await expect(page.locator('#agent-claude-code')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(tab('OpenCode')).toBeFocused();
  await expect(page.locator('#agent-opencode')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.locator('#agent-your-own-agent')).toBeVisible();
  await page.goto('/kei/overview');
  await page.goto('/#agent-pi');
  await expect(tab('Pi')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#agent-pi')).toContainText('Pi needs kei-proxy serve running');
});

test('copy buttons copy the prompt, the commands and the install line', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.locator('#start .copy').click();
  await expect.poll(clipboard).toBe('curl -fsSL https://haikeilabs.com/install.sh | bash');
  const prompt = page.locator('#set-up-with-your-agent .copy');
  await prompt.click();
  await expect(prompt).toHaveText('Copied');
  await expect.poll(clipboard).toContain('Read https://docs.haikeilabs.com/get-started.md and follow it');
  await expect(prompt).toHaveText('Copy prompt');
  await page.locator('#agent-claude-code .agent-run .copy').first().click();
  await expect.poll(clipboard).toContain('kei connect claude-code --workspace Default');
  await page.goto('/examples/');
  await page.locator('.example-card .copy').first().click();
  await expect.poll(clipboard).toContain('Clone https://github.com/HaikeiLabs/agentware');
});

test('without JavaScript the tabs are links to seven stacked panels', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  for (const id of ids) await expect(page.locator(`#agent-${id}`)).toBeVisible();
  await expect(page.locator('.copy').first()).toBeHidden();
  await context.close();
});

test('the header opens the rollout section and the Examples page', async ({ page }) => {
  await page.goto('/kei/overview');
  await page.locator('.global-nav [data-menu="quickstart"] summary').click();
  await page.locator('.global-nav').getByRole('link', { name: 'Roll out to your organization' }).click();
  await expect(page).toHaveURL(/\/#rollout$/);
  await expect(page.locator('#rollout h2')).toBeInViewport();
  await page.locator('.global-nav [data-menu="build"] summary').click();
  await page.locator('.global-nav').getByRole('link', { name: 'Examples' }).click();
  await expect(page).toHaveURL(/\/examples\/$/);
  await expect(page.locator('.example-card')).toHaveCount(6);
});

test('denied pills are red in both themes, never amber', async ({ page }) => {
  await page.goto('/');
  for (const [theme, color] of [['light', 'rgb(185, 28, 28)'], ['dark', 'rgb(248, 113, 113)']]) {
    await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
    await expect(page.locator('#start .effect-pill-deny')).toHaveCSS('color', color);
  }
});

test('each section fits on one screen below the header at 1440 × 900, whichever agent is open', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const id of ids) {
    await page.locator(`a.agent-tab[href="#agent-${id}"]`).click();
    const heights = await page.locator('main > section').evaluateAll((list) => list.map((node) => [node.id, node.getBoundingClientRect().height]));
    for (const [name, height] of heights) expect(height, `${name} with ${id} open`).toBeLessThanOrEqual(900 - 56);
  }
});

test('brand review: pill font, selected tab, card gaps and padding', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const pill of await page.locator('.audit-sample .effect-pill').all()) await expect(pill).toHaveCSS('font-family', /^"?Inter/);
  const tab = page.locator('.agent-tab[aria-selected="true"]');
  const tint = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.background = 'color-mix(in srgb, var(--color-accent-text) 12%, transparent)';
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  await expect(tab).toHaveCSS('background-color', tint);
  for (const grid of ['#examples .example-grid', '#rollout .home-tiles', '#roadmap .home-tiles', '.path-grid']) await expect(page.locator(grid)).toHaveCSS('gap', '20px');
  await expect(page.locator('.example-card').first()).toHaveCSS('padding', '20px');
  await expect(page.locator('#examples')).toHaveCSS('margin-top', '64px');
  await expect(page.locator('.home-intro')).toHaveCSS('font-size', '20px');
});

test('the home and Examples page do not overflow between phone and desktop widths', async ({ page }) => {
  for (const width of [800, 801, 1024, 1100, 1101]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of ['/', '/examples/']) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${url} at ${width}px`).toBeLessThanOrEqual(0);
      const spill = await page.locator('.example-card, .home-tiles > li, .path-card').evaluateAll((cards) => Math.max(...cards.map((card) => card.scrollWidth - card.clientWidth)));
      expect(spill, `${url} cards at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('the sample audit records stay inside their card at every width', async ({ page }) => {
  for (const width of [1440, 1101, 1100, 1024, 960, 801, 800, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const spill = await page.locator('.audit-sample dl').evaluateAll((lists) => Math.max(...lists.map((list) => list.scrollWidth - list.clientWidth)));
    expect(spill, `${width}px`).toBeLessThanOrEqual(0);
  }
});

for (const theme of ['light', 'dark']) {
  for (const width of [1440, 375]) {
    test(`developer home and Examples screenshots, ${theme}, ${width}px`, async ({ page }) => {
      await setTheme(page, theme);
      await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
      for (const [name, url] of [['home', '/'], ['examples', '/examples/'], ['home-pi', '/#agent-pi']]) {
        await page.goto('about:blank');
        await page.goto(url);
        expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `${url} overflows`).toBe(false);
        const target = `e2e/screenshots/developer-${name}-${theme}-${width}.png`;
        if (name === 'home-pi') await page.locator('#pick-your-agent').screenshot({ path: target });
        else await page.screenshot({ path: target, fullPage: true });
      }
    });
  }
}
