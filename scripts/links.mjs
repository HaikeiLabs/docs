// Public addresses the site chrome and pages link to.
export const siteUrl = 'https://haikeilabs.com';
export const docsUrl = 'https://docs.haikeilabs.com';
export const consoleUrl = 'https://app.haikeilabs.com';
export const discordUrl = 'https://discord.gg/g6QaTYWXDa';
export const githubUrl = 'https://github.com/HaikeiLabs';
// The one install line. content/kei/get-started/install-the-cli.md shows the same one.
export const installLine = 'curl -fsSL https://haikeilabs.com/install.sh | bash';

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

// A Playground link names the place it was clicked.
export function playgroundHref(pathname, source) {
  const url = new URL(pathname, 'https://playground.haikeilabs.com');
  url.searchParams.set('source', source);
  return url.href;
}
