// Page-height report (R32): the height of <main> on every sitemap page at desktop and mobile
// size, written to reports/page-heights.csv. `npm run measure:pages` builds the site first.
// The limit is only reported; it does not fail the run or CI yet.
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = path.join(repoRoot, 'reports', 'page-heights.csv');
const port = Number(process.env.PORT ?? 4194);
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 375, height: 812 } };
// One and a half desktop viewports.
export const PAGE_HEIGHT_LIMIT = 1350;

export function isOverLimit(desktop) {
  return desktop > PAGE_HEIGHT_LIMIT;
}

export function sitemapRoutes(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
}

function csvCell(value) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// Rows are { route, desktop, mobile } in px.
export function renderCsv(rows) {
  const sorted = [...rows].sort((a, b) => b.desktop - a.desktop || (a.route < b.route ? -1 : 1));
  const lines = sorted.map((row) => [row.route, row.desktop, row.mobile, isOverLimit(row.desktop) ? 'yes' : 'no'].map(csvCell).join(','));
  return `${['route,desktop_px,mobile_px,over_limit', ...lines].join('\n')}\n`;
}

export function summarize(rows) {
  const heights = rows.map((row) => row.desktop).sort((a, b) => a - b);
  const middle = Math.floor(heights.length / 2);
  const median = heights.length % 2 ? heights[middle] : Math.round((heights[middle - 1] + heights[middle]) / 2);
  return { pages: rows.length, over: heights.filter(isOverLimit).length, median };
}

async function startPreview() {
  const server = spawn(process.execPath, [path.join(repoRoot, 'scripts', 'preview.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', (code) => reject(new Error(`The preview server stopped with code ${code}; is port ${port} in use?`)));
  });
  return server;
}

async function measureMain(page, url) {
  const response = await page.goto(url, { waitUntil: 'load' });
  if (!response.ok()) throw new Error(`${url} returned ${response.status()}`);
  // Mermaid diagrams and course widgets render after load. Until then a widget holds only its placeholder text.
  await page.waitForFunction(() => [...document.querySelectorAll('.mermaid-wrap')].every((diagram) => diagram.querySelector('svg'))
    && [...document.querySelectorAll('[data-widget]')].every((widget) => widget.firstElementChild));
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(() => document.querySelector('main').scrollHeight);
}

async function measurePages(dist) {
  const { chromium } = await import('@playwright/test');
  const routes = sitemapRoutes(await readFile(path.join(dist, 'sitemap.xml'), 'utf8'));
  const server = await startPreview();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    // A page without its styles or scripts still has a height, only the wrong one.
    const missing = new Set();
    page.on('response', (response) => { if (response.status() >= 400) missing.add(response.url()); });
    const rows = [];
    for (const route of routes) {
      const row = { route };
      for (const [name, viewport] of Object.entries(viewports)) {
        await page.setViewportSize(viewport);
        row[name] = await measureMain(page, `http://127.0.0.1:${port}${route}`);
      }
      rows.push(row);
    }
    if (missing.size) throw new Error(`These assets did not load, so the heights are wrong:\n${[...missing].join('\n')}`);
    return rows;
  } finally {
    await browser.close();
    server.kill();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rows = await measurePages(path.join(repoRoot, 'dist'));
  await mkdir(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, renderCsv(rows));
  const { pages, over, median } = summarize(rows);
  console.log(`${pages} pages: ${over} over ${PAGE_HEIGHT_LIMIT} px at desktop, median ${median} px. Report: ${path.relative(repoRoot, reportPath)}`);
}
