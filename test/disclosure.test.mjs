import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdown } from '../scripts/render.mjs';

const render = (body) => createMarkdown().render(body, {});
const table = '| Symptom | Fix |\n| --- | --- |\n| `pending` | Run sync |\n';

test('a Reference table line puts the table below it in a closed disclosure with an anchor', () => {
  const html = render(`Before.\n\n**Reference table:** Sync errors & \`fixes\` {#sync-errors}\n\n${table}\nAfter.\n`);
  assert.match(html, /<details class="disclosure" id="sync-errors">\s*<summary>Sync errors &amp; <code>fixes<\/code><\/summary>\s*<table>[\s\S]*<code>pending<\/code>[\s\S]*<\/table>\s*<\/details>\s*<p>After\.<\/p>/);
  assert.doesNotMatch(html, /Reference table:|\{#|<details[^>]* open/);
});

test('tables without the line stay in the page', () => {
  assert.doesNotMatch(render(table), /<details/);
  assert.doesNotMatch(render(`**Note:** a table\n\n${table}`), /<details/);
});

test('the build stops when the line has no anchor, no label or no table', () => {
  assert.throws(() => render(`**Reference table:** Sync errors\n\n${table}`), /Reference table.*Sync errors.*\{#anchor\}/);
  assert.throws(() => render(`**Reference table:** {#sync-errors}\n\n${table}`), /Reference table.*label/);
  assert.throws(() => render('**Reference table:** Sync errors {#sync-errors}\n\n1. A step\n'), /directly above a table.*Sync errors/);
});
