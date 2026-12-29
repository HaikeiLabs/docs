import { expect, test } from '@playwright/test';

const endpoint = 'https://api.haikeilabs.com/api/v1/bug-reports';
const cors = { 'access-control-allow-origin': '*' };

test.beforeEach(async ({}, info) => {
  test.skip(info.project.name !== 'chromium', 'checks the built site rather than fixture content');
});

async function setTheme(page, theme) {
  await page.addInitScript((value) => localStorage.setItem('haikei-theme', value), theme);
}

test('header menus open one at a time and close on Escape, outside click and focus leaving', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kei/overview');
  const menu = (name) => page.locator(`.site-header [data-menu="${name}"]`);
  await menu('documentation').locator('summary').click();
  await expect(menu('documentation').getByRole('link', { name: 'Claude Code' })).toBeVisible();
  await menu('learn').locator('summary').click();
  await expect(menu('learn').getByRole('link', { name: 'Research' })).toBeVisible();
  await expect(menu('documentation')).not.toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(menu('learn')).not.toHaveAttribute('open', '');
  await expect(menu('learn').locator('summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu('learn')).toHaveAttribute('open', '');
  // The far end of the heading: the open menu reaches close to its middle, and over it with wider fonts.
  await page.locator('main h1').click({ position: { x: 690, y: 20 } });
  await expect(menu('learn')).not.toHaveAttribute('open', '');
  await menu('build').locator('summary').click();
  await page.locator('.header-search input').focus();
  await expect(menu('build')).not.toHaveAttribute('open', '');
});

for (const width of [1440, 1100, 1024, 861, 801, 800, 375, 320]) {
  test(`the chrome fits at ${width}px and every menu is reachable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of ['/', '/kei/overview', '/agentware/course/tool-call/']) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${url} overflow`).toBeLessThanOrEqual(0);
      const items = await page.locator('.site-header > *').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).filter((box) => box.width > 1).map(({ left, right }) => ({ left, right })));
      for (let index = 1; index < items.length; index += 1) expect(items[index].left, `${url} header item ${index} overlaps`).toBeGreaterThanOrEqual(items[index - 1].right - 1);
      expect(items.at(-1).right, `${url} header is clipped`).toBeLessThanOrEqual(width);
      if (width <= 800) await page.getByRole('button', { name: 'Menu' }).click();
      // The GitHub and Discord icons show in the header, or in the Menu panel where there is one.
      for (const name of ['Haikei Labs on GitHub', 'Haikei on Discord']) await expect(page.locator(width <= 800 ? '#site-nav' : '.site-header').getByRole('link', { name })).toBeVisible();
      const scope = page.locator(width <= 800 ? '#site-nav' : '.site-header');
      await scope.locator('[data-menu="learn"] summary').click();
      await expect(scope.getByRole('link', { name: 'Builds' })).toBeVisible();
      const box = await scope.locator('[data-menu="learn"] .site-menu-panel').boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
  });
}

test('the page, the band and the footer share their edges: 80rem wide, 32px gutters, 20px on mobile', async ({ page }) => {
  for (const [width, gutter] of [[1440, 112], [1280, 32], [1024, 32], [801, 32], [640, 32], [639, 20], [375, 20]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/kei/overview');
    const edges = await page.evaluate(() => ['.layout', '.community-band .page-width', '.site-footer .page-width'].map((selector) => {
      const node = document.querySelector(selector), box = node.getBoundingClientRect(), style = getComputedStyle(node);
      return [box.left + parseFloat(style.paddingLeft), innerWidth - box.right + parseFloat(style.paddingRight)];
    }));
    for (const edge of edges) expect(edge, `${width}px`).toEqual([gutter, gutter]);
  }
});

test('the 404 page keeps its mobile spacing on mobile only', async ({ page }) => {
  const top = () => page.locator('.not-found-page .content').evaluate((node) => [getComputedStyle(node).display, getComputedStyle(node).paddingTop]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/404.html');
  expect(await top()).toEqual(['block', '32px']);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await top()).toEqual(['block', '64px']);
});

test('the home shows no sidebar on desktop and keeps it in the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('#site-nav')).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#site-nav [data-nav-product="kei"]')).toBeVisible();
});

test('feedback posts the guest report as multipart without credentials and says thanks quietly', async ({ page }) => {
  let sent;
  await page.route(endpoint, async (route) => {
    sent = { method: route.request().method(), headers: await route.request().allHeaders(), body: route.request().postDataBuffer().toString() };
    await route.fulfill({ status: 201, headers: cors, json: { name: 'bug-reports/x', id: 'x', create_time: '2026-12-11T12:00:00Z', source: 'docs' } });
  });
  await page.goto('/builds/build-an-agent-you-can-trust/setup/?ref=x#top');
  const form = page.locator('.feedback-form');
  await page.locator('.feedback summary').click();
  await form.getByRole('radio', { name: 'Not helpful' }).check();
  await form.getByLabel('What should we change?').fill('Step 2 lost me.');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('.feedback [role="status"]')).toHaveText('Thanks. Your feedback went to the team.');
  await expect(form).toBeHidden();
  const field = (name) => sent.body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`))?.[1];
  expect(sent.method).toBe('POST');
  expect(sent.headers['content-type']).toMatch(/^multipart\/form-data; boundary=/);
  expect(sent.headers.cookie).toBeUndefined();
  expect(sent.headers.authorization).toBeUndefined();
  expect(field('source')).toBe('docs');
  expect(field('page')).toBe('/builds/build-an-agent-you-can-trust/setup/');
  expect(field('description').replaceAll('\r\n', '\n')).toBe('Not helpful\nPage: /builds/build-an-agent-you-can-trust/setup/\n\nStep 2 lost me.');
});

for (const [name, respond] of [
  ['a rate limit', (route) => route.fulfill({ status: 429, headers: { ...cors, 'retry-after': '600' }, json: { error: { code: 429 } } })],
  ['a server error', (route) => route.fulfill({ status: 503, headers: cors, body: '' })],
  ['a network failure', (route) => route.abort()],
]) {
  test(`feedback shows a plain error with a Discord link on ${name} and keeps the text`, async ({ page }) => {
    await page.route(endpoint, respond);
    await page.goto('/kei/overview');
    await page.locator('.feedback summary').click();
    await page.getByLabel('What should we change?').fill('Keep me');
    await page.getByRole('button', { name: 'Send' }).click();
    const error = page.locator('.feedback [role="alert"]');
    await expect(error).toContainText(name === 'a rate limit' ? 'Too many reports' : 'didn’t send');
    await expect(error.getByRole('link')).toHaveAttribute('href', 'https://discord.gg/g6QaTYWXDa');
    await expect(page.getByLabel('What should we change?')).toHaveValue('Keep me');
    await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
  });
}

test('an empty form asks for a choice or text and sends nothing', async ({ page }) => {
  let calls = 0;
  await page.route(endpoint, (route) => { calls += 1; return route.abort(); });
  await page.goto('/kei/overview');
  await page.locator('.feedback summary').click();
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.locator('.feedback [role="alert"]')).toContainText('Choose Helpful or Not helpful');
  expect(calls).toBe(0);
});

for (const theme of ['light', 'dark']) {
  test(`chrome screenshots, ${theme}`, async ({ page }) => {
    await setTheme(page, theme);
    const shot = (name) => `e2e/screenshots/chrome-${name}-${theme}`;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.screenshot({ path: `${shot('home')}-1440.png`, fullPage: true });
    for (const name of ['documentation', 'build', 'learn']) {
      await page.locator(`.site-header [data-menu="${name}"] summary`).click();
      await page.screenshot({ path: `${shot(`header-${name}`)}-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 560 } });
    }
    await page.keyboard.press('Escape');
    await page.goto('/agentware/course/tool-call/');
    await page.locator('.feedback summary').click();
    await page.mouse.move(0, 0);
    await page.locator('.community-band').screenshot({ path: `${shot('band')}-1440.png` });
    await page.locator('.site-footer').screenshot({ path: `${shot('footer')}-1440.png` });
    await page.goto('/research/');
    await page.screenshot({ path: `${shot('research-nav')}-1440.png` });
    // Tall enough that the sticky header does not cover the band.
    await page.setViewportSize({ width: 375, height: 1600 });
    await page.goto('/kei/overview');
    await page.locator('.feedback summary').click();
    await page.locator('.community-band').screenshot({ path: `${shot('band')}-375.png` });
    await page.locator('.site-footer').screenshot({ path: `${shot('footer')}-375.png` });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#site-nav [data-menu="documentation"] summary').click();
    await page.screenshot({ path: `${shot('header-menu')}-375.png` });
  });
}
