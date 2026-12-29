import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { newestUpdated, readLatestAgentware } from './course-version.mjs';
import { defaultCompatFile, formatWarning } from './course-validate.mjs';
import { courseConfigs, courseJsonLd, lessonMarkdownCopy, lessonMeta, loadCourse, partMeta, playgroundHref, renderCourseHub, renderCourseRail, renderLesson, renderPlaygroundCard } from './course.mjs';
import { createMarkdown, escapeHtml, neighbours, renderKeiIntroduction, renderToc, stripHtmlComments, stripLeadingTitle } from './render.mjs';
import { examples, exampleCards, examplesMarkdown } from './examples.mjs';
import { homeBody, homeMarkdown } from './home.mjs';
import { communityBand, externalArrow, mobileMenu, nvidiaBadge, siteFooter, siteHeader } from './chrome.mjs';
import { appLink, consoleUrl, docsUrl, githubUrl, siteUrl } from './links.mjs';
import { closeLink, externalAttrs, openLink } from './external-links.mjs';
import { mergedGuideRedirects, mergedRedirects, movedGuideRedirects, movedBuildRedirects } from './redirects.mjs';
import { papers, splitPaper } from './papers.mjs';
import { checkBuiltLinks, checkBuiltRoutes, checkLinks } from './check-links.mjs';
import { draftPaths } from './drafts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const markdown = createMarkdown();
export { appLink };
// C4: one GA4 property across haikeilabs.com, docs, app and playground. Plain gtag.js, no GTM.
export const GA4_MEASUREMENT_ID = 'G-EV3X1G9P73';
const repoUrl = `${githubUrl}/docs`;
// Standalone tutorials only. In a course the card goes on the last lesson, never the hub (B3, D2b).
const playgroundCards = {
  'builds/deny-a-tool-in-your-code.md': { path: '/policy', tool: 'Policy playground', placement: 'docs-tutorial-trust-playground', description: 'Try allow and deny rules on a tool call before you wire policies into your agent.' },
  'builds/hacker-news-research-agent.md': { path: '/builder/task', tool: 'Agent builder', placement: 'docs-tutorial-hacker-news-playground', description: 'Build an agent that reads today’s top Hacker News stories and answers questions about them.' },
};
const playgroundCardFor = page => playgroundCards[page.relativePath] ? renderPlaygroundCard(playgroundCards[page.relativePath]) : '';
const allowedTypes = new Set(['read-and-use', 'make-and-maintain', 'reference']);
const allowedProducts = new Set(['kei', 'agentware']);
// Sidebar groups are named by task, not by product part (R20, mockup board 2b). A page
// picks one of its product's groups with nav_group. Learn and Research group by path.
const navGroups = {
  agentware: ['Get started', 'Add permissions and audit', 'Guides', 'Reference'],
  kei: ['Overview', 'Get started', 'Roll out to your organization', 'Write policies', 'Connect data', 'See what happened', 'Manage agents', 'Workspaces', 'Runtime', 'Troubleshooting', 'Guides', 'How Kei works', 'Custom connectors', 'Reference'],
};
// Groups left out of the sidebar, search, sitemap.xml and llms.txt. Their pages still open at their own
// addresses, for the customers who have the feature. Remove a name here to show the group again.
export const hiddenNavGroups = new Set(['Connect data', 'Custom connectors']); // Connectors are behind a feature flag.
// Short steps that other pages link to. They stay out of the sidebar and index.json.
const foldedKeiSteps = new Set(['kei/get-started/give-a-group-access.md', 'kei/get-started/sign-in.md']);
const courseNavLabels = { agentware: 'Intro to tool calls', evals: 'Evaluate an AI agent', agent: 'Build an agent you can trust' };
// The order of the sidebar's product switch. navSections sets the reading order (previous/next, index.json).
const navProducts = [['kei', 'Kei'], ['agentware', 'Agentware'], ['learn', 'Learn'], ['research', 'Research']];
const maxDescriptionLength = 160;
// C5 share card. design-system exports it; copy it into assets/social/ (no runtime fetch).
const shareCardPath = '/assets/social/share-docs-1200x627.png';
const shareCard = { path: shareCardPath, width: 1200, height: 627, alt: 'Haikei Labs docs. Build, use and protect AI agents.' };
// The course share card: assets/images/course-og.svg, rendered by scripts/course-og.mjs.
const courseCard = { path: '/assets/images/course-og.png', width: 1200, height: 630, alt: 'Agentware course: Intro to tool calls. Haikei Labs.' };
const siteName = 'Haikei docs';
// Docs home head and H1: the p-docs row of the PAGES table (study.txt 1116).
const homeTitle = 'Haikei docs: build, use and protect AI agents';
const homeDescription = 'Guides for Agentware, Haikei Skills and Kei: build an AI agent, use it with your coding assistant, and add permissions and audit.';
// C3a paths. Peers write these pages; until one lands, links fall back to a page that exists.
const retiredBuildPath = 'builds/hacker-news-research-agent.md';
const bringYourAgentPath = 'kei/get-started/bring-your-agent.md';
// The Kei section opens on this overview: the Documentation menu's Overview link and the first Kei sidebar entry.
const keiOverviewPath = 'kei/overview.md';
// The Examples page (R17): scripts/examples.mjs fills its marker line, in the HTML and the Markdown copy.
const examplesPath = 'examples/index.md';
const examplesMarker = '<!-- examples -->';

function isoDate(value) {
  if (value instanceof Date && !Number.isNaN(value.valueOf())) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value : '';
}

function validIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function validatePage(relativePath, raw) {
  const frontMatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontMatter) throw new Error(`${relativePath}: page must start with YAML front matter`);
  let parsed;
  try {
    parsed = { data: YAML.parse(frontMatter[1]) ?? {}, content: raw.slice(frontMatter[0].length) };
  } catch (error) {
    throw new Error(`${relativePath}: invalid front matter: ${error.message}`);
  }
  const data = parsed.data;
  for (const key of ['title', 'description', 'type', 'product']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) throw new Error(`${relativePath}: front matter requires a non-empty ${key}`);
  }
  const descriptionLength = data.description.trim().length;
  if (descriptionLength > maxDescriptionLength) throw new Error(`${relativePath}: description is ${descriptionLength} characters; keep it to ${maxDescriptionLength} or fewer`);
  if (!allowedTypes.has(data.type)) throw new Error(`${relativePath}: type must be read-and-use, make-and-maintain, or reference`);
  if (!allowedProducts.has(data.product)) throw new Error(`${relativePath}: product must be kei or agentware`);
  if (data.draft !== undefined && typeof data.draft !== 'boolean') throw new Error(`${relativePath}: draft must be a boolean`);
  if (data.nav_group !== undefined && !navGroups[data.product].includes(data.nav_group)) throw new Error(`${relativePath}: nav_group must be one of ${navGroups[data.product].join(', ')}`);
  if (data.seo_title !== undefined && (typeof data.seo_title !== 'string' || !data.seo_title.trim())) throw new Error(`${relativePath}: seo_title must be a non-empty string`);
  if (data.nav_title !== undefined && (typeof data.nav_title !== 'string' || !data.nav_title.trim())) throw new Error(`${relativePath}: nav_title must be a non-empty string`);
  if (data.nav_parent !== undefined && (typeof data.nav_parent !== 'string' || !data.nav_parent.trim())) throw new Error(`${relativePath}: nav_parent must be a content path without .md, like kei/workspaces`);
  if (data.nav_order !== undefined && (!Number.isInteger(data.nav_order) || data.nav_order < 0)) throw new Error(`${relativePath}: nav_order must be a non-negative integer`);
  const parts = relativePath.split('/');
  // Product-root hub pages (content/<product>/<slug>.md) are allowed alongside section pages.
  if (['kei', 'agentware'].includes(parts[0]) && (parts.length < 2 || parts.length > 3)) throw new Error(`${relativePath}: pages must use content/${parts[0]}/<slug>.md or content/${parts[0]}/<section>/<slug>.md`);
  if (parts[0] === 'kei' && data.product !== 'kei') throw new Error(`${relativePath}: Kei pages require product: kei`);
  if (parts[0] === 'agentware' && data.product !== 'agentware') throw new Error(`${relativePath}: agentware pages require product: agentware`);
  if (parts[0] === 'builds' && parts.length !== 2 && relativePath !== 'builds/agent-course/index.md') throw new Error(`${relativePath}: tutorials must use content/builds/<slug>.md`);
  if (parts[0] === 'quickstart' && parts.length !== 2) throw new Error(`${relativePath}: quickstarts must use content/quickstart/<slug>.md`);
  if (parts[0] === 'research' && parts.length !== 2) throw new Error(`${relativePath}: research pages must use content/research/<slug>.md`);
  if (!['kei', 'agentware', 'evals', 'builds', 'guides', 'research', 'quickstart'].includes(parts[0]) && !['skills.md', 'get-started.md', examplesPath].includes(relativePath)) throw new Error(`${relativePath}: unsupported content directory`);

  const validated = isoDate(data.validated);
  const validatedWith = typeof data.validated_with === 'string' ? data.validated_with.trim() : '';
  if (data.type === 'make-and-maintain' && !validated) throw new Error(`${relativePath}: make-and-maintain pages require validated: YYYY-MM-DD`);
  if (data.type === 'make-and-maintain' && !validatedWith) throw new Error(`${relativePath}: make-and-maintain pages require validated_with: kei vX.Y.Z`);
  if ((validated || validatedWith) && (!validIsoDate(validated) || !/^kei v\d+\.\d+\.\d+$/.test(validatedWith))) {
    throw new Error(`${relativePath}: validated must be a real YYYY-MM-DD date and validated_with must match kei vX.Y.Z`);
  }
  if (data.order !== undefined && !(Number.isInteger(data.order) && data.order > 0)) throw new Error(`${relativePath}: order must be a positive integer`);
  return { ...data, seo_title: data.seo_title?.trim(), nav_title: data.nav_title?.trim(), nav_group: data.nav_group ?? 'Reference', nav_order: data.nav_order, nav_parent: data.nav_parent && `${data.nav_parent.trim()}.md`, validated, validated_with: validatedWith, body: parsed.content, relativePath };
}

// A published overview can list a draft part. Keep its raw copy consistent with
// the rendered page, while preserving unchanged Markdown byte for byte.
function visiblePartsCopy(raw, visibleParts) {
  if (!Array.isArray(visibleParts)) return raw;
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return raw;
  const document = YAML.parseDocument(match[1]);
  const parts = document.get('parts', true)?.toJSON();
  if (!Array.isArray(parts) || (parts.length === visibleParts.length && parts.every((part, index) => part === visibleParts[index]))) return raw;
  document.set('parts', visibleParts);
  return `---\n${document.toString()}---\n${raw.slice(match[0].length)}`;
}

async function markdownFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory() && !['agentware/course/lessons', 'evals/course/lessons', 'builds/agent-course/lessons'].includes(path.relative(root, absolute).split(path.sep).join('/'))) files.push(...await markdownFiles(absolute, root));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push({ absolute, relativePath: path.relative(root, absolute).split(path.sep).join('/') });
  }
  return files;
}

// Folder URLs (C3): content/<dir>/index.md is /<dir>/, and skills.md is /skills/.
// Every other page drops .md (/kei/get-started/sign-in).
const folderPages = new Set(['skills.md']);
function pageHref(page) {
  if (page.canonicalPath) return page.canonicalPath;
  if (page.course && courseConfigs[page.course]) return courseConfigs[page.course].base;
  if (page.relativePath.endsWith('/index.md')) return `/${page.relativePath.slice(0, -'index.md'.length)}`;
  if (page.relativePath.startsWith('guides/')) return `/${page.relativePath.replace(/\.md$/, '')}/`;
  if (folderPages.has(page.relativePath)) return `/${page.relativePath.replace(/\.md$/, '')}/`;
  return `/${page.relativePath.replace(/\.md$/, '')}`;
}

// A folder URL is served from <dir>/index.html, every other page from <path>.html.
function pageOutputPath(page) {
  const href = pageHref(page).slice(1);
  return href.endsWith('/') ? `${href}index.html` : `${href}.html`;
}

function pageSlug(page) {
  return pageHref(page).slice(1).replace(/\/$/, '');
}

function navTitle(page) {
  if (page.relativePath === 'builds/index.md') return 'Start here';
  return page.nav_title ?? courseNavLabels[page.course] ?? page.title.replace(/ \| .+$/, '');
}

function navProduct(page) {
  if (page.section === 'guides' || page.relativePath.startsWith('guides/') || page.relativePath.startsWith('builds/') || page.relativePath.startsWith('evals/course/') || page.relativePath.startsWith('agentware/course/')) return 'learn';
  if (page.relativePath.startsWith('research/')) return 'research';
  return page.product === 'agentware' ? 'agentware' : 'kei';
}

// A page with nav_parent sits under that page in the sidebar, right after it in reading order.
function nestPages(sectionPages) {
  return sectionPages.filter((page) => !page.nav_parent)
    .flatMap((page) => [page, ...sectionPages.filter((child) => child.nav_parent === page.relativePath)]);
}

// Nesting is one level deep and stays inside one sidebar group, so no page can drop out of the sidebar.
function checkNavParents(pages) {
  for (const page of pages.filter((entry) => entry.nav_parent)) {
    const parent = pages.find((entry) => entry.relativePath === page.nav_parent);
    if (!parent) throw new Error(`${page.relativePath}: nav_parent ${page.nav_parent} is not a page`);
    if (parent.nav_parent) throw new Error(`${page.relativePath}: nav_parent ${page.nav_parent} is nested itself; use its parent`);
    if (navProduct(parent) !== navProduct(page) || parent.nav_group !== page.nav_group) throw new Error(`${page.relativePath}: nav_parent ${page.nav_parent} must be in the same nav_group`);
  }
}

// Sidebar sections in display order: [{ product, label, group, pages }], empty sections dropped.
// Explicit nav_order is preferred; the legacy `order` field remains supported during migration.
function navSections(pages) {
  const sections = [];
  const learn = pages.filter((page) => navProduct(page) === 'learn' && page.relativePath !== retiredBuildPath);
  const courses = learn.filter((page) => ['agentware/course/index.md', 'evals/course/index.md'].includes(page.relativePath));
  const tutorialsIndex = learn.find((page) => page.relativePath === 'builds/index.md');
  // The courses in order, then the shorter guides.
  const learnPages = [tutorialsIndex, courses.find((page) => page.course === 'agentware'), courses.find((page) => page.course === 'evals')].filter(Boolean);
  const tutorialPages = learn.filter((page) => (page.relativePath.startsWith('builds/') || page.relativePath.startsWith('guides/') || page.section === 'guides') && page.relativePath !== 'builds/index.md')
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  if (learnPages.length) sections.push({ product: 'learn', label: 'Learn', group: 'Courses', pages: learnPages });
  if (tutorialPages.length) sections.push({ product: 'learn', label: 'Learn', group: 'Builds', pages: tutorialPages });
  const keiOverview = pages.find((page) => page.relativePath === keiOverviewPath);
  for (const [product, label] of [['agentware', 'Agentware'], ['kei', 'Kei']]) {
    for (const group of navGroups[product].filter((name) => !hiddenNavGroups.has(name))) {
      const sectionPages = pages.filter((page) => navProduct(page) === product && page.nav_group === group && page.relativePath !== keiOverviewPath
        && !(product === 'kei' && foldedKeiSteps.has(page.relativePath)));
      sectionPages.sort((a, b) => (a.nav_order ?? a.order ?? Number.MAX_SAFE_INTEGER) - (b.nav_order ?? b.order ?? Number.MAX_SAFE_INTEGER) || a.relativePath.localeCompare(b.relativePath));
      if (product === 'kei' && group === 'Overview' && keiOverview) sectionPages.unshift(keiOverview);
      if (sectionPages.length) sections.push({ product, label, group, pages: nestPages(sectionPages) });
    }
  }
  // R25: the papers have their own tree and stay out of the Kei reference group.
  const research = pages.filter((page) => navProduct(page) === 'research')
    .sort((a, b) => (a.nav_order ?? Number.MAX_SAFE_INTEGER) - (b.nav_order ?? Number.MAX_SAFE_INTEGER) || a.relativePath.localeCompare(b.relativePath));
  if (research.length) sections.push({ product: 'research', label: 'Research', group: 'Papers', pages: research });
  return sections;
}

// A long paper (scripts/papers.mjs), guide or tutorial is one sidebar entry; its sections follow it in reading order.
const withSections = (page) => [page, ...(page.sections ?? [])];

// A guide or tutorial split by task (R32) lists its other pages, in reading order, as `parts` in its front matter.
// They leave the sidebar and the Learn index and become the sections of the guide or tutorial.
export function attachGuideParts(pages) {
  const partPath = (page, slug) => `${path.posix.dirname(page.relativePath)}/${slug}.md`;
  const owners = new Map();
  for (const guide of pages.filter((page) => page.parts !== undefined)) {
    if (!/^(guides|builds|agentware\/guides|kei\/guides)\//.test(guide.relativePath) || !Array.isArray(guide.parts)) throw new Error(`${guide.relativePath}: parts must be a list of page slugs, on a page in content/guides/, content/builds/, content/agentware/guides/ or content/kei/guides/`);
    for (const slug of guide.parts) {
      const part = pages.find((page) => page.relativePath === partPath(guide, slug));
      if (!part || part.parts || owners.has(part)) throw new Error(`${guide.relativePath}: part "${slug}" must be one page in the same folder that no other page lists`);
      owners.set(part, guide);
    }
  }
  return pages.filter((page) => !owners.has(page)).map((page) => page.parts
    ? { ...page, sections: page.parts.map((slug) => ({ ...pages.find((part) => part.relativePath === partPath(page, slug)), guide: page.relativePath })) }
    : page);
}

function orderedPages(pages) {
  return navSections(pages).flatMap((section) => section.pages).flatMap(withSections);
}

// Ties would fall back to path order, so each nav_order is used once per sidebar group.
function checkNavOrder(pages) {
  const clashes = [];
  const groups = new Map();
  for (const page of pages) {
    if (page.nav_order === undefined) continue;
    const group = `${navProduct(page)}\0${page.nav_group}`;
    const seen = groups.get(group) ?? new Map();
    const first = seen.get(page.nav_order);
    const label = navProducts.find(([product]) => product === navProduct(page))?.[1] ?? 'Learn';
    if (first) clashes.push(`${label} · ${page.nav_group}: nav_order ${page.nav_order} is used by ${first.relativePath} and ${page.relativePath}`);
    else seen.set(page.nav_order, page);
    groups.set(group, seen);
  }
  if (clashes.length) throw new Error(`Duplicate nav_order values:\n${clashes.join('\n')}`);
}

function sidebar(pages, currentPath = '', { home = false } = {}) {
  const currentProduct = pages.find(page => page.relativePath === currentPath && navProduct(page) === 'learn') || currentPath.startsWith('builds/') || currentPath.startsWith('guides/') || currentPath.startsWith('agentware/course/') || currentPath.startsWith('evals/course/') ? 'learn' : /^(agentware|examples)\//.test(currentPath) ? 'agentware' : currentPath.startsWith('research/') ? 'research' : 'kei';
  const sections = navSections(pages);
  const hasSection = (page) => Boolean(page.sections?.some((section) => section.relativePath === currentPath));
  const products = navProducts.filter(([key]) => sections.some((section) => section.product === key)).map(([key, label]) => `<button type="button" class="nav-product-tab" data-nav-product="${key}" aria-pressed="${key === currentProduct}">${label}</button>`).join('');
  const trees = navProducts.map(([product, label]) => {
    const currentSections = sections.filter((section) => section.product === product);
    if (!currentSections.length) return '';
    const groups = currentSections.map((section) => {
      const entry = (page) => {
        const children = section.pages.filter((child) => child.nav_parent === page.relativePath);
        const className = page.relativePath === 'builds/index.md' ? 'nav-start-here' : children.length ? 'nav-parent' : '';
        // The page keeps its own link; the arrow next to it opens the pages under it without leaving this one.
        const open = [page, ...children].some((item) => item.relativePath === currentPath);
        const nested = children.length ? `<details class="nav-children"${open ? ' open' : ''}><summary aria-label="Pages under ${escapeHtml(navTitle(page))}"></summary><ul>${children.map(entry).join('')}</ul></details>` : '';
        return `<li${className ? ` class="${className}"` : ''}><a href="${pageHref(page)}"${page.relativePath === currentPath ? ' aria-current="page"' : hasSection(page) ? ' aria-current="true"' : ''}>${escapeHtml(navTitle(page))}</a>${nested}</li>`;
      };
      const entries = section.pages.filter((page) => !page.nav_parent).map(entry).join('');
      const playgroundPlacement = 'docs-sidebar-learn-playground';
      // R8: on the home the header's Learn menu is the one way into the Playground.
      const playground = section.group === 'Courses' && currentPath !== '' ? `<li><a${externalAttrs(playgroundHref('/', playgroundPlacement))} href="${escapeHtml(playgroundHref('/', playgroundPlacement))}" data-placement="${playgroundPlacement}">Try the Playground${externalArrow}</a></li>` : '';
      // B1: each product tree highlights the group to start with.
      const startHere = section.group === 'Get started';
      return `<details class="nav-group${startHere ? ' nav-start-here' : ''}"${['Overview', 'Papers'].includes(section.group) || section.pages.flatMap(withSections).some((page) => page.relativePath === currentPath) ? ' open' : ''}><summary class="nav-section">${section.group}</summary><ul>${entries}${playground}</ul></details>`;
    }).join('');
    return `<div class="nav-product-tree" data-nav-tree="${product}"${product !== currentProduct ? ' hidden' : ''}><p class="nav-product">${label}</p>${groups}</div>`;
  }).join('');
  return `<aside class="sidebar" id="site-nav">${mobileMenu(pages, currentPath, home)}<div class="nav-product-switch" role="group" aria-label="Documentation products">${products}</div><nav aria-label="Documentation">${trees}</nav></aside>`;
}

// Targets shared by the home cards and the global nav. A C3a page that has not landed
// yet falls back to the nearest page that exists, so the build never links nowhere.
function siteLinks(pages) {
  const has = (relativePath) => pages.find((page) => page.relativePath === relativePath);
  const keiStart = navSections(pages).find((section) => section.product === 'kei' && section.group === 'Get started')?.pages[0];
  const bring = has(bringYourAgentPath) ?? has('kei/get-started/sign-in.md') ?? keiStart;
  const keiOverview = has(keiOverviewPath) ?? has('kei/reference/how-it-works.md') ?? has('kei/reference/how-kei-decides.md') ?? has('kei/get-started/sign-in.md') ?? keiStart;
  const course = has('agentware/course/index.md');
  const trustCourse = has('builds/agent-course/index.md');
  const evalsCourse = has('evals/course/index.md');
  const harnessCommands = has('kei/policies/govern-harness-commands.md');
  return {
    agentware: '/agentware/build/overview',
    kei: keiOverview ? pageHref(keiOverview) : '/kei/get-started/sign-in',
    bring: bring && { href: pageHref(bring), label: bring.relativePath === bringYourAgentPath ? 'Connect the agent you use' : bring.title },
    tutorial: trustCourse ? { href: pageHref(trustCourse), label: trustCourse.title } : { href: '/builds/', label: 'Browse the builds' },
    course: course && { href: pageHref(course), label: 'Take the tool-calling course' },
    trustCourse: trustCourse && { href: pageHref(trustCourse), label: 'Build an agent you can trust' },
    evalsCourse: evalsCourse && { href: pageHref(evalsCourse), label: 'Evaluate an AI agent' },
    // The discovery audit's "limit what my local agent can run" task: one click from home.
    harnessCommands: harnessCommands && pageHref(harnessCommands),
    skills: '/skills/',
    tutorials: '/builds/',
  };
}

function searchControl(className = 'header-search', placeholder = 'Search docs…') {
  return `<div class="${className} docs-search"><label class="sr-only" for="${className}-input">Search documentation</label><input id="${className}-input" class="docs-search-input" type="search" placeholder="${escapeHtml(placeholder)}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${className}-results" data-search-box><ul id="${className}-results" class="search-results" role="listbox" hidden></ul><span class="search-shortcut" aria-hidden="true">/</span></div>`;
}

// Inline before any stylesheet so a stored dark preference never flashes light.
// Mirrors design-system/scripts/theme-init.js; the last line only marks JS as available.
const themeInit = `(function () {
  try {
    var stored = localStorage.getItem('haikei-theme')
    if (stored !== 'dark' && stored !== 'light') {
      stored = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    document.documentElement.dataset.theme = stored
  } catch (e) {
    document.documentElement.dataset.theme = 'light'
  }
  document.documentElement.classList.add('js')
})()`;

// C4 Consent Mode v2 defaults are set before config. No Google signals, no ad storage.
// Allowlist, as on the marketing site: only the production host reports, so local
// previews and Cloudflare Pages previews (*.pages.dev) never send hits.
// D-1 (share links): one share-code rule for marketing site, docs and playground.
// A raw ref is accepted only if, trimmed, every character is [A-Za-z0-9_-] and it is
// at most 64 long — anything else (@ . + % spaces) is rejected whole, never stripped
// into a good value. An accepted ref is normalized as before (lowercase, underscore
// dropped), so YT_Intro still becomes ytintro. share_code is sent to GA4 only from a
// ref accepted this visit, kept for later page loads in sessionStorage (per tab, own
// key); the kei_ref cookie's value is never sent — old cookies may hold a stripped
// email. The cookie keeps its first-touch, 30-day Console-signup role: written from
// an accepted ?ref only when absent, never overwritten.
const ga4Snippet = `<script>(function () {
  if (location.hostname !== 'docs.haikeilabs.com') return
  window.dataLayer = window.dataLayer || []
  var code = ''
  var acceptedRef = false
  function gtag() {
    if (arguments[0] === 'event' && code) {
      var params = arguments[2] || {}
      if (!Object.prototype.hasOwnProperty.call(params, 'share_code')) {
        arguments[2] = Object.assign({}, params, { share_code: code })
        if (arguments.length < 3) arguments.length = 3
      }
    }
    dataLayer.push(arguments)
  }
  window.gtag = gtag
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  try {
    var normalizeRef = function (value) { return (value || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64) }
    var rawRef = new URLSearchParams(location.search).get('ref')
    if (rawRef != null) {
      var trimmed = rawRef.trim()
      if (trimmed.length <= 64 && /^[A-Za-z0-9_-]*$/.test(trimmed)) code = normalizeRef(trimmed)
    }
    if (code) {
      acceptedRef = true
      try { sessionStorage.setItem('kei_share_code', code) } catch (e) {}
      var hasCookie = false
      document.cookie.split(';').forEach(function (part) {
        if (part.trim().split('=')[0] === 'kei_ref') hasCookie = true
      })
      if (!hasCookie) document.cookie = 'kei_ref=' + code + '; Domain=.haikeilabs.com; Path=/; Max-Age=2592000; SameSite=Lax; Secure'
    } else {
      try { code = normalizeRef(sessionStorage.getItem('kei_share_code')) } catch (e) {}
    }
  } catch (e) {}
  gtag('config', '${GA4_MEASUREMENT_ID}', { allow_google_signals: false, allow_ad_personalization_signals: false })
  if (acceptedRef) gtag('event', 'share_landing', { share_code: code })
  var script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}'
  document.head.appendChild(script)
})()</script>`;

function seoHead({ title, description, canonical, ogType, image = shareCard }) {
  const url = `${docsUrl}${canonical}`;
  return [
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<meta property="og:site_name" content="${siteName}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:image" content="${docsUrl}${image.path}">`,
    `<meta property="og:image:alt" content="${escapeHtml(image.alt)}">`,
    `<meta property="og:image:width" content="${image.width}">`,
    `<meta property="og:image:height" content="${image.height}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${docsUrl}${image.path}">`,
  ].join('\n  ');
}

// JSON-LD inside <script>: escape < so no string in it can close the element.
function structuredData(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function breadcrumbJsonLd(page) {
  const current = pageHref(page);
  const items = [{ name: 'Docs home', item: `${docsUrl}/` }];
  const group = searchSection(current);
  const section = group === 'Resources' && current.startsWith('/research/') ? ['Research', '/research/'] : ({ 'Get started': ['Get started', '/get-started'], Builds: ['Builds', '/builds/'], Agentware: ['Agentware', '/agentware/build/overview'], Kei: ['Kei', '/kei/overview'], Learn: ['Learn', '/builds/'] })[group];
  if (current !== '/' && section && section[1] !== current && (!page.paper || section[1] !== page.paper.href)) items.push({ name: section[0], item: `${docsUrl}${section[1]}` });
  if (page.paper) items.push({ name: page.paper.title, item: `${docsUrl}${page.paper.href}` });
  for (const parent of page.breadcrumbParents ?? []) if (parent.path !== current && !items.some(item => item.item === `${docsUrl}${parent.path}`)) items.push({ name: parent.title, item: `${docsUrl}${parent.path}` });
  if (current !== '/') items.push({ name: page.paper ? page.title : page.nav_title ?? page.title.replace(/ \| .+$/, ''), item: `${docsUrl}${current}` });
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, name: entry.name, item: entry.item })) };
}

function pageSteps(page) {
  if (page.sections?.length) return page.sections.map(part => ({ '@type': 'HowToStep', name: part.title, url: `${docsUrl}${pageHref(part)}` }));
  const tokens = markdown.parse(stripHtmlComments(stripLeadingTitle(page.body ?? '')), {});
  const steps = [];
  let inSteps = false;
  let listDepth = 0;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'heading_open') {
      const inline = tokens[i + 1];
      const name = (inline.children ?? []).filter(child => ['text', 'code_inline'].includes(child.type)).map(child => child.content).join('').trim();
      inSteps = /^steps?$/i.test(name);
      if (/^\d+[.)]\s+\S/.test(name)) steps.push({ '@type': 'HowToStep', name, url: `${docsUrl}${pageHref(page)}#${tokens[i].attrGet('id')}` });
    } else if (tokens[i].type === 'ordered_list_open' && inSteps) listDepth += 1;
    else if (tokens[i].type === 'ordered_list_close' && listDepth) listDepth -= 1;
    else if (inSteps && listDepth && tokens[i].type === 'inline' && tokens[i - 1]?.type === 'paragraph_open') {
      const link = tokens[i].children?.find(child => child.type === 'link_open');
      const href = link?.attrGet('href');
      if (href?.startsWith('/')) {
        const start = tokens[i].children.indexOf(link);
        const name = tokens[i].children.slice(start + 1).find(child => child.type === 'text')?.content;
        if (name) steps.push({ '@type': 'HowToStep', name, url: `${docsUrl}${href}` });
      }
    }
  }
  return steps;
}

function pageStructuredData(page, contentData) {
  const url = `${docsUrl}${pageHref(page)}`;
  const steps = !page.courseParent && (url.includes('/quickstart/') || url.includes('/builds/')) ? pageSteps(page) : [];
  const article = { '@context': 'https://schema.org', '@type': 'TechArticle', headline: page.title, description: page.description.trim(), url, author: { '@type': 'Organization', name: 'Haikei Labs' }, ...(page.articleUpdated && { dateModified: page.articleUpdated }), ...(page.paper && { isPartOf: { '@type': 'TechArticle', headline: page.paper.title, url: `${docsUrl}${page.paper.href}` } }), ...(page.courseParent && { isPartOf: { '@type': 'Course', name: page.courseParent.title, url: `${docsUrl}${page.courseParent.path}` } }) };
  const howTo = steps.length ? { '@context': 'https://schema.org', '@type': 'HowTo', name: page.title, description: page.description.trim(), url, step: steps } : null;
  const primary = contentData ?? (pageHref(page) === '/builds/' ? { '@context': 'https://schema.org', '@type': 'CollectionPage', name: page.title, description: page.description.trim(), url } : howTo ?? article);
  return [primary, ...(contentData && howTo ? [howTo] : []), breadcrumbJsonLd(page)];
}

const organizationJsonLd = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Haikei Labs', url: `${siteUrl}/` };

function jsonLdScripts(value) {
  const schemas = value ? (Array.isArray(value) ? value : [value]) : [];
  return [...schemas, organizationJsonLd].map((schema) => `<script type="application/ld+json">${structuredData(schema)}</script>`).join('\n  ');
}

// CSS and JS are served from one content-hashed directory, /assets/v/<hash>/, cached
// as immutable. One hash for the whole tree keeps a page, course.js and every widget
// on the same version after a deploy. buildDocs sets this before it renders a page.
let assetBase = '/assets';

// The brand stylesheet @imports Google Fonts; the docs self-host the faces instead
// (assets/fonts/), so the build drops that import from its copy of brand.css.
export function withoutGoogleFonts(css) {
  return css.replace(/@import url\("https:\/\/fonts\.googleapis\.com\/[^"]*"\);\n?/g, '');
}

// Every file copied into the versioned tree, as [published path, bytes], sorted.
async function versionedAssets(assetsDir, withCourse) {
  const brand = await readFile(path.join(repoRoot, 'node_modules/@haikeilabs/brand/dist/styles.flat.css'), 'utf8');
  const files = [['brand.css', Buffer.from(withoutGoogleFonts(brand))]];
  for (const name of ['tokens.css', 'site.css', 'site.js']) files.push([name, await readFile(path.join(assetsDir, name))]);
  for (const dir of withCourse ? ['fonts', 'course'] : ['fonts']) {
    const root = path.join(assetsDir, dir);
    for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const source = path.join(entry.parentPath ?? entry.path, entry.name);
      files.push([`${dir}/${path.relative(root, source).split(path.sep).join('/')}`, await readFile(source)]);
    }
  }
  return files.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

// sha256 over each published path and its bytes, first 10 hex characters. The same
// assets give the same hash, so a rebuild without asset changes keeps the cached URLs.
export function assetHash(files) {
  const hash = createHash('sha256');
  for (const [name, bytes] of files) {
    hash.update(`${name}\0`);
    hash.update(bytes);
    hash.update('\0');
  }
  return hash.digest('hex').slice(0, 10);
}

function browserTitle(title) {
  let page = title.replace(/(?: · (?:Haikei docs|Agentware course|Evals course|Agent walkthrough)| \| Agentware)+$/g, '').trim();
  const paper = page.match(/^(.*?) · (Principal Model v1\.[01]|Policy decisions)$/);
  if (paper) {
    const limit = 46 - paper[2].length - 2;
    let name = paper[1];
    if (name.length > limit) { const cut = name.slice(0, limit - 1); name = `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,;:.–-]+$/, '')}…`; }
    page = `${name}, ${paper[2]}`;
  }
  return `${page} · ${siteName}`;
}

function layout(title, nav, content, { toc = '', mermaid = false, description = homeDescription, canonical = '/', ogType = 'website', fullTitle = title, pages = [], currentPath = '', tutorial = '', notFound = false, home = false, variant = '', image, jsonLd, draft = false } = {}) {
  fullTitle = home ? homeTitle : browserTitle(fullTitle);
  const bodyClass = notFound ? 'not-found-page' : home ? 'home-page' : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  ${seoHead({ title: fullTitle, description, canonical, ogType, image })}${draft ? '\n  <meta name="robots" content="noindex, nofollow">' : ''}
  ${jsonLdScripts(jsonLd)}
  <script>${themeInit}</script>
  ${ga4Snippet}
  <link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${assetBase}/fonts/Inter-Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${assetBase}/fonts/Inter-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${assetBase}/fonts/fonts.css">
  <link rel="stylesheet" href="${assetBase}/brand.css">
  <link rel="stylesheet" href="${assetBase}/tokens.css">
  <link rel="stylesheet" href="${assetBase}/site.css">
  ${variant === 'course' ? `<link rel="stylesheet" href="${assetBase}/course/course.css">\n  <link rel="modulepreload" href="${assetBase}/course/course.js">` : ''}
  ${mermaid ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.1/mermaid.min.js" defer></script>' : ''}
  <script src="${assetBase}/site.js" defer></script>
  ${variant === 'course' ? `<script type="module" src="${assetBase}/course/course.js"></script>` : ''}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${siteHeader({ pages, currentPath, home, search: searchControl() })}
  <div class="layout${variant === 'course' ? ' course-layout' : ''}">${variant === 'course' ? `<aside class="sidebar menu-only" id="site-nav">${mobileMenu(pages, currentPath)}</aside>` : ''}${nav}<main id="main" class="content"${tutorial ? ` data-tutorial="${escapeHtml(tutorial)}"` : ''}>${content}</main>${toc}</div>
  ${communityBand()}
  ${siteFooter()}
</body>
</html>
`;
}

// From a page that others sit under, Next goes on to the next step, not into the details.
function pager(pagesInOrder, page) {
  const ordered = page.nav_parent ? pagesInOrder : pagesInOrder.filter((entry) => !entry.nav_parent);
  const { prev, next } = neighbours(ordered, page);
  if (!prev && !next) return '';
  const link = (target, dir, label) => target
    ? `<a class="pager-${dir}" href="${pageHref(target)}" rel="${dir}"><span class="pager-label">${label}</span><span class="pager-title">${escapeHtml(target.title)}</span></a>`
    : '<span></span>';
  return `<nav class="pager" aria-label="Previous and next pages">${link(prev, 'prev', 'Previous')}${link(next, 'next', 'Next')}</nav>`;
}

const displayTitle = (page) => page.title.replace(/ \| Agentware$/, '');

function tutorialList(pages) {
  const tutorials = pages.filter((entry) => (entry.relativePath.startsWith('builds/') || entry.relativePath.startsWith('guides/') || entry.section === 'guides') && entry.relativePath !== 'builds/index.md' && entry.relativePath !== retiredBuildPath && !entry.course).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  const trust = pages.find((entry) => entry.relativePath === 'builds/agent-course/index.md');
  if (trust) tutorials.unshift(trust);
  if (!tutorials.length) return '';
  return `<ul class="tutorial-list is-compact">${tutorials.map((entry) => `<li><a href="${pageHref(entry)}"><strong>${escapeHtml(displayTitle(entry))}</strong></a></li>`).join('')}</ul>`;
}

function tutorialsIndexContent(links) {
  const rows = [
    links.course && [links.course.href, '1. Intro to tool calls', 'Ten short lessons, from a plain function to a running agent loop. About 50 minutes.'],
    links.evalsCourse && [links.evalsCourse.href, '2. Evaluate an AI agent', 'Write cases, grade a scripted model offline, then compare model profiles.'],
  ].filter(Boolean).map(([href, title, description]) => `<li><a href="${href}"><strong>${title}</strong><span>${description}</span></a></li>`).join('');
  const playgroundTools = [
    ['/builder/task', 'Agent builder', 'Build an agent where the tool-calling course leaves off.', 'agent-builder'],
    ['/evals', 'Eval builder', 'Write and run an eval suite for an agent.', 'eval-builder'],
    ['/policy', 'Policy playground', 'Try allow and deny rules on an agent’s tool calls.', 'policy-playground'],
    ['/play', 'Break My Guardrails', 'Play the game and try to break an agent’s guardrails.', 'break-my-guardrails'],
  ].map(([pathname, label, description, key]) => {
    const placement = `docs-learn-playground-${key}`;
    return `<li><a${externalAttrs(playgroundHref(pathname, placement))} href="${escapeHtml(playgroundHref(pathname, placement))}" data-placement="${placement}">${label}${externalArrow}</a><span>${description}</span></li>`;
  }).join('');
  return `<p>Explore courses and builds for building and protecting agents.</p><section class="callout callout-note playground-tools"><strong>Try a tool in the Playground</strong><ul>${playgroundTools}</ul></section><h2>Courses</h2><ul class="tutorial-list">${rows}</ul>`;
}

// tutorial_start (C4) fires on a tutorial page, not the tutorials index. A step reports its tutorial.
function tutorialSlug(page) {
  if (page.guide?.startsWith('builds/')) return path.posix.basename(page.guide, '.md');
  return page.relativePath.startsWith('builds/') && page.relativePath !== 'builds/index.md' ? pageSlug(page).split('/').pop() : '';
}

function pageActions(page, { lesson = false } = {}) {
  const markdownUrl = `/${page.relativePath}`;
  const prompt = lesson ? `Read the Haikei lesson “${page.title}” at ${docsUrl}${markdownUrl} and help me understand and apply it. Ask about my experience and explain the examples, citing the lesson.` : `Read the Haikei docs page “${page.title}” at ${docsUrl}${markdownUrl} and use it to help me with my setup. Ask me what I’m building and which agents I run before you suggest changes. Cite the section you rely on.`;
  return `<div class="title-row"><h1>${escapeHtml(page.title)}</h1><div class="page-links"><button class="markdown-link page-action" type="button" data-page-action="copy_markdown" data-markdown-url="${escapeHtml(markdownUrl)}">Copy Markdown</button><a class="markdown-link page-action" href="${escapeHtml(markdownUrl)}" data-page-action="view_markdown">View as Markdown</a><button class="markdown-link page-action" type="button" data-page-action="copy_prompt" data-prompt="${escapeHtml(prompt)}">Copy prompt</button><a class="markdown-link"${externalAttrs(repoUrl)} href="${repoUrl}/edit/main/content/${escapeHtml(page.sourcePath ?? page.relativePath)}">Edit on GitHub${externalArrow}</a><span class="page-action-status" role="status" aria-live="polite"></span></div></div>`;
}

function renderPage(page, pages, links = siteLinks(pages)) {
  const outputPath = pageOutputPath(page);
  const validation = page.validated && page.validated_with
    ? `<p class="validated">Last validated ${escapeHtml(page.validated)} with ${escapeHtml(page.validated_with)}</p>`
    : '';
  const env = { appSource: `docs-${pageSlug(page).split('/').pop()}-console` };
  let rendered = page.renderBody ? page.renderBody(markdown, env) : markdown.render(stripHtmlComments(stripLeadingTitle(page.body)), env);
  if (page.relativePath === 'builds/index.md') {
    rendered = tutorialsIndexContent(links);
    env.toc = []; // the Markdown body's headings are not on this page
  }
  const playgroundCard = playgroundCardFor(page);
  if (playgroundCard) rendered = rendered.replace(/(<p(?:\s[^>]*)?>[\s\S]*?<\/p>)/, match => `${match}${playgroundCard}`);
  // The one-line Kei introduction opens every guide and tutorial. Agentware and evals
  // pages leave it out (HAI-1367): they are not about Kei. A part of a guide links back to it instead.
  if (!page.guide && (page.section === 'guides' || page.relativePath.startsWith('guides/') || page.relativePath.startsWith('agentware/guides/') || page.relativePath.startsWith('kei/guides/') || (page.relativePath.startsWith('builds/') && page.relativePath !== 'builds/index.md'))) rendered = `${renderKeiIntroduction()}${rendered}`;
  if (tutorialSlug(page)) {
    const checkpoints = { run: ['tutorial_success', 'It ran'], tool: ['first_custom_tool', 'I added a tool'] };
    rendered = rendered.replace(/<p>\[checkpoint:(run|tool)\]<\/p>/g, (_, kind) => {
      const [event, label] = checkpoints[kind];
      return `<p class="tutorial-checkpoint"><button type="button" data-checkpoint="${event}" data-language="${escapeHtml(page.language ?? '')}">${label}</button><span aria-live="polite"></span></p>`;
    });
  }
  const listing = page.relativePath === 'builds/index.md' ? (tutorialList(pages) ? `<h2>Builds</h2>${tutorialList(pages)}` : '') : page.relativePath === examplesPath ? exampleCards(examples, { heading: 'h2' }) : '';
  const actionsPage = { ...page, title: page.relativePath === 'builds/index.md' ? 'Learn' : displayTitle(page) };
  const body = `${pageActions(actionsPage)}${page.draft ? '<p class="draft-notice"><strong>Draft</strong> — local preview only.</p>' : ''}${validation}<article class="prose">${rendered}${listing}</article>${pager(orderedPages(pages), page)}`;
  const fullTitle = page.seo_title ?? page.title;
  return { outputPath, html: layout(page.title, sidebar(pages, page.relativePath), body, { toc: renderToc(env.toc), mermaid: rendered.includes('class="mermaid"'), description: page.description.trim(), canonical: pageHref(page), ogType: 'article', fullTitle, pages, currentPath: page.relativePath, tutorial: tutorialSlug(page), jsonLd: pageStructuredData(page), draft: page.draft }) };
}

// Course (owner, 2026-11-25): the hub at /agentware/course/ plus one indexable page per
// lesson at /agentware/course/<id>/. Lessons stay out of index.json and _headers (no
// Markdown twin), so they cost no _headers rules; sitemap.xml lists them.
function renderCourseHubPage(page, course, pages) {
  const intro = markdown.render(stripHtmlComments(stripLeadingTitle(page.body)), { appSource: 'docs-course-console' });
  const fullTitle = page.seo_title ?? page.title;
  return { outputPath: pageOutputPath(page), html: layout(page.title, renderCourseRail(course), renderCourseHub(course, intro, `${pageActions(page)}${page.draft ? '<p><strong>Draft</strong> — local preview only.</p>' : ''}`), { variant: 'course', description: page.description.trim(), canonical: pageHref(page), fullTitle, pages, currentPath: page.relativePath, image: courseCard, jsonLd: pageStructuredData(page, courseJsonLd(course)), draft: page.draft }) };
}

// One page of a lesson; part is null for the lesson's first page.
function renderLessonPage(page, course, lesson, part, pages, assetVersion) {
  const meta = part ? partMeta(lesson, part, course.config) : lessonMeta(lesson, course.config);
  const { title, file } = part ?? lesson;
  const lessonPage = { ...page, title, nav_title: title, description: meta.description, articleUpdated: (part ?? lesson).updated, canonicalPath: meta.path, courseParent: { title: course.hub.title, path: course.config.base }, breadcrumbParents: [{ title: course.hub.title, path: course.config.base }, ...(part ? [{ title: lesson.title, path: lessonMeta(lesson, course.config).path }] : [])], relativePath: `${course.config.id}/course/${lesson.id}/${part ? `${part.id}/` : ''}index.md` };
  const isDraft = page.draft || lesson.draft || part?.draft;
  const sourcePage = { ...lessonPage, relativePath: `${course.config.contentPath ?? `${course.config.id}/course`}/lessons/${file}` };
  return { url: meta.path, source: sourcePage.relativePath, outputPath: `${meta.path.slice(1)}index.html`, html: layout(title, renderCourseRail(course, lesson.id, part?.id), renderLesson(course, lesson, { part, assetVersion, titleActions: `${pageActions(sourcePage, { lesson: true })}${isDraft ? '<p><strong>Draft</strong> — local preview only.</p>' : ''}` }), { variant: 'course', description: meta.description, canonical: meta.path, ogType: 'article', fullTitle: meta.fullTitle, pages, currentPath: page.relativePath, image: courseCard, jsonLd: pageStructuredData(lessonPage), draft: isDraft }) };
}

function renderHome(pages) {
  const paths = new Set(pages.map((page) => page.relativePath));
  const body = homeBody(siteLinks(pages), (relativePath) => paths.has(relativePath));
  return layout('Haikei documentation', sidebar(pages, '', { home: true }), body, { fullTitle: homeTitle, pages, home: true, jsonLd: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Haikei Labs documentation', url: `${docsUrl}/` },
    breadcrumbJsonLd({ title: 'Docs home', nav_title: 'Docs home', relativePath: '' }),
  ] });
}

// Every canonical page: the home, each page in the index.json manifest, then any
// extra page that is not in the manifest (the course lessons). lastmod maps a path to
// a YYYY-MM-DD date; only course URLs have one (their updated front matter).
function sitemapXml(manifest, extra = [], lastmod = new Map()) {
  const urls = ['/', ...manifest.map((entry) => entry.path), ...extra];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeHtml(`${docsUrl}${url}`)}</loc>${lastmod.has(url) ? `<lastmod>${lastmod.get(url)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}

// markdown maps a page path to its Markdown copy. Only the page is a Markdown link:
// check:sitemap compares the links with sitemap.xml.
export function searchSection(url) {
  if (url === '/' || url === '/get-started' || url.startsWith('/quickstart/')) return 'Get started';
  if (url.startsWith('/builds/')) return 'Builds';
  if (url.startsWith('/agentware/course/') || url.startsWith('/evals/')) return 'Learn';
  if (url.startsWith('/agentware/')) return 'Agentware';
  if (url.startsWith('/kei/')) return 'Kei';
  return 'Resources';
}

function searchPages(manifest, extra, markdown) {
  const entries = [{ title: 'Haikei documentation', path: '/' }, ...manifest, ...extra];
  return ['Get started', 'Builds', 'Agentware', 'Kei', 'Learn', 'Resources'].flatMap(section => entries.filter(entry => searchSection(entry.path) === section).map(entry => ({ ...entry, section, copy: markdown.get(entry.path) })));
}

export function llmsText(pages) {
  let section = '';
  const lines = pages.map(page => {
    const heading = page.section === section ? '' : `\n## ${page.section}\n\n`;
    section = page.section;
    return `${heading}- [${page.title}](${docsUrl}${page.path}) · Markdown: ${docsUrl}/${page.copy}\n`;
  });
  return `# Haikei Labs documentation\n\nGuides for building and using AI agents with Agentware, Haikei Skills, and Kei.\n\n[Full text](${docsUrl}/llms-full.txt)\n${lines.join('')}`;
}

// Cloudflare Pages _headers. Cache rules by asset type come first, then one shared noindex
// rule for the raw .md copies, then the rules that name each copy's HTML page as canonical
// (Link header, C5). Cloudflare Pages accepts at most 100 rules, so the pages in one folder
// share a rule: /kei/audit/:page.md names /kei/audit/:page.
//
// Pages joins the values when several rules set the same header on one path, so no
// two Cache-Control rules may match the same path. A splat (*) crosses slashes; a
// :placeholder matches one path segment, which keeps the legacy rules off /assets/v/.
// HTML and index.json get no cache rule and keep the Pages default
// (public, max-age=0, must-revalidate), so a deploy is visible at once.
export const maxHeaderRules = 100;
const cacheControl = {
  immutable: 'public, max-age=31536000, immutable',
  legacy: 'public, max-age=300, stale-while-revalidate=86400',
  images: 'public, max-age=86400, stale-while-revalidate=604800',
  data: 'public, max-age=300, stale-while-revalidate=3600',
  hourly: 'public, max-age=3600',
};

// [pattern, canonical path] for each Markdown copy. A folder with an index page lists its
// copies one by one: a shared rule would also match index.md and add a second, wrong link.
function canonicalRules(pages) {
  const folders = new Map();
  for (const page of pages) {
    const folder = path.posix.dirname(page.relativePath);
    folders.set(folder, [...(folders.get(folder) ?? []), page]);
  }
  return [...folders].flatMap(([folder, entries]) => {
    const suffix = folder === 'guides' ? '/' : '';
    const shared = folder !== '.' && entries.every((page) => pageHref(page) === `/${page.relativePath.replace(/\.md$/, '')}${suffix}`);
    return shared ? [[`/${folder}/:page.md`, `/${folder}/:page${suffix}`]] : entries.map((page) => [`/${page.relativePath}`, page.relativePath === retiredBuildPath ? '/builds/build-an-agent-you-can-trust/' : pageHref(page)]);
  });
}

// assets: the versioned files as [published path, …]; their folders name the legacy rules.
export function headersFile(pages, assets) {
  const legacyDirs = [...new Set(assets.map(([name]) => path.posix.dirname(name)))].sort();
  const cacheRules = [
    ['/assets/v/*', cacheControl.immutable],
    // The unversioned copies kept for outside links: short, so they follow deploys.
    ...legacyDirs.map(dir => [`/assets/${dir === '.' ? '' : `${dir}/`}:file`, cacheControl.legacy]),
    ['/assets/images/*', cacheControl.images],
    ['/assets/social/*', cacheControl.images],
    // Pages fetch course data with ?v=<asset hash>; the bare URL is at most 5 minutes stale.
    ['/:course/course/data/*', cacheControl.data],
    ['/sitemap.xml', cacheControl.hourly],
    ['/robots.txt', cacheControl.hourly],
    ['/llms.txt', cacheControl.hourly],
    ['/llms-full.txt', cacheControl.hourly],
  ];
  const canonical = [...canonicalRules(pages), ['/index.md', '/']];
  const total = cacheRules.length + 1 + canonical.length;
  if (total > maxHeaderRules) throw new Error(`_headers would need ${total} rules (${cacheRules.length} cache rules, 1 Markdown noindex rule and ${canonical.length} Markdown canonical rules); Cloudflare Pages allows ${maxHeaderRules}.`);
  return [
    ...cacheRules.map(([pattern, value]) => `${pattern}\n  Cache-Control: ${value}\n${pattern.startsWith('/llms') ? '  Content-Type: text/plain; charset=utf-8\n' : ''}`),
    '/*.md\n  X-Robots-Tag: noindex\n',
    ...canonical.map(([pattern, href]) => `${pattern}\n  Link: <${docsUrl}${href}>; rel="canonical"\n`),
  ].join('');
}

export async function loadDocs(contentDir = path.join(repoRoot, 'content')) {
  const files = await markdownFiles(contentDir);
  if (!files.length) throw new Error(`No Markdown pages found in ${contentDir}`);
  const pages = [];
  for (const file of files) pages.push(validatePage(file.relativePath, await readFile(file.absolute, 'utf8')));
  pages.sort((a, b) => a.product.localeCompare(b.product) || a.relativePath.localeCompare(b.relativePath));
  const drafts = draftPaths(pages);
  checkNavOrder(pages.filter(page => !drafts.has(page.relativePath)));
  checkNavParents(pages);
  return pages;
}

export async function buildDocs({ contentDir = path.join(repoRoot, 'content'), outputDir = path.join(repoRoot, 'dist'), assetsDir = path.join(repoRoot, 'assets'), courseDir = process.env.COURSE_DIR ?? path.join(contentDir, 'agentware/course'), compatFile = defaultCompatFile } = {}) {
  markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const href = token.attrGet('href');
    if (href?.startsWith('/content/')) token.attrSet('href', href.replace(/^\/content\//, '/').replace(/\.html(?=([?#]|$))/, ''));
    if (href?.startsWith(consoleUrl) && env?.appSource) token.attrSet('href', appLink(href, env.appSource));
    return openLink(tokens, index, options, env, self);
  };
  markdown.renderer.rules.link_close = closeLink;
  const allPages = await loadDocs(contentDir);
  const drafts = draftPaths(allPages);
  const includeDrafts = process.env.DOCS_INCLUDE_DRAFTS === '1';
  const routeKey = route => {
    const url = new URL(route, docsUrl);
    return url.origin === docsUrl ? url.pathname.replace(/\.(?:md|html)$/, '').replace(/\/$/, '') : '';
  };
  const hiddenRoutes = new Set();
  if (!includeDrafts) for (const page of allPages.filter(page => drafts.has(page.relativePath))) {
    hiddenRoutes.add(routeKey(pageHref(page)));
    hiddenRoutes.add(routeKey(`/${page.relativePath}`));
  }
  attachGuideParts(allPages); // Validate ownership before excluding any draft parts.
  const selected = allPages.filter(page => includeDrafts || !drafts.has(page.relativePath)).map(page => {
    const visible = drafts.has(page.relativePath) ? { ...page, draft: true } : { ...page };
    if (!includeDrafts && drafts.has(visible.nav_parent)) delete visible.nav_parent;
    if (!includeDrafts && Array.isArray(visible.parts)) visible.parts = visible.parts.filter(slug => !drafts.has(path.posix.join(path.posix.dirname(page.relativePath), `${slug}.md`)));
    return visible;
  });
  const pages = attachGuideParts(selected);
  const courses = new Map();
  for (const config of Object.values(courseConfigs)) {
    const dir = config.contentPath ? path.join(contentDir, config.contentPath) : config.id === 'agentware' ? courseDir : path.join(contentDir, config.id, 'course');
    if (!existsSync(path.join(dir, 'index.md'))) continue;
    const draftHubPath = config.contentPath ? `${config.contentPath}/index.md` : `${config.id}/course/index.md`;
    if (drafts.has(draftHubPath) && !includeDrafts) continue;
    const course = loadCourse(dir, { latest: readLatestAgentware(compatFile) });
    const allLessons = course.lessons;
    if (!includeDrafts) for (const lesson of allLessons) {
      const lessonHidden = Boolean(lesson.draft);
      if (lessonHidden) {
        hiddenRoutes.add(routeKey(`${config.base}${lesson.id}/`));
        hiddenRoutes.add(routeKey(`/${draftHubPath.replace(/index\.md$/, '')}lessons/${lesson.id}.md`));
      }
      for (const part of lesson.parts) if (lessonHidden || part.draft) {
        hiddenRoutes.add(routeKey(`${config.base}${lesson.id}/${part.id}/`));
        hiddenRoutes.add(routeKey(`/${draftHubPath.replace(/index\.md$/, '')}lessons/${lesson.id}/${part.id}.md`));
      }
    }
    course.lessons = allLessons.filter(lesson => includeDrafts || !lesson.draft).map(lesson => ({
      ...lesson,
      parts: lesson.parts.filter(part => includeDrafts || (!lesson.draft && !part.draft))
        .map(part => lesson.draft ? { ...part, draft: true } : part),
    }));
    if (!includeDrafts) {
      course.hub.groups = course.hub.groups.flatMap((group, index) => {
        const start = allLessons.findIndex(lesson => lesson.id === group.from);
        const end = index + 1 < course.hub.groups.length ? allLessons.findIndex(lesson => lesson.id === course.hub.groups[index + 1].from) : allLessons.length;
        const first = allLessons.slice(start, end).find(lesson => !lesson.draft);
        return first ? [{ ...group, from: first.id }] : [];
      });
    }
    if (course.hub.course !== config.id) throw new Error(`${dir}: expected course: ${config.id}`);
    courses.set(config.id, { course, dir });
    for (const warning of course.warnings) console.warn(formatWarning(warning));
    // The course directory owns its hub page. With a fixture courseDir the content root
    // may hold the real hub too; its front matter must not mix into the fixture course.
    const relativePath = config.contentPath ? `${config.contentPath}/index.md` : `${config.id}/course/index.md`;
    const hub = validatePage(relativePath, await readFile(path.join(dir, 'index.md'), 'utf8'));
    if (drafts.has(relativePath)) hub.draft = true;
    const existing = pages.findIndex(page => page.relativePath === relativePath);
    if (existing === -1) pages.push(hub);
    else pages[existing] = hub;
  }
  checkNavOrder(pages.filter(page => !page.draft));
  checkNavParents(pages);
  pages.forEach((page, index) => { if (papers[page.relativePath]) pages[index] = splitPaper(page, markdown); });
  await checkLinks(contentDir);
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(path.join(outputDir, 'assets'), { recursive: true });
  const assets = await versionedAssets(assetsDir, courses.size > 0);
  const version = assetHash(assets);
  assetBase = `/assets/v/${version}`;
  // The same files also stay at their old unversioned paths (owner, 2026-11-28): outside
  // links may point there. Nothing the build emits references that copy.
  for (const [name, bytes] of assets) {
    for (const target of [path.join(outputDir, 'assets/v', version, name), path.join(outputDir, 'assets', name)]) {
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, bytes);
    }
  }
  await cp(path.join(assetsDir, 'images'), path.join(outputDir, 'assets/images'), { recursive: true });
  const badge = path.join(outputDir, 'assets/images/partners', nvidiaBadge);
  await mkdir(path.dirname(badge), { recursive: true });
  await cp(path.join(repoRoot, 'node_modules/@haikeilabs/brand/assets/partners', nvidiaBadge), badge);
  // The share card arrives from design-system; until then og:image points at the C5 path.
  if (existsSync(path.join(assetsDir, 'social'))) await cp(path.join(assetsDir, 'social'), path.join(outputDir, 'assets/social'), { recursive: true });
  const links = siteLinks(pages);
  for (const { course, dir } of courses.values()) await cp(path.join(dir, 'data'), path.join(outputDir, course.config.dataPath.slice(1)), { recursive: true, filter: source => path.basename(source) !== 'manifest.json' });
  const lessonEntries = [];
  const markdownCopies = new Map([['/', 'index.md']]);
  const markdownFilesWritten = new Set(['/index.md']);
  const lastmod = new Map();
  for (const page of pages.flatMap(withSections)) {
    let result = renderPage(page, pages, links);
    const entry = courses.get(page.course);
    const hubPath = entry?.course.config.contentPath ? `${entry.course.config.contentPath}/index.md` : `${page.course}/course/index.md`;
    const course = entry && page.relativePath === hubPath ? entry.course : null;
    if (course) {
      if (course.lessons.length) result = renderCourseHubPage(page, course, pages);
      if (newestUpdated(course.lessons)) lastmod.set(pageHref(page), newestUpdated(course.lessons));
      for (const [lesson, part] of course.lessons.flatMap((entry) => [null, ...entry.parts].map((item) => [entry, item]))) {
        const lessonPage = renderLessonPage(page, course, lesson, part, pages, version);
        await mkdir(path.dirname(path.join(outputDir, lessonPage.outputPath)), { recursive: true });
        await writeFile(path.join(outputDir, lessonPage.outputPath), lessonPage.html);
        await mkdir(path.dirname(path.join(outputDir, lessonPage.source)), { recursive: true });
        const source = await readFile(path.join(entry.dir, 'lessons', (part ?? lesson).file), 'utf8');
        const visibleSource = !includeDrafts && !part ? visiblePartsCopy(source, lesson.parts.map(item => item.id)) : source;
        await writeFile(path.join(outputDir, lessonPage.source), stripHtmlComments(lessonMarkdownCopy(visibleSource, lesson, part, course.config)));
        markdownFilesWritten.add(`/${lessonPage.source}`);
        lessonEntries.push({ path: lessonPage.url, title: (part ?? lesson).title });
        markdownCopies.set(lessonPage.url, lessonPage.source);
        if (lesson.updated) lastmod.set(lessonPage.url, lesson.updated);
      }
    }
    const { outputPath, html } = result;
    const htmlFile = path.join(outputDir, outputPath);
    const markdownFile = path.join(outputDir, page.relativePath);
    await mkdir(path.dirname(htmlFile), { recursive: true });
    await writeFile(htmlFile, html);
    await mkdir(path.dirname(markdownFile), { recursive: true });
    const source = course ? path.join(entry.dir, 'index.md') : path.join(contentDir, page.relativePath);
    const copy = page.markdownCopy ?? await readFile(source, 'utf8');
    const publicCopy = includeDrafts ? copy : visiblePartsCopy(copy, page.parts);
    const expanded = page.relativePath === examplesPath ? publicCopy.replace(examplesMarker, () => examplesMarkdown()) : publicCopy;
    await writeFile(markdownFile, stripHtmlComments(expanded));
    markdownFilesWritten.add(`/${page.relativePath}`);
    markdownCopies.set(pageHref(page), page.relativePath);
  }
  const overview = pages.find((page) => page.relativePath === 'agentware/build/overview.md');
  if (!overview) throw new Error('Missing content/agentware/build/overview.md required by Agentware section routes');
  const overviewHtml = await readFile(path.join(outputDir, 'agentware/build/overview.html'), 'utf8');
  await mkdir(path.join(outputDir, 'agentware/build'), { recursive: true });
  await writeFile(path.join(outputDir, 'agentware/build/index.html'), overviewHtml);
  await mkdir(path.join(outputDir, 'agentware'), { recursive: true });
  await writeFile(path.join(outputDir, 'agentware/index.html'), overviewHtml);
  // One canonical URL for the Agentware section (C3): every alias 301s to the overview.
  // Cloudflare Pages applies _redirects before static assets; the index.html copies
  // remain as a fallback and carry the overview's canonical link.
  const keiQuickstart = pages.find((page) => page.relativePath === bringYourAgentPath) ?? navSections(pages).find((section) => section.product === 'kei' && section.group === 'Get started')?.pages[0];
  const keiQuickstartHref = keiQuickstart ? pageHref(keiQuickstart) : '/kei/get-started/sign-in';
  await writeFile(path.join(outputDir, '_redirects'), [
    '/agentware /agentware/build/overview 301',
    '/agentware/ /agentware/build/overview 301',
    '/agentware/build /agentware/build/overview 301',
    '/agentware/build/ /agentware/build/overview 301',
    '/agentware/build/quickstart /agentware/build/overview 301',
    '/agentware/build/quickstart/ /agentware/build/overview 301',
    `/kei/quickstart ${keiQuickstartHref} 301`,
    `/kei/quickstart/ ${keiQuickstartHref} 301`,
    // The chooser keeps its address; the per-agent pages live under /quickstart/.
    '/quickstart /kei/get-started/bring-your-agent 301',
    '/quickstart/ /kei/get-started/bring-your-agent 301',
    // Moved pages keep their old addresses working.
    '/agentware/languages/ /agentware/reference/languages 301',
    '/agentware/languages /agentware/reference/languages 301',
    '/agentware/languages/go /agentware/build/go 301',
    '/tutorials/build-a-protected-agent /builds/add-permissions-and-audit 301',
    '/tutorials/build-a-protected-agent/ /builds/add-permissions-and-audit 301',
    ...movedBuildRedirects([...markdownCopies.keys()], markdownCopies),
    '/builds/hacker-news-research-agent /builds/build-an-agent-you-can-trust/ 301',
    '/builds/hacker-news-research-agent/ /builds/build-an-agent-you-can-trust/ 301',
    // The how-tos that moved to the product guides folders (D1).
    ...movedGuideRedirects(),
    ...mergedGuideRedirects(),
    ...mergedRedirects(),
    // Moved Kei reference pages.
    '/kei/reference/whitepaper-policy-decision-and-enforcement /research/policy-decision-and-enforcement 301',
    '/kei/reference/whitepaper-policy-decision-and-enforcement.md /research/policy-decision-and-enforcement.md 301',
    // The Principal Model v1.1 text is published as written; its banner links repository
    // paths, which resolve relative to its page and to the section page that has the banner.
    ...['/research', '/research/principal-model-v1-1-2026-10-07'].flatMap((base) => [
      `${base}/docs/whitepapers/policy-decision-and-enforcement.md /research/policy-decision-and-enforcement 301`,
      `${base}/docs/whitepapers/policy-decision-and-enforcement.pdf https://haikeilabs.com/whitepapers/policy-decision-and-enforcement.pdf 301`,
    ]),
    '',
  ].filter(line => {
    if (includeDrafts || !line) return true;
    const [from, to] = line.split(/\s+/);
    return !hiddenRoutes.has(routeKey(from)) && !hiddenRoutes.has(routeKey(to));
  }).join('\n'));
  await writeFile(path.join(outputDir, 'index.html'), renderHome(pages));
  // Page manifest consumed by `kei docs` (HAI-735). Keep this shape stable.
  const manifest = orderedPages(pages).filter(page => page.relativePath !== retiredBuildPath).map((page) => ({ slug: pageSlug(page), title: page.paper ? page.seo_title : page.title, path: pageHref(page), product: page.product }));
  for (const entry of manifest) {
    const page = orderedPages(pages).find((candidate) => pageHref(candidate) === entry.path);
    entry.nav_title = navTitle(page);
  }
  await writeFile(path.join(outputDir, 'index.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const redirectPaths = new Set((await readFile(path.join(outputDir, '_redirects'), 'utf8')).split(/\r?\n/).map(line => line.trim().split(/\s+/)).filter(fields => /^3\d\d$/.test(fields[2] ?? '')).map(fields => fields[0]));
  const searchableManifest = manifest.filter(entry => !redirectPaths.has(entry.path));
  const searchableLessons = lessonEntries.filter(entry => !redirectPaths.has(entry.path));
  const listedPages = searchPages(searchableManifest, searchableLessons, markdownCopies);
  await writeFile(path.join(outputDir, 'sitemap.xml'), sitemapXml(searchableManifest, searchableLessons.map(entry => entry.path), lastmod));
  await writeFile(path.join(outputDir, 'llms.txt'), llmsText(listedPages));
  await writeFile(path.join(outputDir, 'index.md'), stripHtmlComments(homeMarkdown));
  await writeFile(path.join(outputDir, 'markdown-copies.json'), `${JSON.stringify([...markdownFilesWritten].sort())}\n`);
  const fullCopies = await Promise.all(listedPages.map(async page => `# ${page.title}\n\n${docsUrl}${page.path}\n\n${await readFile(path.join(outputDir, page.copy), 'utf8')}\n`));
  await writeFile(path.join(outputDir, 'llms-full.txt'), fullCopies.join('\n'));
  await writeFile(path.join(outputDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${docsUrl}/sitemap.xml\n`);
  await writeFile(path.join(outputDir, '_headers'), headersFile([...orderedPages(pages), ...pages.filter(page => page.relativePath === retiredBuildPath || hiddenNavGroups.has(page.nav_group))], assets));
  const notFoundLinks = siteLinks(pages);
  const notFound = `<div class="not-found"><p class="eyebrow">404 · Page not found</p><h1>We couldn't find that page</h1><p>It may have moved when the docs were reorganized. Start from the docs home, or open one of the two ways to start.</p><a class="button-primary" href="/">Go to docs home</a><div class="not-found-links"><a href="${notFoundLinks.agentware}">Build your own agent <span aria-hidden="true">→</span></a><a href="${notFoundLinks.kei}">Bring the agent you use <span aria-hidden="true">→</span></a></div></div>`;
  await writeFile(path.join(outputDir, '404.html'), layout('Page not found', sidebar(pages), notFound, { description: 'Find your way back to Haikei documentation.', canonical: '/404', pages, notFound: true }));
  await checkBuiltRoutes(outputDir);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const pages = await buildDocs();
    const links = await checkBuiltLinks(path.join(repoRoot, 'dist'));
    console.log(`Built ${pages.length} pages into dist/ and checked ${links} internal links`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
