// The site chrome every page shares: header menus (R2), the "Build it with us" band (R10)
// and the footer (R9). Page content and the sidebar trees stay in build.mjs.
import { appLink, consoleUrl, discordUrl, githubUrl, playgroundHref, siteUrl } from './links.mjs';
import { escapeHtml } from './render.mjs';

const logoMark = '<svg class="logo" width="28" height="28" viewBox="0 0 32 32" role="img" aria-label="Haikei Labs"><rect x="9.5" y="9.5" width="13" height="13" rx="1.4" fill="var(--logo-plane)"/><rect x="1" y="1" width="21.5" height="21.5" rx="2.2" fill="none" stroke="var(--logo-plane)" stroke-width="2.1"/><rect x="9.5" y="9.5" width="21.5" height="21.5" rx="2.2" fill="none" stroke="var(--logo-front)" stroke-width="2.1"/><circle cx="13.3" cy="13.3" r="1.65" fill="var(--logo-point)"/><circle cx="18.7" cy="13.3" r="1.65" fill="var(--logo-point)"/><circle cx="13.3" cy="18.7" r="1.65" fill="var(--logo-point)"/><circle cx="18.7" cy="18.7" r="1.65" fill="var(--logo-point)"/></svg>';
// GitHub: the Octicon path from the brand package's GithubIcon. Discord: its
// assets/harnesses/discord.svg. Arrow: Lucide arrow-up-right.
const icon = (viewBox, path) => `<svg viewBox="${viewBox}" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const githubIcon = icon('0 0 16 16', 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z');
const discordIcon = icon('0 0 24 24', 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z');
export const externalArrow = '<svg class="external-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
export const newTab = 'target="_blank" rel="noopener noreferrer"';

// The header menus. `page` is the content file the link needs: an entry whose page does
// not exist is left out, so a menu never links nowhere. A group with no heading is a plain
// list. Clicks are reported as `docs-header-<key>`, or under the menu's own `placement`.
const menus = [
  // This menu was called Quickstart; it keeps that analytics placement so its history stays in one series.
  { key: 'documentation', label: 'Documentation', placement: 'docs-header-quickstart', groups: [
    ['', [
      { label: 'Overview', page: 'kei/overview.md', href: '/kei/overview' },
    ]],
    ['Set policies for your agent', [
      { label: 'Claude Code', page: 'quickstart/claude-code.md', href: '/quickstart/claude-code' },
      { label: 'Codex', page: 'quickstart/codex.md', href: '/quickstart/codex' },
      { label: 'OpenCode', page: 'quickstart/opencode.md', href: '/quickstart/opencode' },
      { label: 'Pi in a sandbox', page: 'quickstart/pi-in-sandbox.md', href: '/quickstart/pi-in-sandbox' },
      { label: 'Open WebUI', page: 'quickstart/open-webui.md', href: '/quickstart/open-webui' },
    ]],
    ['For admins', [
      { label: 'Roll out to your organization', page: 'kei/guides/roll-out-kei.md', href: '/kei/guides/roll-out-kei' },
      { label: 'Give a group access', page: 'kei/get-started/give-a-group-access.md', href: '/kei/get-started/give-a-group-access' },
      { label: 'Sync an Entra security group', page: 'kei/connect-your-harness/directory-sync.md', href: '/kei/connect-your-harness/directory-sync' },
    ]],
    ['Kei', [
      { label: 'Haikei Skills', page: 'skills.md', href: '/skills/' },
      { label: 'Kei reference', page: 'kei/reference/cli.md', href: '/kei/reference/cli' },
    ]],
  ] },
  { key: 'build', label: 'Build', groups: [
    ['Agentware', [
      { label: 'Build your first agent', page: 'agentware/build/overview.md', href: '/agentware/build/overview' },
      { label: 'TypeScript', page: 'agentware/build/typescript.md', href: '/agentware/build/typescript' },
      { label: 'Go', page: 'agentware/build/go.md', href: '/agentware/build/go' },
      { label: 'Python', page: 'agentware/build/python.md', href: '/agentware/build/python' },
    ]],
    ['Ship it', [
      { label: 'Examples', page: 'examples/index.md', href: '/examples/' },
      { label: 'Add Kei to your agent', page: 'agentware/build/policy-and-audit.md', href: '/agentware/build/policy-and-audit' },
      { label: 'Agentware reference', page: 'agentware/reference/languages.md', href: '/agentware/reference/languages' },
    ]],
  ] },
  { key: 'learn', label: 'Learn', groups: [
    ['Courses', [
      { label: 'Intro to tool calls', meta: '50 min', page: 'agentware/course/index.md', href: '/agentware/course/' },
      { label: 'Evaluate an AI agent', meta: '8 lessons', page: 'evals/course/index.md', href: '/evals/course/' },
    ]],
    ['Playground', [
      { label: 'Break my guardrails', playground: '/play', placement: 'docs-header-playground-game' },
      { label: 'Agent builder', playground: '/builder/task', placement: 'docs-header-playground-builder' },
      { label: 'Eval builder', playground: '/evals', placement: 'docs-header-playground-evals' },
    ]],
    ['Read', [
      { label: 'Builds', page: 'builds/index.md', href: '/builds/' },
      { label: 'Research', page: 'research/index.md', href: '/research/' },
    ]],
  ] },
];

// The menu a page belongs to, so the header shows where the reader is.
function currentMenu(currentPath) {
  if (!currentPath) return '';
  if (/^(builds|guides|evals|research|agentware\/course)\//.test(currentPath)) return 'learn';
  return /^(agentware|examples)\//.test(currentPath) ? 'build' : 'documentation';
}

// The Quickstart link to the docs home, then the menus. <details> keeps the menus working
// without JavaScript. The shared name closes the other menus; the header and the mobile
// panel use different names.
function siteMenus(pages, currentPath, name, home) {
  const exists = new Set(pages.map((page) => page.relativePath));
  const entry = (menuPlacement) => ({ label, meta, href, page, playground, placement = menuPlacement }) => {
    const target = playground ? playgroundHref(playground, placement) : href;
    const external = target.startsWith('https://');
    const current = page && page === currentPath && !target.includes('#') ? ' aria-current="page"' : '';
    return `<li><a href="${escapeHtml(target)}" data-placement="${placement}"${external ? ` ${newTab}` : ''}${current}><span>${label}</span>${meta ? ` <span class="site-menu-meta">${meta}</span>` : ''}${external ? externalArrow : ''}</a></li>`;
  };
  const quickstart = `<a class="site-nav-link" href="/"${home ? ' aria-current="page"' : ''}>Quickstart</a>`;
  return quickstart + menus.map(({ key, label, groups, placement = `docs-header-${key}` }) => {
    const body = groups.map(([heading, entries]) => [heading, entries.filter(({ page }) => !page || exists.has(page))])
      .filter(([, entries]) => entries.length)
      .map(([heading, entries]) => `${heading ? `<p class="eyebrow site-menu-heading">${heading}</p>` : ''}<ul>${entries.map(entry(placement)).join('')}</ul>`).join('');
    return `<details class="site-menu${key === currentMenu(currentPath) ? ' is-current' : ''}" data-menu="${key}" name="${name}"><summary>${label}</summary><div class="site-menu-panel">${body}</div></details>`;
  }).join('');
}

const iconLinks = `<a class="icon-link" href="${githubUrl}" ${newTab} aria-label="Haikei Labs on GitHub">${githubIcon}</a><a class="icon-link" href="${discordUrl}" ${newTab} aria-label="Haikei on Discord">${discordIcon}</a>`;
const accountLinks = `<a class="header-link header-console" href="${escapeHtml(appLink(`${consoleUrl}/`, 'docs-header-console'))}" ${newTab}>Console${externalArrow}</a><a class="header-link header-signin" href="${escapeHtml(appLink(`${consoleUrl}/`, 'docs-header-signin'))}">Sign in</a>`;

export function siteHeader({ pages, currentPath, home, search }) {
  return `<header class="site-header">
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false">Menu</button>
    <a class="brand" href="${siteUrl}" aria-label="Haikei Labs home">${logoMark}<span class="wordmark">Haikei Labs</span></a>
    <nav class="global-nav" aria-label="Site">${siteMenus(pages, currentPath, 'site-menu', home)}</nav>
    <span class="header-spacer"></span>
    ${search}
    ${iconLinks}
    ${accountLinks}
    <button class="theme-toggle" type="button" aria-label="Switch color theme"></button>
  </header>`;
}

// The top of the mobile menu panel: the header's menus as accordions, then its links.
export function mobileMenu(pages, currentPath, home) {
  return `<div class="menu-hint">Press <kbd>Esc</kbd> to close <span>Focus returns to Menu</span></div><nav class="sidebar-global" aria-label="Site menu">${siteMenus(pages, currentPath, 'mobile-menu', home)}<div class="sidebar-account">${iconLinks}${accountLinks}</div></nav>`;
}

// assets/site.js sends the form. Without JavaScript the feedback row is hidden.
export function communityBand() {
  const card = (href, mark, title, text, action) => `<a class="community-card" href="${href}" ${newTab}>${mark}<span><b>${title}</b><span class="community-text">${text}</span><span class="community-action">${action}${externalArrow}</span></span></a>`;
  return `<section class="community-band" aria-labelledby="community-title"><div class="page-width"><h2 class="eyebrow" id="community-title">Build it with us</h2><div class="community-cards">${card(githubUrl, githubIcon, 'GitHub', 'Agentware, examples and skills are open source. Found a bug? Open an issue.', 'github.com/HaikeiLabs')}${card(discordUrl, discordIcon, 'Discord', 'Stuck? Ask in Discord. The founders and other builders answer there.', 'Join the server')}</div><details class="feedback"><summary><span class="button-dark">Send feedback</span><span class="community-text">Was this page useful? Something confusing? Tell the team.</span></summary><form class="feedback-form" novalidate><fieldset><legend class="sr-only">Was this page useful?</legend><label class="feedback-choice"><input type="radio" name="useful" value="Helpful"><span>Helpful</span></label><label class="feedback-choice"><input type="radio" name="useful" value="Not helpful"><span>Not helpful</span></label></fieldset><label class="feedback-label" for="feedback-text">What should we change?</label><textarea class="field" id="feedback-text" name="message" rows="3" maxlength="3000" placeholder="The step that lost me was…"></textarea><div class="feedback-send"><button class="button-primary" type="submit">Send</button><span class="community-text">Sent with this page’s address.</span></div><p class="feedback-error" role="alert" hidden><span data-feedback-message></span><span data-feedback-help> You can also ask <a href="${discordUrl}" ${newTab}>the developer community on Discord${externalArrow}</a>.</span></p></form><p class="feedback-done" role="status"></p></details></div></section>`;
}

// Copy and links match the marketing site's footer; Discord uses the docs' one invite URL. Pages on
// haikeilabs.com open in place, as they do there; the arrow marks the other sites.
const footerLinks = [
  ['Manifesto', `${siteUrl}/manifesto`], ['Plans &amp; Team', `${siteUrl}/team`], ['Contact', `${siteUrl}/team#contact`], ['Journal', `${siteUrl}/blog`],
  ['Context Engineering essay', `${siteUrl}/manifesto/context-engineering`],
  ['Docs', '/'],
  ['Playground', playgroundHref('/', 'docs-footer'), true],
  ['GitHub', githubUrl, true],
  ['Discord', discordUrl, true],
  ['LinkedIn', 'https://www.linkedin.com/company/haikei-labs', true],
  ['Terms', `${siteUrl}/terms`], ['Privacy', `${siteUrl}/privacy`],
];
// Published by buildDocs as an unchanged copy of the brand package's file.
export const nvidiaBadge = 'nvidia-inception-program-badge-rgb-for-screen.svg';

export function siteFooter() {
  return `<footer class="site-footer"><div class="page-width"><div class="footer-marks"><span class="footer-lockup">${logoMark.replace(' role="img" aria-label="Haikei Labs"', ' aria-hidden="true"')}<span>Haikei Labs</span></span><img src="/assets/images/partners/${nvidiaBadge}" alt="NVIDIA Inception Program member" width="120" height="52" loading="lazy" decoding="async"></div><nav class="footer-links" aria-label="Footer navigation">${footerLinks.map(([label, href, external]) => `<a href="${escapeHtml(href)}"${external ? ` ${newTab}` : ''}>${label}${external ? externalArrow : ''}</a>`).join('')}</nav><div class="footer-bottom"><p>© 2026 Haikei Labs, Inc. All rights reserved.</p><p>© 2026 NVIDIA and the NVIDIA logo are trademarks and/or registered trademarks of NVIDIA Corporation in the U.S. and other countries.</p><address>350 E 400 S STE 54112, Salt Lake City, UT 84111</address></div></div></footer>`;
}
