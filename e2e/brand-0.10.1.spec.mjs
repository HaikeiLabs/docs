import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

// The debugger is on a part of the lesson; the fixture lesson has no parts.
const runtimePage = (info) => `/agentware/course/runtime/${info.project.name === 'fixture' ? '' : 'step-through-the-checks/'}`;

async function showPolicyOutcome(root, outcome) {
  const stops = root.locator('.rt-stop');
  for (let index = 0; index < await stops.count(); index += 1) {
    await stops.nth(index).click();
    const decision = root.locator('.rt-decision');
    if (await decision.count() && (await decision.innerText()).toLowerCase() === outcome.toLowerCase()) {
      return decision;
    }
  }
  throw new Error(`Could not find ${outcome} policy outcome in runtime trace`);
}

test('runtime debugger shows K2 deny and allow states with 0.10.1 tokens', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(runtimePage(info));
  const root = page.locator('#runtime [data-widget="rtdebugger"]');
  await expect(root.locator('.rt-stop')).not.toHaveCount(0);
  await mkdir('e2e/screenshots', { recursive: true });

  const denied = await showPolicyOutcome(root, '⊘ Denied');
  await expect(denied).toHaveCSS('background-color', 'rgb(254, 242, 242)');
  // Red with ⊘ is for denials only; a retry or a failed validation is an amber warning.
  for (const stop of await root.locator('.rt-stop.rt-deny').all()) {
    await expect(stop).toContainText('⊘');
    await expect(stop).toHaveCSS('background-color', 'rgb(254, 242, 242)');
  }
  await expect(root.locator('.rt-stop.rt-deny', { hasText: 'Denied' })).not.toHaveCount(0);
  const retry = root.locator('.rt-stop', { hasText: 'Retry' }).first();
  await expect(retry).toHaveCSS('background-color', 'rgb(255, 251, 235)');
  await expect(retry).not.toContainText('⊘');
  await root.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.resolve('e2e/screenshots/brand-0.10.1-deny-1440.png') });

  const allowed = await showPolicyOutcome(root, 'Allowed');
  await expect(allowed).toHaveCSS('background-color', 'rgb(236, 253, 245)');
  await root.scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.resolve('e2e/screenshots/brand-0.10.1-allow-1440.png') });
});
