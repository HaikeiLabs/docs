import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { newestUpdated, readLatestAgentware } from './course-version.mjs';
import { defaultCompatFile, formatWarning } from './course-validate.mjs';
import { courseConfigs, courseJsonLd, lessonHref, lessonJsonLd, lessonMeta, loadCourse, playgroundHref, renderCourseHub, renderCourseRail, renderLesson, renderPlaygroundCard } from './course.mjs';
import { createMarkdown, escapeHtml, neighbours, renderKeiIntroduction, renderToc, stripHtmlComments, stripLeadingTitle } from './render.mjs';
import { checkBuiltRoutes, checkLinks } from './check-links.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const markdown = createMarkdown();
const siteUrl = 'https://haikeilabs.com';
const docsUrl = 'https://docs.haikeilabs.com';
const consoleUrl = 'https://app.haikeilabs.com';
// C4: one GA4 property across haikeilabs.com, docs, app and playground. Plain gtag.js, no GTM.
export const GA4_MEASUREMENT_ID = 'G-EV3X1G9P73';
const discordUrl = 'https://discord.gg/g6QaTYWXDa';
const repoUrl = 'https://github.com/HaikeiLabs/docs';
const githubUrl = 'https://github.com/HaikeiLabs';
const playgroundCards = {
  'agentware/course/index.md': { path: '/builder/task', tool: 'Agent builder', placement: 'docs-course-agentware-playground', description: 'Build an agent that can call a tool, starting from the weather example in this course.' },
  'evals/course/index.md': { path: '/evals', tool: 'Eval builder', placement: 'docs-course-evals-playground', description: 'Write and run an evaluation suite for the support agent from this course.' },
  'tutorials/agent-course/index.md': { path: '/policy', tool: 'Policy playground', placement: 'docs-course-agent-playground', description: 'Try allow and deny rules on a tool call before you wire policies into your agent.' },
  'tutorials/add-permissions-and-audit.md': { path: '/policy', tool: 'Policy playground', placement: 'docs-tutorial-trust-playground', description: 'Try allow and deny rules on a tool call before you wire policies into your agent.' },
  'tutorials/hacker-news-research-agent.md': { path: '/builder/task', tool: 'Agent builder', placement: 'docs-tutorial-hacker-news-playground', description: 'Build an agent that reads today’s top Hacker News stories and answers questions about them.' },
};
const playgroundCardFor = page => playgroundCards[page.relativePath] ? renderPlaygroundCard(playgroundCards[page.relativePath]) : '';
const allowedTypes = new Set(['read-and-use', 'make-and-maintain', 'reference']);
const allowedProducts = new Set(['kei', 'agentware']);
const navGroups = ['Start here', 'Get started', 'Make and maintain', 'Reference'];
const foldedKeiSteps = new Set([
  'kei/get-started/connect-this-machine.md',
  'kei/get-started/connect-your-agent.md',
  'kei/get-started/give-a-group-access.md',
  'kei/get-started/prove-it.md',
  'kei/get-started/sign-in.md',
]);
const courseNavLabels = { agentware: 'Intro to tool calls', evals: 'Evaluate an AI agent', agent: 'Build an agent you can trust' };
const navProducts = [['learn', 'Learn'], ['agentware', 'Build (Agentware)'], ['kei', 'Deploy (Kei)']];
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
const tutorialPath = 'tutorials/hacker-news-research-agent.md';
const bringYourAgentPath = 'kei/get-started/bring-your-agent.md';
// The Kei section opens on this overview: the top-nav Kei link and the first Kei sidebar entry.
const keiOverviewPath = 'kei/overview.md';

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
  if (data.nav_group !== undefined && !navGroups.includes(data.nav_group)) throw new Error(`${relativePath}: nav_group must be Start here, Get started, Make and maintain, or Reference`);
  if (data.seo_title !== undefined && (typeof data.seo_title !== 'string' || !data.seo_title.trim())) throw new Error(`${relativePath}: seo_title must be a non-empty string`);
  if (data.nav_title !== undefined && (typeof data.nav_title !== 'string' || !data.nav_title.trim())) throw new Error(`${relativePath}: nav_title must be a non-empty string`);
  if (data.nav_order !== undefined && (!Number.isInteger(data.nav_order) || data.nav_order < 0)) throw new Error(`${relativePath}: nav_order must be a non-negative integer`);
  const parts = relativePath.split('/');
  // Product-root hub pages (content/<product>/<slug>.md) are allowed alongside section pages.
  if (['kei', 'agentware'].includes(parts[0]) && (parts.length < 2 || parts.length > 3)) throw new Error(`${relativePath}: pages must use content/${parts[0]}/<slug>.md or content/${parts[0]}/<section>/<slug>.md`);
  if (parts[0] === 'kei' && data.product !== 'kei') throw new Error(`${relativePath}: Kei pages require product: kei`);
  if (parts[0] === 'agentware' && data.product !== 'agentware') throw new Error(`${relativePath}: agentware pages require product: agentware`);
  if (parts[0] === 'tutorials' && parts.length !== 2 && relativePath !== 'tutorials/agent-course/index.md') throw new Error(`${relativePath}: tutorials must use content/tutorials/<slug>.md`);
  if (parts[0] === 'research' && parts.length !== 2) throw new Error(`${relativePath}: research pages must use content/research/<slug>.md`);
  if (!['kei', 'agentware', 'evals', 'tutorials', 'guides', 'research'].includes(parts[0]) && relativePath !== 'skills.md') throw new Error(`${relativePath}: unsupported content directory`);

  const validated = isoDate(data.validated);
  const validatedWith = typeof data.validated_with === 'string' ? data.validated_with.trim() : '';
  if (data.type === 'make-and-maintain' && !validated) throw new Error(`${relativePath}: make-and-maintain pages require validated: YYYY-MM-DD`);
  if (data.type === 'make-and-maintain' && !validatedWith) throw new Error(`${relativePath}: make-and-maintain pages require validated_with: kei vX.Y.Z`);
  if ((validated || validatedWith) && (!validIsoDate(validated) || !/^kei v\d+\.\d+\.\d+$/.test(validatedWith))) {
    throw new Error(`${relativePath}: validated must be a real YYYY-MM-DD date and validated_with must match kei vX.Y.Z`);
  }
  if (data.order !== undefined && !(Number.isInteger(data.order) && data.order > 0)) throw new Error(`${relativePath}: order must be a positive integer`);
  return { ...data, seo_title: data.seo_title?.trim(), nav_title: data.nav_title?.trim(), nav_group: data.nav_group ?? 'Reference', nav_order: data.nav_order, validated, validated_with: validatedWith, body: parsed.content, relativePath };
}

async function markdownFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory() && !['agentware/course/lessons', 'evals/course/lessons', 'tutorials/agent-course/lessons'].includes(path.relative(root, absolute).split(path.sep).join('/'))) files.push(...await markdownFiles(absolute, root));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push({ absolute, relativePath: path.relative(root, absolute).split(path.sep).join('/') });
  }
  return files;
}

// Folder URLs (C3): content/<dir>/index.md is /<dir>/, and skills.md is /skills/.
// Every other page drops .md (/kei/get-started/sign-in).
const folderPages = new Set(['skills.md']);
function pageHref(page) {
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
  if (page.relativePath === 'agentware/build/overview.md') return 'Agentware quickstart';
  if (page.relativePath === 'tutorials/index.md') return 'Start here';
  if (page.relativePath === 'tutorials/add-permissions-and-audit.md') return 'Build an agent you can trust';
  if (page.relativePath === 'kei/get-started/bring-your-agent.md') return 'Bring the agent you use';
  return page.nav_title ?? courseNavLabels[page.course] ?? page.title.replace(/ \| .+$/, '');
}

function navProduct(page) {
  if (page.section === 'guides' || page.relativePath.startsWith('guides/') || page.relativePath.startsWith('tutorials/') || page.relativePath.startsWith('evals/course/') || page.relativePath.startsWith('agentware/course/')) return 'learn';
  if (page.relativePath.startsWith('research/')) return 'kei';
  return page.nav_group === 'Start here' || page.product === 'agentware' ? 'agentware' : 'kei';
}

// Sidebar sections in display order: [{ product, label, group, pages }], empty sections dropped.
// Explicit nav_order is preferred; the legacy `order` field remains supported during migration.
function navSections(pages) {
  const sections = [];
  const learn = pages.filter((page) => navProduct(page) === 'learn');
  const courses = learn.filter((page) => ['agentware/course/index.md', 'evals/course/index.md', 'tutorials/agent-course/index.md'].includes(page.relativePath));
  const tutorialsIndex = learn.find((page) => page.relativePath === 'tutorials/index.md');
  const trustTutorial = learn.find((page) => page.relativePath === 'tutorials/agent-course/index.md');
  // B1+D2: Courses and Tutorials are one Learn menu — courses first, then the shorter guides.
  const learnPages = [tutorialsIndex, courses.find((page) => page.course === 'agentware'), trustTutorial, courses.find((page) => page.course === 'evals')].filter(Boolean);
  const tutorialPages = learn.filter((page) => (page.relativePath.startsWith('tutorials/') || page.relativePath.startsWith('guides/') || page.section === 'guides') && page.relativePath !== 'tutorials/index.md' && page !== trustTutorial)
    .sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  if (learnPages.length || tutorialPages.length) sections.push({ product: 'learn', label: 'Learn', group: 'Learn', pages: [...learnPages, ...tutorialPages] });
  const keiOverview = pages.find((page) => page.relativePath === keiOverviewPath);
  for (const [product, label] of navProducts.slice(1)) {
    if (product === 'kei' && keiOverview) sections.push({ product, label, group: 'Overview', pages: [keiOverview] });
    for (const group of navGroups) {
      const sectionPages = pages.filter((page) => navProduct(page) === product && page.nav_group === group && page.relativePath !== 'kei/get-started/install-skills.md' && page.relativePath !== keiOverviewPath
        && !(product === 'kei' && foldedKeiSteps.has(page.relativePath)));
      sectionPages.sort((a, b) => (a.nav_order ?? a.order ?? Number.MAX_SAFE_INTEGER) - (b.nav_order ?? b.order ?? Number.MAX_SAFE_INTEGER) || a.relativePath.localeCompare(b.relativePath));
      if (sectionPages.length) sections.push({ product, label, group, pages: sectionPages });
    }
  }
  return sections;
}

function orderedPages(pages) {
  return navSections(pages).flatMap((section) => section.pages);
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

function sidebar(pages, currentPath = '', links = siteLinks(pages), courseRail = '') {
  const currentProduct = pages.find(page => page.relativePath === currentPath && navProduct(page) === 'learn') || currentPath.startsWith('tutorials/') || currentPath.startsWith('guides/') || currentPath.startsWith('agentware/course/') || currentPath.startsWith('evals/course/') || currentPath === '' ? 'learn' : currentPath.startsWith('agentware/') ? 'agentware' : 'kei';
  const sections = navSections(pages);
  const products = navProducts.map(([key, label]) => `<button type="button" class="nav-product-tab" data-nav-product="${key}" aria-pressed="${key === currentProduct}">${label}</button>`).join('');
  const trees = navProducts.map(([product, label]) => {
    const currentSections = sections.filter((section) => section.product === product);
    if (!currentSections.length) return '';
    const groups = currentSections.map((section) => {
      const entries = section.pages.map((page) => `<li${page.relativePath === 'tutorials/index.md' ? ' class="nav-start-here"' : ''}><a href="${pageHref(page)}"${page.relativePath === currentPath ? ' aria-current="page"' : ''}>${escapeHtml(navTitle(page))}</a></li>`).join('');
      const playgroundPlacement = 'docs-sidebar-learn-playground';
      const playground = section.product === 'learn' ? `<li><a href="${escapeHtml(playgroundHref('/', playgroundPlacement))}" data-placement="${playgroundPlacement}">Try the Playground</a></li>` : '';
      // B1: each product tree opens on a highlighted Start here group.
      const startHere = (section.product === 'agentware' && section.group === 'Start here') || (section.product === 'kei' && section.group === 'Get started');
      const groupLabel = startHere ? 'Start here' : section.group;
      return `<details class="nav-group${startHere ? ' nav-start-here' : ''}"${section.group === 'Overview' || section.pages.some((page) => page.relativePath === currentPath) ? ' open' : ''}><summary class="nav-section">${groupLabel}</summary><ul>${entries}${playground}</ul></details>`;
    }).join('');
    return `<div class="nav-product-tree" data-nav-tree="${product}"${product !== currentProduct ? ' hidden' : ''}><p class="nav-product">${label}</p>${groups}</div>`;
  }).join('');
  return `<aside class="sidebar" id="site-nav"><div class="menu-hint">Press <kbd>Esc</kbd> to close <span>Focus returns to Menu</span></div><div class="nav-product-switch" role="group" aria-label="Documentation products">${products}</div>${globalNav(links, currentPath, 'sidebar-global')}<nav aria-label="Documentation">${trees}</nav>${courseRail}</aside>`;
}

// Targets shared by the home cards and the global nav. A C3a page that has not landed
// yet falls back to the nearest page that exists, so the build never links nowhere.
function siteLinks(pages) {
  const has = (relativePath) => pages.find((page) => page.relativePath === relativePath);
  const keiStart = navSections(pages).find((section) => section.product === 'kei' && section.group === 'Get started')?.pages[0];
  const bring = has(bringYourAgentPath) ?? has('kei/get-started/sign-in.md') ?? keiStart;
  const keiOverview = has(keiOverviewPath) ?? has('kei/reference/how-it-works.md') ?? has('kei/reference/how-kei-decides.md') ?? has('kei/get-started/sign-in.md') ?? keiStart;
  const tutorial = has(tutorialPath);
  const course = has('agentware/course/index.md');
  const trustCourse = has('tutorials/agent-course/index.md');
  const evalsCourse = has('evals/course/index.md');
  const harnessCommands = has('kei/policies/govern-harness-commands.md');
  return {
    agentware: '/agentware/build/overview',
    kei: keiOverview ? pageHref(keiOverview) : '/kei/get-started/sign-in',
    bring: bring && { href: pageHref(bring), label: bring.relativePath === bringYourAgentPath ? 'Connect the agent you use' : bring.title },
    tutorial: tutorial
      ? { href: pageHref(tutorial), label: tutorial.title }
      : { href: '/tutorials/', label: 'Browse the tutorials' },
    course: course && { href: pageHref(course), label: 'Take the tool-calling course' },
    trustCourse: trustCourse && { href: pageHref(trustCourse), label: 'Build an agent you can trust' },
    evalsCourse: evalsCourse && { href: pageHref(evalsCourse), label: 'Evaluate an AI agent' },
    // The discovery audit's "limit what my local agent can run" task: one click from home.
    harnessCommands: harnessCommands && pageHref(harnessCommands),
    skills: '/skills/',
    tutorials: '/tutorials/',
    // The Research tab appears once content/research/index.md exists.
    research: has('research/index.md') ? '/research/' : '',
  };
}

function navSection(currentPath) {
  if (currentPath === '') return 'home';
  if (currentPath === 'skills.md') return 'skills';
  if (currentPath.startsWith('guides/') || currentPath.startsWith('tutorials/') || currentPath.startsWith('agentware/course/') || currentPath.startsWith('evals/course/')) return 'tutorials';
  return currentPath.split('/')[0];
}

function globalNav(links, currentPath, className = 'global-nav') {
  const current = navSection(currentPath);
  const item = (key, href, label, extra = '') => `<a href="${href}"${['tutorials', 'agentware', 'kei', 'skills'].includes(key) ? ` data-placement="docs-header-${key}"` : ''}${extra}${key === current ? ' aria-current="true"' : ''}>${label}</a>`;
  return `<nav class="${className}" aria-label="Site">${[
    item('tutorials', links.tutorials, 'Learn'),
    item('agentware', links.agentware, 'Build (Agentware)'),
    item('kei', links.kei, 'Deploy (Kei)'),
    item('playground', playgroundHref('/', 'docs-topbar-playground'), 'Playground ↗', ' data-placement="docs-topbar-playground" target="_blank" rel="noopener noreferrer"'),
    item('skills', links.skills, 'Skills'),
    links.research ? item('research', links.research, 'Research') : '',
    item('', githubUrl, 'GitHub', ' aria-label="Haikei Labs on GitHub"'),
    item('', discordUrl, 'Discord', ' target="_blank" rel="noopener noreferrer" aria-label="Haikei on Discord"'),
  ].join('')}</nav>`;
}

function searchControl(className = 'header-search', placeholder = 'Search docs…') {
  return `<div class="${className} docs-search"><label class="sr-only" for="${className}-input">Search documentation</label><input id="${className}-input" class="docs-search-input" type="search" placeholder="${escapeHtml(placeholder)}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${className}-results" data-search-box><ul id="${className}-results" class="search-results" role="listbox" hidden></ul><span class="search-shortcut" aria-hidden="true">/</span></div>`;
}

const logoMark = '<svg class="logo" width="28" height="28" viewBox="0 0 32 32" role="img" aria-label="Haikei Labs"><rect x="9.5" y="9.5" width="13" height="13" rx="1.4" fill="var(--logo-plane)"/><rect x="1" y="1" width="21.5" height="21.5" rx="2.2" fill="none" stroke="var(--logo-plane)" stroke-width="2.1"/><rect x="9.5" y="9.5" width="21.5" height="21.5" rx="2.2" fill="none" stroke="var(--logo-front)" stroke-width="2.1"/><circle cx="13.3" cy="13.3" r="1.65" fill="var(--logo-point)"/><circle cx="18.7" cy="13.3" r="1.65" fill="var(--logo-point)"/><circle cx="13.3" cy="18.7" r="1.65" fill="var(--logo-point)"/><circle cx="18.7" cy="18.7" r="1.65" fill="var(--logo-point)"/></svg>';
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
const ga4Snippet = `<script>(function () {
  if (location.hostname !== 'docs.haikeilabs.com') return
  window.dataLayer = window.dataLayer || []
  function gtag() { dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  gtag('config', '${GA4_MEASUREMENT_ID}', { allow_google_signals: false, allow_ad_personalization_signals: false })
  var script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}'
  document.head.appendChild(script)
})()</script>`;

// C4 link attribution: every link into the app carries source=docs-<page>-<cta> plus UTM.
// A link that already names its source keeps it.
export function appLink(href, source) {
  const url = new URL(href);
  if (url.host !== new URL(consoleUrl).host || url.searchParams.has('source')) return href;
  url.searchParams.set('source', source);
  url.searchParams.set('utm_source', 'docs');
  url.searchParams.set('utm_medium', 'docs');
  url.searchParams.set('utm_campaign', 'evergreen');
  return url.toString();
}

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
  if (current !== '/') items.push({ name: page.nav_title ?? page.title.replace(/ \| .+$/, ''), item: `${docsUrl}${current}` });
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, name: entry.name, item: entry.item })) };
}

function pageStructuredData(page, contentData) {
  const primary = contentData ?? (page.relativePath.startsWith('tutorials/')
    ? { '@context': 'https://schema.org', '@type': 'HowTo', name: page.title, description: page.description.trim() }
    : { '@context': 'https://schema.org', '@type': 'TechArticle', headline: page.title, description: page.description.trim(), url: `${docsUrl}${pageHref(page)}`, author: { '@type': 'Organization', name: 'Haikei Labs' } });
  return [primary, breadcrumbJsonLd(page)];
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

function layout(title, nav, content, { toc = '', mermaid = false, description = homeDescription, canonical = '/', ogType = 'website', fullTitle = `${title} · ${siteName}`, links, currentPath = '', tutorial = '', notFound = false, variant = '', image, jsonLd } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  ${seoHead({ title: fullTitle, description, canonical, ogType, image })}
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
<body${notFound ? ' class="not-found-page"' : ''}>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" >Menu</button>
    <a class="brand" href="${siteUrl}" aria-label="Haikei Labs home">${logoMark}<span class="wordmark">Haikei Labs</span></a>
    <a class="docs-label" href="/">Docs</a>
    ${globalNav(links, currentPath)}
    <a class="mobile-playground-link" href="${escapeHtml(playgroundHref('/', 'docs-topbar-playground'))}" data-placement="docs-topbar-playground">Playground ↗</a>
    <span class="header-spacer"></span>
    ${searchControl()}
    <a class="header-link header-signin" href="${escapeHtml(appLink(`${consoleUrl}/`, 'docs-header-console'))}">Sign in</a>
    <button class="theme-toggle" type="button" aria-label="Switch color theme"></button>
  </header>
  <div class="layout${variant === 'course' ? ' course-layout' : ''}">${nav}<main id="main" class="content"${tutorial ? ` data-tutorial="${escapeHtml(tutorial)}"` : ''}>${content}<footer class="footer">${notFound ? '' : '<p>Public guidance for people building and using agents with Kei.</p>'}<p>Questions? Join the developer community on <a href="${discordUrl}" target="_blank" rel="noopener noreferrer">Discord</a>.</p></footer></main>${toc}</div>
</body>
</html>
`;
}

function pager(ordered, page) {
  const { prev, next } = neighbours(ordered, page);
  if (!prev && !next) return '';
  const link = (target, dir, label) => target
    ? `<a class="pager-${dir}" href="${pageHref(target)}" rel="${dir}"><span class="pager-label">${label}</span><span class="pager-title">${escapeHtml(target.title)}</span></a>`
    : '<span></span>';
  return `<nav class="pager" aria-label="Previous and next pages">${link(prev, 'prev', 'Previous')}${link(next, 'next', 'Next')}</nav>`;
}

function tutorialList(pages) {
  const tutorials = pages.filter((entry) => (entry.relativePath.startsWith('tutorials/') || entry.relativePath.startsWith('guides/') || entry.section === 'guides') && entry.relativePath !== 'tutorials/index.md' && !entry.course).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  if (!tutorials.length) return '';
  return `<ul class="tutorial-list">${tutorials.map((entry) => `<li><a href="${pageHref(entry)}"><strong>${escapeHtml(entry.title)}</strong><span>${escapeHtml(entry.description.trim())}</span></a></li>`).join('')}</ul>`;
}

function tutorialsIndexContent(links) {
  const rows = [
    links.course && [links.course.href, '1. Intro to tool calls', 'Ten short lessons, from a plain function to a running agent loop, with step-through code and a debugger. No account or API key. About 50 minutes.'],
    links.trustCourse && [links.trustCourse.href, '2. Build an agent you can trust', 'Build a Hacker News research agent, block a tool before it runs, read the audit record, then hand the rules to Kei. About 35 minutes.'],
    links.evalsCourse && [links.evalsCourse.href, '3. Evaluate an AI agent', 'Write cases and expectations, grade a scripted model offline, then compare model profiles.'],
  ].filter(Boolean).map(([href, title, description]) => `<li><a href="${href}"><strong>${title}</strong><span>${description}</span></a></li>`).join('');
  const playgroundTools = [
    ['/builder/task', 'Agent builder', 'Build an agent where the tool-calling course leaves off.', 'agent-builder'],
    ['/evals', 'Eval builder', 'Write and run an eval suite for an agent.', 'eval-builder'],
    ['/policy', 'Policy playground', 'Try allow and deny rules on an agent’s tool calls.', 'policy-playground'],
    ['/play', 'Break My Guardrails', 'Play the game and try to break an agent’s guardrails.', 'break-my-guardrails'],
  ].map(([pathname, label, description, key]) => {
    const placement = `docs-learn-playground-${key}`;
    return `<li><a href="${escapeHtml(playgroundHref(pathname, placement))}" data-placement="${placement}">${label} ↗</a><span>${description}</span></li>`;
  }).join('');
  return `<p>Explore courses and guides for building and protecting agents.</p><section class="callout callout-note playground-tools"><strong>Try a tool in the Playground</strong><ul>${playgroundTools}</ul></section><h2>Courses</h2><ul class="tutorial-list">${rows}</ul><h2>Guides</h2>`;
}

// tutorial_start (C4) fires on a tutorial page, not the tutorials index.
function tutorialSlug(page) {
  return page.relativePath.startsWith('tutorials/') && page.relativePath !== 'tutorials/index.md' ? pageSlug(page).split('/').pop() : '';
}

function pageActions(page, { lesson = false } = {}) {
  const markdownUrl = `/${page.relativePath}`;
  const prompt = lesson ? `Read the Haikei lesson “${page.title}” at ${docsUrl}${markdownUrl} and help me understand and apply it. Ask about my experience and explain the examples, citing the lesson.` : `Read the Haikei docs page “${page.title}” at ${docsUrl}${markdownUrl} and use it to help me with my setup. Ask me what I’m building and which agents I run before you suggest changes. Cite the section you rely on.`;
  return `<div class="title-row"><h1>${escapeHtml(page.title)}</h1><div class="page-links"><button class="markdown-link page-action" type="button" data-page-action="copy_markdown" data-markdown-url="${escapeHtml(markdownUrl)}">Copy Markdown</button><a class="markdown-link page-action" href="${escapeHtml(markdownUrl)}" data-page-action="view_markdown">View as Markdown</a><button class="markdown-link page-action" type="button" data-page-action="copy_prompt" data-prompt="${escapeHtml(prompt)}">Copy prompt</button><a class="markdown-link" href="${repoUrl}/edit/main/content/${escapeHtml(page.relativePath)}">Edit on GitHub</a><span class="page-action-status" role="status" aria-live="polite"></span></div></div>`;
}

function renderPage(page, pages, links = siteLinks(pages)) {
  const outputPath = pageOutputPath(page);
  const validation = page.validated && page.validated_with
    ? `<p class="validated">Last validated ${escapeHtml(page.validated)} with ${escapeHtml(page.validated_with)}</p>`
    : '';
  const env = { appSource: `docs-${pageSlug(page).split('/').pop()}-console` };
  let rendered = markdown.render(stripHtmlComments(stripLeadingTitle(page.body)), env);
  if (page.relativePath === 'tutorials/index.md') rendered = tutorialsIndexContent(links);
  const playgroundCard = playgroundCardFor(page);
  if (playgroundCard) rendered = rendered.replace(/(<p(?:\s[^>]*)?>[\s\S]*?<\/p>)/, match => `${match}${playgroundCard}`);
  // D1: the one-line Kei introduction opens Build, every guide, tutorial and course page.
  if (page.relativePath.startsWith('agentware/build/') || page.section === 'guides' || page.relativePath.startsWith('guides/') || (page.relativePath.startsWith('tutorials/') && page.relativePath !== 'tutorials/index.md')) rendered = `${renderKeiIntroduction()}${rendered}`;
  if (tutorialSlug(page)) {
    const checkpoints = { run: ['tutorial_success', 'It ran'], tool: ['first_custom_tool', 'I added a tool'] };
    rendered = rendered.replace(/<p>\[checkpoint:(run|tool)\]<\/p>/g, (_, kind) => {
      const [event, label] = checkpoints[kind];
      return `<p class="tutorial-checkpoint"><button type="button" data-checkpoint="${event}" data-language="${escapeHtml(page.language ?? '')}">${label}</button><span aria-live="polite"></span></p>`;
    });
  }
  const listing = page.relativePath === 'tutorials/index.md' ? tutorialList(pages) : '';
  const displayTitle = page.relativePath === 'tutorials/index.md' ? 'Learn' : page.title.replace(/ \| Agentware$/, '');
  const actionsPage = { ...page, title: displayTitle };
  const body = `${pageActions(actionsPage)}${validation}<article class="prose">${rendered}${listing}</article>${pager(orderedPages(pages), page)}`;
  const fullTitle = page.seo_title ?? `${page.title} · ${siteName}`;
  return { outputPath, html: layout(page.title, sidebar(pages, page.relativePath, links), body, { toc: renderToc(env.toc), mermaid: rendered.includes('class="mermaid"'), description: page.description.trim(), canonical: pageHref(page), ogType: 'article', fullTitle, links, currentPath: page.relativePath, tutorial: tutorialSlug(page), jsonLd: pageStructuredData(page) }) };
}

// Course (owner, 2026-11-25): the hub at /agentware/course/ plus one indexable page per
// lesson at /agentware/course/<id>/. Lessons stay out of index.json and _headers (no
// Markdown twin), so they cost no _headers rules; sitemap.xml lists them.
function renderCourseHubPage(page, course, links) {
  const intro = markdown.render(stripHtmlComments(stripLeadingTitle(page.body)), { appSource: 'docs-course-console' });
  const fullTitle = page.seo_title ?? `${page.title} · ${siteName}`;
  return { outputPath: pageOutputPath(page), html: layout(page.title, renderCourseRail(course), renderCourseHub(course, intro, playgroundCardFor(page), pageActions(page)), { variant: 'course', description: page.description.trim(), canonical: pageHref(page), fullTitle, links, currentPath: page.relativePath, image: courseCard, jsonLd: pageStructuredData(page, courseJsonLd(course)) }) };
}

function renderLessonPage(page, course, lesson, links, assetVersion) {
  const meta = lessonMeta(lesson, course.config);
  const lessonPage = { ...page, title: lesson.title, nav_title: lesson.title, description: meta.description, relativePath: `${course.config.id}/course/${lesson.id}/index.md` };
  const sourcePage = { ...lessonPage, relativePath: `${course.config.contentPath ?? `${course.config.id}/course`}/lessons/${lesson.id}.md` };
  return { outputPath: `${meta.path.slice(1)}index.html`, html: layout(lesson.title, renderCourseRail(course, lesson.id), renderLesson(course, lesson, { assetVersion, titleActions: pageActions(sourcePage, { lesson: true }) }), { variant: 'course', description: meta.description, canonical: meta.path, ogType: 'article', fullTitle: meta.fullTitle, links, currentPath: page.relativePath, image: courseCard, jsonLd: pageStructuredData(lessonPage, lessonJsonLd(course, lesson)) }) };
}

// Two paths (C3a): build your own agent, or bring the agent you use. Both link /skills/.
function renderHome(pages) {
  const links = siteLinks(pages);
  const card = ({ eyebrow, heading, id, path: choice, text, actions }) => `<section class="path-card" data-path="${choice}" aria-labelledby="${id}"><p class="path-eyebrow eyebrow">${eyebrow}</p><h2 id="${id}">${heading}</h2><p>${text}</p><ul class="path-actions">${actions.filter(Boolean).map(([href, label, placement], index) => `<li><a${index === 0 ? ' class="path-primary button-primary"' : ''} href="${href}"${placement ? ` data-placement="${placement}"` : ''}>${escapeHtml(label)}</a></li>`).join('')}</ul></section>`;
  const cards = [
    card({
      eyebrow: 'Agentware',
      heading: 'Build your own agent',
      id: 'build-your-own-agent',
      path: 'build',
      text: 'Write tools and run the agent loop on any OpenAI-compatible model. You need a model key, not a Kei account.',
      actions: [
        [(links.trustCourse ?? links.course)?.href ?? links.agentware, 'Start the course →', 'docs-home-agentware'],
      ],
    }),
    card({
      eyebrow: 'Kei',
      heading: 'Bring the agent you use',
      id: 'bring-the-agent-you-use',
      path: 'bring',
      text: 'Claude Code, Codex, OpenCode, Pi or Open WebUI. Connect it, add a policy, and see one allow and one deny.',
      actions: [
        links.bring && [links.bring.href, 'Connect your agent ↗', 'docs-home-connect-agent'],
        links.harnessCommands && [links.harnessCommands, 'Limit what your agent can run', 'docs-home-limit-agent'],
      ],
    }),
  ].join('');
  const research = links.research ? `<p class="home-research">Background reading: <a href="${links.research}">Research</a> has the Haikei Labs white papers on Kei policy architecture, with every published version.</p>` : '';
  const learnCards = [
    links.course && [links.course.href, 'Course · 50 min', 'Intro to tool calls', 'docs-home-learn-tool-calling'],
    links.trustCourse && [links.trustCourse.href, 'Course · 35 min', 'Build an agent you can trust', 'docs-home-learn-trust'],
    links.evalsCourse && [links.evalsCourse.href, 'Course · 8 lessons', 'How do you evaluate an AI agent?', 'docs-home-learn-evals'],
    [playgroundHref('/play', 'docs-home-playground-game'), 'Playground · 2 min', 'Try to break an agent', 'docs-home-playground-game'],
  ].filter(Boolean).map(([href, meta, title, placement]) => `<a href="${href}" data-placement="${placement}"><span>${meta}</span><b>${title}</b></a>`).join('');
  const orientation = `<div class="home-orientation"><div><b>Agentware</b><span>The open-source SDK for building agents in TypeScript, Go or Python.</span></div><div><b>Kei</b><span>Policies and audit for the agents you run: allow or deny each tool call, and keep the record.</span></div><div><b>Haikei Skills</b><span>Instructions that teach your coding assistant to use both.</span></div></div>`;
  const body = `<h1>Haikei docs</h1><p class="home-intro">Build your own agent, put guardrails on the agent you already use, and check what they did.</p>${searchControl('home-search', 'Search the docs: policies, connectors, tool calls…')}<section class="home-orient-section" aria-label="Products">${orientation}</section><h2 class="home-section-title">Two ways to start</h2><div class="path-grid">${cards}</div><h2 class="home-section-title">Learn by doing</h2><div class="learn-grid">${learnCards}</div><p class="home-all-tutorials"><a href="${links.tutorials}" data-placement="docs-home-all-tutorials">All tutorials and courses →</a></p>${research}`;
  return layout('Haikei documentation', sidebar(pages, '', links), body, { fullTitle: homeTitle, links, jsonLd: [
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

export function llmsText(manifest, extra = []) {
  const pages = [{ title: 'Haikei documentation', path: '/' }, ...manifest, ...extra.map((url) => ({ title: url.split('/').filter(Boolean).at(-1)?.replace(/-/g, ' ') ?? 'Course lesson', path: url }))];
  return `# Haikei Labs documentation\n\nGuides for building and using AI agents with Agentware, Haikei Skills, and Kei.\n\n${pages.map(({ title, path: url }) => `- [${title}](${docsUrl}${url})`).join('\n')}\n`;
}

// Cloudflare Pages _headers. Cache rules by asset type come first, then one shared noindex
// rule and each raw .md copy names its HTML page as canonical (Link header, C5).
// the HTML page and not the copy. Cloudflare Pages accepts at most 100 rules.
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
  ];
  const total = cacheRules.length + 1 + pages.length + 1;
  if (total > maxHeaderRules) throw new Error(`_headers would need ${total} rules (${cacheRules.length} cache rules, 1 Markdown noindex rule, ${pages.length} Markdown canonical rules and 1 home Markdown canonical rule); Cloudflare Pages allows ${maxHeaderRules}.`);
  return [
    ...cacheRules.map(([pattern, value]) => `${pattern}\n  Cache-Control: ${value}\n`),
    '/*.md\n  X-Robots-Tag: noindex\n',
    ...pages.map((page) => `/${page.relativePath}\n  Link: <${docsUrl}${pageHref(page)}>; rel="canonical"\n`),
    `/index.md\n  Link: <${docsUrl}/>; rel="canonical"\n`,
  ].join('');
}

export async function loadDocs(contentDir = path.join(repoRoot, 'content')) {
  const files = await markdownFiles(contentDir);
  if (!files.length) throw new Error(`No Markdown pages found in ${contentDir}`);
  const pages = [];
  for (const file of files) pages.push(validatePage(file.relativePath, await readFile(file.absolute, 'utf8')));
  pages.sort((a, b) => a.product.localeCompare(b.product) || a.relativePath.localeCompare(b.relativePath));
  checkNavOrder(pages);
  return pages;
}

export async function buildDocs({ contentDir = path.join(repoRoot, 'content'), outputDir = path.join(repoRoot, 'dist'), assetsDir = path.join(repoRoot, 'assets'), courseDir = process.env.COURSE_DIR ?? path.join(contentDir, 'agentware/course'), compatFile = defaultCompatFile } = {}) {
  markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const href = token.attrGet('href');
    if (href?.startsWith('/content/')) token.attrSet('href', href.replace(/^\/content\//, '/').replace(/\.html(?=([?#]|$))/, ''));
    if (href?.startsWith(consoleUrl) && env?.appSource) token.attrSet('href', appLink(href, env.appSource));
    return self.renderToken(tokens, index, options);
  };
  const pages = await loadDocs(contentDir);
  const courses = new Map();
  for (const config of Object.values(courseConfigs)) {
    const dir = config.contentPath ? path.join(contentDir, config.contentPath) : config.id === 'agentware' ? courseDir : path.join(contentDir, config.id, 'course');
    if (!existsSync(path.join(dir, 'index.md'))) continue;
    const course = loadCourse(dir, { latest: readLatestAgentware(compatFile) });
    if (course.hub.course !== config.id) throw new Error(`${dir}: expected course: ${config.id}`);
    courses.set(config.id, { course, dir });
    for (const warning of course.warnings) console.warn(formatWarning(warning));
    // The course directory owns its hub page. With a fixture courseDir the content root
    // may hold the real hub too; its front matter must not mix into the fixture course.
    const relativePath = config.contentPath ? `${config.contentPath}/index.md` : `${config.id}/course/index.md`;
    const hub = validatePage(relativePath, await readFile(path.join(dir, 'index.md'), 'utf8'));
    const existing = pages.findIndex(page => page.relativePath === relativePath);
    if (existing === -1) pages.push(hub);
    else pages[existing] = hub;
  }
  checkNavOrder(pages);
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
  // The share card arrives from design-system; until then og:image points at the C5 path.
  if (existsSync(path.join(assetsDir, 'social'))) await cp(path.join(assetsDir, 'social'), path.join(outputDir, 'assets/social'), { recursive: true });
  const links = siteLinks(pages);
  for (const { course, dir } of courses.values()) await cp(path.join(dir, 'data'), path.join(outputDir, course.config.dataPath.slice(1)), { recursive: true, filter: source => path.basename(source) !== 'manifest.json' });
  const lessonPaths = [];
  const lastmod = new Map();
  for (const page of pages) {
    let result = renderPage(page, pages, links);
    const entry = courses.get(page.course);
    const hubPath = entry?.course.config.contentPath ? `${entry.course.config.contentPath}/index.md` : `${page.course}/course/index.md`;
    const course = entry && page.relativePath === hubPath ? entry.course : null;
    if (course) {
      result = renderCourseHubPage(page, course, links);
      if (newestUpdated(course.lessons)) lastmod.set(pageHref(page), newestUpdated(course.lessons));
      for (const lesson of course.lessons) {
        const lessonPage = renderLessonPage(page, course, lesson, links, version);
        await mkdir(path.dirname(path.join(outputDir, lessonPage.outputPath)), { recursive: true });
        await writeFile(path.join(outputDir, lessonPage.outputPath), lessonPage.html);
        const lessonSource = `${course.config.contentPath ?? `${course.config.id}/course`}/lessons/${lesson.id}.md`;
        await mkdir(path.dirname(path.join(outputDir, lessonSource)), { recursive: true });
        await cp(path.join(entry.dir, 'lessons', `${lesson.id}.md`), path.join(outputDir, lessonSource));
        lessonPaths.push(lessonHref(lesson.id, course.config));
        if (lesson.updated) lastmod.set(lessonHref(lesson.id, course.config), lesson.updated);
      }
    }
    const { outputPath, html } = result;
    const htmlFile = path.join(outputDir, outputPath);
    const markdownFile = path.join(outputDir, page.relativePath);
    await mkdir(path.dirname(htmlFile), { recursive: true });
    await writeFile(htmlFile, html);
    await mkdir(path.dirname(markdownFile), { recursive: true });
    await cp(course ? path.join(entry.dir, 'index.md') : path.join(contentDir, page.relativePath), markdownFile);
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
  const keiQuickstart = navSections(pages).find(section => section.product === 'kei' && section.group === 'Get started')?.pages[0];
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
    // Moved pages keep their old addresses working.
    '/agentware/languages/ /agentware/reference/languages 301',
    '/agentware/languages /agentware/reference/languages 301',
    '/agentware/languages/go /agentware/build/go 301',
    '/tutorials/build-a-protected-agent /tutorials/add-permissions-and-audit 301',
    '/tutorials/build-a-protected-agent/ /tutorials/add-permissions-and-audit 301',
    '/tutorials/hacker-news-research-agent /tutorials/build-an-agent-you-can-trust/ 301',
    '/tutorials/add-permissions-and-audit /tutorials/build-an-agent-you-can-trust/ 301',
    // Moved Kei reference pages.
    '/kei/get-started/install-skills /skills/ 301',
    '/kei/reference/agentware-sdk /agentware/build/overview 301',
    '/kei/reference/whitepaper-policy-decision-and-enforcement /research/policy-decision-and-enforcement 301',
    '/kei/reference/whitepaper-policy-decision-and-enforcement.md /research/policy-decision-and-enforcement.md 301',
    // The Principal Model v1.1 text is published as written; its banner links repository
    // paths, which resolve relative to its page.
    '/research/docs/whitepapers/policy-decision-and-enforcement.md /research/policy-decision-and-enforcement 301',
    '/research/docs/whitepapers/policy-decision-and-enforcement.pdf https://haikeilabs.com/whitepapers/policy-decision-and-enforcement.pdf 301',
    '',
  ].join('\n'));
  await writeFile(path.join(outputDir, 'index.html'), renderHome(pages));
  // Page manifest consumed by `kei docs` (HAI-735). Keep this shape stable.
  const manifest = orderedPages(pages).map((page) => ({ slug: pageSlug(page), title: page.title, path: pageHref(page), product: page.product }));
  for (const entry of manifest) {
    const page = pages.find((candidate) => pageHref(candidate) === entry.path);
    entry.nav_title = navTitle(page);
  }
  await writeFile(path.join(outputDir, 'index.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(path.join(outputDir, 'sitemap.xml'), sitemapXml(manifest, lessonPaths, lastmod));
  await writeFile(path.join(outputDir, 'llms.txt'), llmsText(manifest, lessonPaths));
  await writeFile(path.join(outputDir, 'index.md'), `# Haikei documentation\n\nThere are two ways to start: build your own agent with [Agentware](${docsUrl}/agentware/build/overview), or bring the coding agent you use and add [Kei](${docsUrl}/kei/get-started/bring-your-agent) policies. Browse [all tutorials and courses](${docsUrl}/tutorials/), [Haikei Skills](${docsUrl}/skills/), and [Research](${docsUrl}/research/).\n`);
  await writeFile(path.join(outputDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${docsUrl}/sitemap.xml\n`);
  await writeFile(path.join(outputDir, '_headers'), headersFile(orderedPages(pages), assets));
  const notFoundLinks = siteLinks(pages);
  const notFound = `<div class="not-found"><p class="eyebrow">404 · Page not found</p><h1>We couldn't find that page</h1><p>It may have moved when the docs were reorganized. Start from the docs home, or open one of the two ways to start.</p><a class="button-primary" href="/">Go to docs home</a><div class="not-found-links"><a href="${notFoundLinks.agentware}">Build your own agent <span aria-hidden="true">→</span></a><a href="${notFoundLinks.kei}">Bring the agent you use <span aria-hidden="true">→</span></a></div></div>`;
  await writeFile(path.join(outputDir, '404.html'), layout('Page not found', sidebar(pages, '', notFoundLinks), notFound, { description: 'Find your way back to Haikei documentation.', canonical: '/404', links: notFoundLinks, notFound: true }));
  await checkBuiltRoutes(outputDir);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const pages = await buildDocs();
    console.log(`Built ${pages.length} pages into dist/`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
