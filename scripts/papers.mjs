import { escapeHtml, stripHtmlComments, stripLeadingTitle } from './render.mjs';

// The reading edition of the long research papers (R32). content/research/<paper>.md stays the
// one full copy of the text, published unchanged as the Markdown download. The build cuts it
// into an overview at the paper's old address and section pages at /research/<paper>/<slug>.
//
// `sections` is in document order. A section runs from its `from` heading (a heading id) to the
// next section, so no text is written twice or lost. `at` starts it later, at the first block
// after that heading whose text begins with the given words: for a long section with no
// headings inside, and for the notes above the paper. The slug is `from` unless `slug` is set.
// Everything before the first section stays on the overview.
const s = (from, title, options = {}) => ({ from, title, ...options });

// Chapters that read the same in both versions of the Principal Model.
const openingChapters = [
  s('1-introduction', '1. Introduction'),
  s('12-problem-statement', '1.2 Problem Statement'),
  s('13-scope', '1.3–1.4 Scope and non-goals'),
  s('15-terminology', '1.5 Terminology'),
  s('2-background', '2. Background'),
  s('22-architectural-limitations-of-prior-art', '2.2 Architectural Limitations of Prior Art'),
  s('23-related-research-and-standards', '2.3 Related Research and Standards'),
  s('3-system-model', '3. System Model'),
  s('33-delegation', '3.3–3.4 Delegation, resources and actions'),
  s('35-policy', '3.5 Policy'),
  s('4-architecture', '4. Architecture'),
];
const closingChapters = [
  s('52-authorization-flow', '5.2 Authorization Flow'),
  s('53-authorization-model', '5.3–5.4 Authorization and failure handling'),
  s('55-observability', '5.5 Observability'),
  s('6-the-principal-delegation-protocol', '6. The Principal Delegation Protocol'),
  s('62-consent-based-authorization', '6.2 Consent-Based Authorization'),
  s('63-agent-harness-tokens', '6.3 Agent Harness Tokens'),
  s('64-policy-enforcement-point', '6.4–6.5 Enforcement point and audit'),
  s('7-security-analysis', '7. Security Analysis'),
  s('72-security-properties', '7.2 Security Properties'),
  s('73-comparison-to-prior-art', '7.3–7.4 Prior art and limitations'),
  s('8-related-work', '8. Related Work'),
  s('84-model-context-protocol-mcp', '8.4–8.5 MCP and Tailscale ACLs'),
  s('9-limitations-and-open-questions', '9. Limitations and Open Questions'),
  s('10-future-enhancements', '10. Future Enhancements'),
  s('102-ephemeral-key-handshake', '10.2–10.4 Key handshake, MCP and analysis'),
  s('11-conclusion', '11. Conclusion'),
];
const paperTitle = 'the-principal-model-user-delegated-attribute-based-access-control-for-agentic-ai-systems';

export const papers = {
  'research/policy-decision-and-enforcement.md': {
    label: 'Policy decisions',
    sections: [
      s('executive-summary', 'Executive summary'),
      s('1-pdp-and-pep-in-plain-language', '1. PDP and PEP in plain language'),
      s('2-two-enforcement-paths', '2. Two enforcement paths'),
      s('custom-harnesses-and-connectors-runtime-local-decision-and-enforcement', '2. Custom agents and connectors', { slug: 'custom-harnesses-and-connectors' }),
      s('3-how-policies-combine-deny-overrides', '3. How policies combine: deny overrides'),
      s('3-how-policies-combine-deny-overrides', '3. Deny overrides: worked example', { at: 'Worked example.', slug: 'deny-overrides-worked-example' }),
      s('4-what-kei-controlsand-what-it-does-not', '4. What Kei controls—and what it does not', { slug: '4-what-kei-controls' }),
      s('5-identity-sessions-and-audit', '5. Identity, sessions, and audit'),
      s('6-design-principles', '6–7. Design principles and planned work'),
      s('conclusion', 'Conclusion and references'),
    ],
  },
  'research/principal-model-v1-0-2026-07-23.md': {
    label: 'Principal Model v1.0',
    historical: true,
    sections: [
      s(paperTitle, 'Abstract', { slug: 'abstract' }),
      ...openingChapters,
      s('42-architecture-overview', '4.2 Architecture Overview'),
      s('43-component-responsibilities', '4.3 Component Responsibilities'),
      s('432-abac-engine-cmdabac-engine', '4.3.2 ABAC Engine', { slug: '432-abac-engine' }),
      s('432-abac-engine-cmdabac-engine', '4.3.2–4.3.3 More endpoints and Config UI', { at: 'Additional Endpoints:', slug: '433-config-ui' }),
      s('44-trust-boundaries', '4.4 Trust Boundaries'),
      s('5-technical-mechanisms', '5. Technical Mechanisms'),
      s('51-data-model', '5.1 Data Model: policies and audit logs', { at: 'policies: ACL rules', slug: '51-data-model-policies-and-audit-logs' }),
      s('51-data-model', '5.1 Data Model: user consents', { at: 'user_consents: Delegation grants', slug: '51-data-model-user-consents' }),
      ...closingChapters,
      s('references', 'References'),
      s('appendix-a-component-specifications', 'Appendix A: Component Specifications'),
      s('a2-oidc-bridge', 'A.2–A.3 OIDC Bridge and Config UI'),
      s('appendix-b-api-reference', 'Appendix B: API Reference'),
      s('b2-policy-management', 'B.2–B.3 Policy management and audit logs'),
      s('appendix-c-database-schema', 'Appendix C: Database Schema'),
      s('appendix-d-deployment', 'Appendix D: Deployment'),
    ],
  },
  'research/principal-model-v1-1-2026-10-07.md': {
    label: 'Principal Model v1.1',
    historical: true,
    sections: [
      s(null, 'Errata', { at: 'Note: Errata.', slug: 'errata' }),
      s(paperTitle, 'Title and historical banner', { slug: 'title' }),
      s('abstract', 'Abstract'),
      ...openingChapters,
      s('42-conceptual-architecture', '4.2 Conceptual Architecture'),
      s('43-component-responsibilities', '4.3 Component Responsibilities'),
      s('432-abac-engine-policy-decision-point', '4.3.2–4.3.3 ABAC Engine and Config UI', { slug: '432-abac-engine' }),
      s('44-trust-boundaries', '4.4 Trust Boundaries'),
      s('5-technical-mechanisms', '5. Technical Mechanisms'),
      ...closingChapters,
      s('references', 'References', { note: 'errata' }),
      s('protocols-specifications', 'References: Protocols & Specifications'),
      s('appendix-a-conceptual-architecture', 'Appendix A: Conceptual Architecture'),
      s('appendix-b-policy-language', 'Appendix B: Policy Language'),
      s('appendix-c-research-context', 'Appendix C: Research Context'),
      s('c2-compliance-standards', 'C.2–C.3 Standards and protocols'),
    ],
  },
};

// The words of an inline token, without the # link that headings end with.
const plainText = (inline) => (inline?.children ?? []).filter((child) => child.type !== 'html_inline').map((child) => child.type === 'softbreak' ? ' ' : child.content).join('');

// The index of the token that opens a section.
function sectionStart(tokens, { from, at }, file) {
  const heading = from ? tokens.findIndex((token) => token.type === 'heading_open' && token.attrGet('id') === from) : 0;
  if (heading < 0) throw new Error(`${file}: no heading #${from} for a paper section`);
  if (!at) return heading;
  for (let i = heading; i < tokens.length; i += 1) {
    if (from && i > heading && tokens[i].type === 'heading_open') break;
    if (tokens[i].level === 0 && tokens[i].nesting >= 0 && plainText(tokens.slice(i).find((token) => token.type === 'inline')).startsWith(at)) return i;
  }
  throw new Error(`${file}: no block that starts with “${at}” after #${from}`);
}

// A rule between two sections separates nothing once each has its own page.
function trimRules(tokens) {
  let end = tokens.length;
  while (end && tokens[end - 1].type === 'hr') end -= 1;
  return tokens.slice(0, end);
}

// The page's H1 already shows the section's own heading. Drop it, keep its id for links to it,
// and move the headings below it up so that they start at h2.
function sectionHeadings(tokens, title) {
  let id = '';
  if (tokens[0]?.type === 'heading_open' && plainText(tokens[1]) === title) {
    id = tokens[0].attrGet('id');
    tokens = tokens.slice(3);
  }
  const level = (token) => Number(token.tag.slice(1));
  const shift = Math.min(...tokens.filter((token) => token.type === 'heading_open').map(level)) - 2;
  const toc = [];
  tokens.forEach((token, i) => {
    if (!/^heading_(open|close)$/.test(token.type)) return;
    token.tag = `h${level(token) - shift}`;
    if (token.type === 'heading_open' && level(token) <= 3) toc.push({ level: level(token), id: token.attrGet('id'), text: plainText(tokens[i + 1]) });
  });
  return { id, tokens, toc };
}

// Old links name a heading on the overview (/research/<paper>#31-principal). A server never sees
// the fragment, so each old id stays on the overview as an anchor beside the section that has
// the heading now, and this script opens that section. Without it the link still lands there.
const openFragment = `<script>(function () {
  function open() {
    var id = location.hash.slice(1)
    try { id = decodeURIComponent(id) } catch (e) { return }
    var anchor = id && document.getElementById(id)
    var section = anchor && anchor.getAttribute('data-section')
    if (section) location.replace(section)
  }
  open()
  addEventListener('hashchange', open)
})()</script>`;

// Two columns on desktop, one on a phone, so that every section is listed above the fold.
const contentsStyle = 'columns: 2 18rem; column-gap: 1.25rem; padding-left: 0; list-style: none; font-size: .875rem; line-height: 1.25;';

function contentsHtml(sections) {
  const items = sections.map(({ href, title, ids }) => `<li>${ids.map((id) => `<span id="${escapeHtml(id)}" data-section="${escapeHtml(`${href}#${id}`)}"></span>`).join('')}<a href="${href}">${escapeHtml(title)}</a></li>`).join('');
  return `<nav aria-label="Sections of this paper"><p><strong>Read it by section</strong></p><ul style="${contentsStyle}">${items}</ul></nav>${openFragment}`;
}

// Cuts one validated page into an overview page with `sections`, all of which renderPage can render. Each has
// `renderBody(markdown, env)`. A section also has the `paper` it belongs to, the Markdown copy
// to publish and the source file to edit.
export function splitPaper(page, markdown) {
  const config = papers[page.relativePath];
  const file = page.relativePath;
  const href = `/${file.replace(/\.md$/, '')}`;
  const body = stripHtmlComments(stripLeadingTitle(page.body));
  const lines = body.split('\n');
  const tokens = markdown.parse(body, {});
  const starts = config.sections.map((section) => sectionStart(tokens, section, file));
  starts.forEach((start, i) => {
    if (start <= (starts[i - 1] ?? 0)) throw new Error(`${file}: section “${config.sections[i].title}” is out of document order`);
  });
  const sections = config.sections.map((section, i) => {
    const slug = section.slug ?? section.from;
    const range = tokens.slice(starts[i], starts[i + 1]);
    const ids = range.filter((token) => token.type === 'heading_open').map((token) => token.attrGet('id'));
    const { id, tokens: content, toc } = sectionHeadings(trimRules(range), section.title);
    const seoTitle = `${section.title} · ${config.label}`;
    const description = `“${section.title}” in ${config.historical ? `${page.title}, a superseded` : `“${page.title}”, a`} Haikei Labs white paper.`;
    const copy = lines.slice(tokens[starts[i]].map[0], tokens[starts[i + 1]]?.map[0]).join('\n') + (starts[i + 1] ? '\n' : '');
    const context = `<p${id ? ` id="${escapeHtml(id)}"` : ''}>${config.historical ? '<strong>Historical version, superseded.</strong> ' : ''}Part of <a href="${href}">${escapeHtml(page.title)}</a>.</p>`;
    const note = section.note === 'errata' ? `<p>Some of these references are cited incorrectly. See the <a href="${href}/errata">errata</a>.</p>` : '';
    return {
      title: section.title,
      seo_title: seoTitle,
      nav_title: seoTitle,
      description,
      type: page.type,
      product: page.product,
      relativePath: `${href.slice(1)}/${slug}.md`,
      sourcePath: file,
      paper: { title: page.title, href },
      href: `${href}/${slug}`,
      ids,
      markdownCopy: `---\ntitle: ${JSON.stringify(seoTitle)}\ndescription: ${JSON.stringify(description)}\ntype: ${page.type}\nproduct: ${page.product}\n---\n\n${copy}`,
      renderBody(md, env) {
        env.toc = toc;
        return `${context}${note}${md.renderer.render(content, md.options, env)}`;
      },
    };
  });
  const front = trimRules(tokens.slice(0, starts[0]));
  // The full text in one file is a download, not a page.
  for (const token of front) for (const child of token.children ?? []) if (child.type === 'link_open' && child.attrGet('href') === `/${file}`) child.attrSet('download', '');
  return {
    ...page,
    sections,
    renderBody(md, env) {
      env.toc = [];
      return `${md.renderer.render(front, md.options, env)}${contentsHtml(sections)}`;
    },
  };
}
