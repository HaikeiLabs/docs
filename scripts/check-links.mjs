import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import { verbatimMarker } from './check-language.mjs';
import { draftMetadata, draftPaths } from './drafts.mjs';

const markdown = new MarkdownIt();

async function markdownFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(absolute, root));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push({ absolute, relativePath: path.relative(root, absolute).split(path.sep).join('/') });
  }
  return files;
}

function sourceTarget(destination, relativePath) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(destination) || destination.startsWith('#')) return null;
  const pageRoute = `/${relativePath.replace(/\.md$/, '')}`;
  const url = new URL(destination, `https://docs.haikeilabs.com${pageRoute}`);
  let pathname = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  if (pathname.replace(/\/$/, '') === 'builds/build-an-agent-you-can-trust') return 'builds/agent-course/index.md';
  if (['agentware', 'agentware/build', 'agentware/build/quickstart'].includes(pathname.replace(/\/$/, ''))) return 'agentware/build/overview.md';
  pathname = pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (!pathname) return null;
  if (!pathname.includes('.')) pathname += '.md';
  return path.posix.normalize(pathname);
}

export async function checkLinks(contentDir = new URL('../content/', import.meta.url).pathname) {
  const files = await markdownFiles(contentDir);
  const available = new Set(files.map((file) => file.relativePath));
  const broken = [];
  const sources = new Map(await Promise.all(files.map(async file => [file.relativePath, await readFile(file.absolute, 'utf8')])));
  const drafts = draftPaths(files.map(file => draftMetadata(file.relativePath, sources.get(file.relativePath))));
  for (const file of files) {
    const source = sources.get(file.relativePath);
    // Links in a verbatim historical copy are reproduced as written and are not checked.
    const start = verbatimMarker(source);
    const tokens = markdown.parse(start < 0 ? source : source.slice(0, start), {});
    for (const token of tokens) {
      if (token.type !== 'inline') continue;
      for (const child of token.children ?? []) {
        if (child.type !== 'link_open') continue;
        const destination = child.attrGet('href');
        // The renderer still rewrites these, but the raw Markdown twin would link a 404.
        if (destination.startsWith('/content/')) {
          broken.push(`${file.relativePath}: ${destination} is an old /content/ path; link the page's URL instead`);
          continue;
        }
        const target = sourceTarget(destination, file.relativePath);
        // A folder link (/builds/) resolves to that folder's index.md.
        const folderIndex = target?.replace(/\.md$/, '/index.md');
        const courseTarget = target?.replace(/^(agentware|evals)\/course\/(?!lessons\/|index\.md)(.+)\.md$/, '$1/course/lessons/$2.md')
          .replace(/^builds\/build-an-agent-you-can-trust\/(.+)\.md$/, 'builds/agent-course/lessons/$1.md');
        const resolved = available.has(target) ? target : available.has(folderIndex) ? folderIndex : courseTarget;
        if (target && !drafts.has(file.relativePath) && drafts.has(resolved)) broken.push(`${file.relativePath}: published page links to draft ${destination}`);
        if (target && !available.has(target) && !available.has(folderIndex) && !available.has(courseTarget)) broken.push(`${file.relativePath}: ${destination} -> ${target}`);
      }
    }
  }
  if (!available.has('agentware/build/overview.md')) broken.push('/agentware/ and /agentware/build/ require content/agentware/build/overview.md');
  if (broken.length) throw new Error(`Broken internal documentation links:\n${broken.join('\n')}`);
  return files.length;
}

const docsOrigin = 'https://docs.haikeilabs.com';

async function filesUnder(directory, root = directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesUnder(absolute, root));
    else if (entry.isFile()) files.push(path.relative(root, absolute).split(path.sep).join('/'));
  }
  return files;
}

// The URL a built file is served at: /kei/overview for kei/overview.html, /skills/ for skills/index.html.
function servedPath(file) {
  if (file === 'index.html') return '/';
  return `/${file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;
}

// Checks every internal link in the built HTML against the files, redirects and heading
// anchors the site serves. Returns the number of links checked; throws with the broken ones.
export async function checkBuiltLinks(outputDir) {
  const files = new Set(await filesUnder(outputDir));
  const redirects = new Map();
  if (files.has('_redirects')) {
    for (const line of (await readFile(path.join(outputDir, '_redirects'), 'utf8')).split(/\r?\n/)) {
      const [from, to] = line.trim().split(/\s+/);
      if (from && to && !redirects.has(from)) redirects.set(from, to);
    }
  }
  const pages = new Map();
  for (const file of files) if (file.endsWith('.html')) pages.set(file, await readFile(path.join(outputDir, file), 'utf8'));
  const anchors = new Map([...pages].map(([file, html]) => [file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))]));

  // The built file a path is served from, after redirects; null when it leaves the docs site.
  const resolve = (pathname) => {
    for (let hops = 0; redirects.has(pathname); hops += 1) {
      if (hops > 10) return undefined;
      const url = new URL(redirects.get(pathname), docsOrigin);
      if (url.origin !== docsOrigin) return null;
      pathname = url.pathname;
    }
    const name = decodeURIComponent(pathname).replace(/^\/+/, '');
    const candidates = name === '' || name.endsWith('/') ? [`${name}index.html`] : [name, `${name}.html`, `${name}/index.html`];
    return candidates.find((candidate) => files.has(candidate));
  };

  const broken = new Set();
  let checked = 0;
  for (const [file, html] of pages) {
    for (const [, raw] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      const href = raw.replaceAll('&amp;', '&');
      const url = new URL(href, `${docsOrigin}${servedPath(file)}`);
      if (url.origin !== docsOrigin) continue;
      checked += 1;
      const target = href.startsWith('#') ? file : resolve(url.pathname);
      if (target === null) continue;
      if (!target) broken.add(`${file}: ${href} (no such page)`);
      else if (url.hash.length > 1 && anchors.has(target) && !anchors.get(target).has(decodeURIComponent(url.hash.slice(1)))) broken.add(`${file}: ${href} (no such anchor)`);
    }
  }
  if (broken.size) throw new Error(`Broken links in the built docs:\n${[...broken].join('\n')}`);
  return checked;
}

export async function checkBuiltRoutes(outputDir) {
  for (const routeFile of ['agentware/index.html', 'agentware/build/index.html']) {
    try {
      if (!(await stat(path.join(outputDir, routeFile))).isFile()) throw new Error(`${routeFile} is not a file`);
    } catch (error) {
      throw new Error(`Broken Agentware section route: ${routeFile} is missing (${error.message})`);
    }
  }
  const redirects = await readFile(path.join(outputDir, '_redirects'), 'utf8');
  for (const route of ['/agentware /agentware/build/overview 301', '/agentware/ /agentware/build/overview 301', '/agentware/build /agentware/build/overview 301', '/agentware/build/ /agentware/build/overview 301', '/agentware/build/quickstart /agentware/build/overview 301', '/agentware/build/quickstart/ /agentware/build/overview 301']) {
    if (!redirects.split(/\r?\n/).includes(route)) throw new Error(`Broken Agentware section redirect: ${route}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  try {
    console.log(`Checked internal links in ${await checkLinks()} Markdown pages.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
