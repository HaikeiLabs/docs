import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHeaders } from './headers.mjs';
import { searchSection } from './build.mjs';
import { stripHtmlComments } from './render.mjs';

const baseUrl = process.env.DOCS_BASE_URL ?? 'http://127.0.0.1:4192';
const origin = 'https://docs.haikeilabs.com';
let server;
const decode = value => value.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[entity]);
export function assertCleanMarkdown(markdown, name) {
  if (stripHtmlComments(markdown) !== markdown) throw new Error(`${name} contains an HTML comment outside code`);
}
export function validateDescription({ url, description, descriptions }) {
  if (typeof description !== 'string' || !description.trim()) throw new Error(`${url} has a missing description`);
  if (description.length > 155) throw new Error(`${url} has a description of ${description.length} characters; maximum is 155`);
  if (descriptions.has(description)) throw new Error(`duplicate description: ${descriptions.get(description)} and ${url}`);
  descriptions.set(description, url);
}
export function validatePageMetadata({ url, title, schemas, titles }) {
  if (titles.has(title)) throw new Error(`duplicate title ${title}: ${titles.get(title)} and ${url}`);
  titles.set(title, url);
  for (const schema of schemas.filter(item => item['@type'] === 'HowTo')) {
    if (!Array.isArray(schema.step) || !schema.step.length || schema.step.some(step => !step.name || !step.url)) throw new Error(`${url} has a HowTo without named steps and URLs`);
  }
}
const get = async (url, options) => {
  const response = await fetch(`${baseUrl}${url}`, { redirect: 'manual', ...options });
  if (response.status !== 200) throw new Error(`${url} returned ${response.status}, expected 200`);
  return response;
};

async function main() {
  if (!process.env.DOCS_BASE_URL) {
    server = spawn(process.execPath, ['scripts/preview.mjs'], { env: { ...process.env, PORT: '4192' }, stdio: ['ignore', 'pipe', 'pipe'] });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Preview server did not start')), 10000);
      server.stdout.once('data', () => { clearTimeout(timer); resolve(); });
      server.once('exit', code => { clearTimeout(timer); reject(new Error(`Preview server exited: ${code}`)); });
    });
  }
  const sitemap = await (await get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => decode(url));
  if (!urls.length || new Set(urls).size !== urls.length) throw new Error('Sitemap is empty or has duplicate URLs');
  const llms = await (await get('/llms.txt')).text();
  const fullResponse = await get('/llms-full.txt');
  if (!/^text\/plain\b/i.test(fullResponse.headers.get('content-type') ?? '')) throw new Error('llms-full.txt has the wrong content type');
  if (!fullResponse.headers.get('cache-control')) throw new Error('llms-full.txt is missing a cache rule');
  const full = await fullResponse.text();
  assertCleanMarkdown(full, '/llms-full.txt');
  if (!process.env.DOCS_BASE_URL) {
    const rules = parseHeaders(await readFile(`${process.env.PREVIEW_DIR ?? 'dist'}/_headers`, 'utf8'));
    if (rules.length > 100) throw new Error(`_headers has ${rules.length} rules; maximum is 100`);
  }
  if (!llms.includes(`${origin}/llms-full.txt`)) throw new Error('llms.txt does not link to llms-full.txt');
  const listed = [...llms.matchAll(/^- \[([^\]]+)\]\((https:\/\/docs\.haikeilabs\.com[^)]+)\) · Markdown: https:\/\/docs\.haikeilabs\.com(\/[^\s]+)$/gm)];
  const inventory = await (await get('/markdown-copies.json')).json();
  if (!Array.isArray(inventory) || inventory.some(copy => typeof copy !== 'string' || !copy.startsWith('/') || !copy.endsWith('.md'))) throw new Error('Invalid Markdown copy inventory');
  if (listed.some(entry => !inventory.includes(entry[3]))) throw new Error('Markdown copy inventory omits a listed page');
  const checkedCopies = new Set();
  const listedUrls = listed.map(entry => entry[2]);
  if (urls.length !== listedUrls.length || urls.some(url => !listedUrls.includes(url)) || new Set(listedUrls).size !== listedUrls.length) throw new Error('llms.txt and sitemap URLs differ');
  for (const group of ['Get started', 'Builds', 'Agentware', 'Kei', 'Learn', 'Resources']) if (!llms.includes(`## ${group}\n`)) throw new Error(`llms.txt is missing ${group}`);
  let group = '';
  for (const line of llms.split('\n')) {
    if (line.startsWith('## ')) group = line.slice(3);
    const url = line.match(/^- \[[^\]]+\]\((https:\/\/docs\.haikeilabs\.com[^)]+)\)/)?.[1];
    if (!url) continue;
    const route = new URL(url).pathname;
    const expected = searchSection(route);
    if (group !== expected) throw new Error(`${url} is listed under ${group}, expected ${expected}`);
  }
  const robots = await (await get('/robots.txt')).text();
  const groups = robots.split(/(?=^User-agent:)/im);
  for (const crawler of ['GPTBot', 'ChatGPT-User', 'ClaudeBot', 'Google-Extended', 'PerplexityBot']) {
    const relevant = groups.filter(group => new RegExp(`^User-agent:\\s*(?:\\*|${crawler})\\s*$`, 'im').test(group));
    if (!relevant.length || relevant.some(group => /^Disallow:\s*\S+/im.test(group))) throw new Error(`robots.txt blocks ${crawler}`);
  }
  let position = 0;
  const titles = new Map();
  const descriptions = new Map();
  for (const [, title, url, markdown] of listed) {
    const route = new URL(url).pathname;
    const response = await get(route);
    const html = await response.text();
    const actualTitle = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '');
    if (route !== '/' && (actualTitle.length > 60 || !actualTitle.endsWith(' · Haikei docs') || / \| Agentware| · Haikei docs · Haikei docs/.test(actualTitle))) throw new Error(`${url} has invalid title: ${actualTitle}`);
    if ([...html.matchAll(/<h1\b/gi)].length !== 1) throw new Error(`${url} does not have exactly one H1`);
    if (html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] !== url) throw new Error(`${url} has an incorrect canonical URL`);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(([, json]) => JSON.parse(json));
    const descriptionTags = [...html.matchAll(/<meta name="description" content="([^"]*)"\s*\/?>/gi)];
    if (descriptionTags.length !== 1) throw new Error(`${url} must have exactly one description`);
    const description = decode(descriptionTags[0][1]);
    validateDescription({ url, description, descriptions });
    validatePageMetadata({ url, title: actualTitle, schemas, titles });
    const breadcrumb = schemas.find(schema => schema['@type'] === 'BreadcrumbList');
    if (!breadcrumb || breadcrumb.itemListElement.at(-1)?.item !== url) throw new Error(`${url} has an incorrect breadcrumb`);
    const types = schemas.map(schema => schema['@type']);
    if (route !== '/' && !types.some(type => ['HowTo', 'Course', 'TechArticle', 'CollectionPage'].includes(type))) throw new Error(`${url} is missing page structured data`);
    const copyResponse = await get(markdown);
    if (!/noindex/i.test(copyResponse.headers.get('x-robots-tag') ?? '')) throw new Error(`${markdown} is missing X-Robots-Tag: noindex`);
    const copy = await copyResponse.text();
    assertCleanMarkdown(copy, markdown);
    checkedCopies.add(markdown);
    const header = `# ${title}\n\n${url}\n\n`;
    const found = full.indexOf(header, position);
    if (found < position || full.slice(found + header.length, found + header.length + copy.length) !== copy) throw new Error(`${url} is missing or out of order in llms-full.txt`);
    position = found + header.length + copy.length;
  }
  for (const markdown of inventory) {
    if (checkedCopies.has(markdown)) continue;
    const response = await fetch(`${baseUrl}${markdown}`, { redirect: 'manual' });
    if (response.status >= 300 && response.status < 400) continue;
    if (response.status !== 200) throw new Error(`${markdown} returned ${response.status}, expected 200 or redirect`);
    assertCleanMarkdown(await response.text(), markdown);
  }
  console.log(`Checked ${urls.length} sitemap pages, Markdown copies, structured data, robots, and agent indexes; llms-full.txt is ${Buffer.byteLength(full)} bytes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { await main(); } catch (error) { console.error(error.message); process.exitCode = 1; } finally { server?.kill(); }
}
