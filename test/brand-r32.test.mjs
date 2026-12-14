// Brand review fixes for the policies (#187) and courses (#189) splits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const flag = 'Connectors are behind a feature flag and may not be on for your organization.';

test('a request nothing matches splits into the coding agent asking and a red deny', async () => {
  const page = await read('content/kei/reference/how-kei-decides.md');
  assert.match(page, /\|"no · desktop"\| G\["The coding agent<br\/>asks"\]/);
  assert.match(page, /\|"no · SDK \(Agentware\)<br\/>or connector"\| H\["⊘ Deny · fail closed"\]/);
  assert.match(page, /class D,H deny\n\s*class G warn/);
});

test('connector data never passes through kei-proxy, which decides and releases the credential', async () => {
  const terms = await read('content/kei/reference/runtime-terms.md');
  assert.doesNotMatch(terms, /through Kei\b/);
  assert.match(terms, /Kei decides each call and releases the credential; the data never passes through `kei-proxy`\./);
  const effect = await read('content/kei/policies/how-policies-take-effect.md');
  assert.doesNotMatch(effect, /connector calls go through/);
  assert.match(effect, /returns a decision\. Connector data does not pass through it\./);
});

test('pages that introduce connectors say they are behind a feature flag', async () => {
  for (const file of ['runtime-terms', 'capability-targets']) assert.ok((await read(`content/kei/reference/${file}.md`)).includes(flag), file);
  assert.match(await read('content/kei/reference/use-kei-with-other-tools.md'), /\(\/kei\/connectors\/mcp-connectors\) \(connectors are behind a feature flag\)/);
});

test('product wording: tool calls, the kei CLI, step-by-step, and admins addressed as you', async () => {
  assert.doesNotMatch(await read('content/kei/reference/product-terms.md'), /every tool call/);
  for (const file of ['how-policies-are-distributed', 'cli-sign-in-errors']) assert.doesNotMatch(await read(`content/kei/reference/${file}.md`), /Kei CLI/, file);
  for (const file of ['run-your-agent-with-kei', 'hacker-news-research-agent']) assert.doesNotMatch(await read(`content/tutorials/${file}.md`), /step by step guides/, file);
  const answer = await read('content/kei/policies/answer-an-access-request.md');
  assert.match(answer, /^You can:$/m);
  assert.doesNotMatch(answer, /The admin can|Add you|your group/);
});

test('course styles keep the brand radii and the spacing scale, with no scroll-shade gradient', async () => {
  const course = await read('assets/course/course.css');
  assert.match(course, /\.lesson-parts \{[^}]*border-radius: 1rem/);
  assert.match(course, /\.course-rail a\[aria-current="true"\] \{ color: var\(--color-content\); \}/);
  const compare = await read('assets/course/widgets/compare.css');
  assert.doesNotMatch(compare, /gradient/);
  const gaps = await read('assets/course/widgets/gaps.css');
  assert.doesNotMatch(gaps, /gradient/);
  // 4 · 8 · 12 · 16 · 20 · 24: every gap, padding and margin in the rules the review lists.
  const scale = new Set(['0', '.25rem', '.5rem', '.75rem', '1rem', '1.25rem', '1.5rem']);
  const desktop = (css) => css.slice(css.search(/@media \(min-width/));
  const rule = (css, selector) => css.split('\n').find((line) => line.trim().startsWith(`${selector} {`)) ?? assert.fail(`no rule for ${selector}`);
  const site = await read('assets/site.css');
  const debug = desktop(await read('assets/course/widgets/debugger.css'));
  const runtime = desktop(await read('assets/course/widgets/rtdebugger.css'));
  for (const [css, selectors] of [
    [course, ['.course-pager a', '.lesson-parts li + li', '.course-parts', '.course-hub .tutorial-list', '.course-hub .tutorial-list a']],
    [site, ['.tutorial-list a', '.tutorial-list.is-compact a']],
    [compare, ['.compare-head']],
    [debug, ['.debugger-code', '.debugger-file, .debugger-vars h4', '.debugger-vars > div', '.debugger-timeline', '.debugger-timeline button']],
    [runtime, ['.rt-bar .rt-status', '.rt-timeline', '.rt-stop']],
  ]) {
    for (const selector of selectors) {
      for (const [, name, value] of rule(css, selector).matchAll(/(?<![\w-])(gap|padding|margin|margin-top|padding-left): ([^;]+);/g)) {
        for (const size of value.split(' ')) assert.ok(scale.has(size), `${selector} ${name}: ${size}`);
      }
    }
  }
});
