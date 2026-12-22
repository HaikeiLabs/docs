import assert from 'node:assert/strict';
import test from 'node:test';
import { PAGE_HEIGHT_LIMIT, isOverLimit, renderCsv, sitemapRoutes, summarize } from '../scripts/measure-pages.mjs';

test('a page is over the limit past 1,350 px at desktop, not at it', () => {
  assert.equal(PAGE_HEIGHT_LIMIT, 1350);
  assert.equal(isOverLimit(1349), false);
  assert.equal(isOverLimit(1350), false);
  assert.equal(isOverLimit(1351), true);
});

test('the report lists the tallest desktop page first and only desktop height decides over-limit', () => {
  const csv = renderCsv([
    { route: '/short', desktop: 800, mobile: 2400 },
    { route: '/tall', desktop: 2000, mobile: 3100 },
    { route: '/edge', desktop: 1350, mobile: 1900 },
  ]);
  assert.equal(csv, 'route,desktop_px,mobile_px,over_limit\n/tall,2000,3100,yes\n/edge,1350,1900,no\n/short,800,2400,no\n');
});

test('pages of equal height sort by route, so the report has a stable diff', () => {
  const csv = renderCsv([{ route: '/b', desktop: 900, mobile: 1 }, { route: '/a', desktop: 900, mobile: 1 }]);
  assert.deepEqual(csv.trimEnd().split('\n').slice(1).map((line) => line.split(',')[0]), ['/a', '/b']);
});

test('a cell with a comma, quote or newline is quoted', () => {
  const [, row] = renderCsv([{ route: '/a,"b"', desktop: 1, mobile: 2 }]).split('\n');
  assert.equal(row, '"/a,""b""",1,2,no');
});

test('the summary counts pages over the limit and takes the median desktop height', () => {
  const page = (desktop) => ({ route: `/${desktop}`, desktop, mobile: 0 });
  assert.deepEqual(summarize([page(3000), page(1000), page(1400)]), { pages: 3, over: 2, median: 1400 });
  assert.deepEqual(summarize([page(1000), page(1400), page(1300), page(3000)]), { pages: 4, over: 2, median: 1350 });
});

test('routes come from the sitemap loc entries', () => {
  const xml = '<urlset><url><loc>https://docs.haikeilabs.com/</loc></url><url><loc>https://docs.haikeilabs.com/kei/overview</loc></url></urlset>';
  assert.deepEqual(sitemapRoutes(xml), ['/', '/kei/overview']);
});
