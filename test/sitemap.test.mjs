import assert from 'node:assert/strict';
import test from 'node:test';
import { validateDescription } from '../scripts/check-sitemap.mjs';

test('published pages need unique, nonempty descriptions of at most 155 characters', () => {
  const descriptions = new Map();
  const check = (url, description) => validateDescription({ url, description, descriptions });
  check('/one', 'A useful description.');
  assert.throws(() => check('/two', ''), /description/i);
  assert.throws(() => check('/three', 'x'.repeat(156)), /description/i);
  assert.throws(() => check('/four', 'A useful description.'), /duplicate description/i);
  check('/five', 'x'.repeat(155));
});
