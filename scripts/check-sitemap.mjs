const baseUrl = process.env.DOCS_BASE_URL ?? 'http://127.0.0.1:4192';

function parseUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
}

function markdownPath(pathname) {
  if (pathname === '/') return '/index.md';
  if (pathname === '/builds/build-an-agent-you-can-trust/') return '/builds/agent-course/index.md';
  if (pathname === '/skills/') return '/skills.md';
  if (pathname.endsWith('/')) return `${pathname}index.md`;
  return `${pathname}.md`;
}

function decodeHtml(value) {
  return value.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[entity]);
}

async function main() {
  const sitemapResponse = await fetch(`${baseUrl}/sitemap.xml`);
  if (!sitemapResponse.ok) throw new Error(`sitemap.xml returned ${sitemapResponse.status}`);
  const urls = parseUrls(await sitemapResponse.text());
  if (!urls.length) throw new Error('sitemap.xml contains no URLs');

  const llmsResponse = await fetch(`${baseUrl}/llms.txt`);
  if (!llmsResponse.ok) throw new Error(`llms.txt returned ${llmsResponse.status}`);
  const llms = await llmsResponse.text();
  const listed = [...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(([, url]) => url);
  const missing = urls.filter((url) => !listed.includes(url));
  const extra = listed.filter((url) => !urls.includes(url));
  if (missing.length || extra.length) throw new Error(`llms.txt URL mismatch; missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}`);

  const indexResponse = await fetch(`${baseUrl}/index.json`);
  if (!indexResponse.ok) throw new Error(`index.json returned ${indexResponse.status}`);
  const manifest = await indexResponse.json();
  const markdownPaths = ['/index.md', ...manifest.map(({ path }) => markdownPath(path))];
  for (const pathname of [...new Set(markdownPaths)]) {
    const response = await fetch(`${baseUrl}${pathname}`, { method: 'HEAD' });
    if (!response.ok) throw new Error(`${pathname} returned ${response.status}`);
    if (!/noindex/i.test(response.headers.get('x-robots-tag') ?? '')) throw new Error(`${pathname} is missing X-Robots-Tag: noindex`);
  }

  for (const url of urls) {
    const route = new URL(url).pathname;
    const response = await fetch(`${baseUrl}${route}`);
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    const html = await response.text();
    const title = decodeHtml(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '');
    const h1Count = [...html.matchAll(/<h1\b/gi)].length;
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    if (h1Count !== 1) throw new Error(`${url} has ${h1Count} H1 elements; expected one`);
    if (title.length > 65) throw new Error(`${url} title is ${title.length} characters; maximum is 65`);
    if (canonical !== url) throw new Error(`${url} canonical is ${canonical ?? 'missing'}`);
    if (!jsonLd.length) throw new Error(`${url} has no JSON-LD`);
    for (const [, value] of jsonLd) JSON.parse(value);
  }

  console.log(`Checked ${urls.length} sitemap URLs, ${markdownPaths.length} Markdown copies, their metadata and JSON-LD, and llms.txt.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
