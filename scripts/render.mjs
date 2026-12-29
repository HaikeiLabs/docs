import MarkdownIt from 'markdown-it';

export function renderKeiIntroduction() {
  return '<aside class="kei-introduction"><p>Kei is the platform that adds guardrails, tool-call policies, model routing and audit logs to the coding agent you already use: no separate router in your infrastructure. <a href="/kei/guides/how-kei-fits-your-harness">How Kei fits your coding agent</a></p></aside>';
}

import { escapeHtml, highlight } from '../assets/course/highlight.js';
export { escapeHtml, highlight } from '../assets/course/highlight.js';

// --- Headings, anchors, TOC ---------------------------------------------
export function slugify(text) {
  return text.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-') || 'section';
}

function inlineText(token) {
  return (token.children ?? []).filter((child) => ['text', 'code_inline'].includes(child.type)).map((child) => child.content).join('');
}

function headingsPlugin(md) {
  md.core.ruler.push('haikei_headings', (state) => {
    const seen = new Map();
    state.env.toc = [];
    state.tokens.forEach((token, i) => {
      if (token.type !== 'heading_open') return;
      const inline = state.tokens[i + 1];
      // Support the `{#custom-id}` suffix the content already uses.
      const last = inline.children?.[inline.children.length - 1];
      const custom = last?.type === 'text' && last.content.match(/\s*\{#([\w-]+)\}\s*$/);
      if (custom) last.content = last.content.slice(0, custom.index);
      const text = inlineText(inline);
      const base = custom ? custom[1] : slugify(text);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const id = count ? `${base}-${count}` : base;
      token.attrSet('id', id);
      const level = Number(token.tag.slice(1));
      if (level === 2 || level === 3) state.env.toc.push({ level, id, text });
      if (level >= 2) {
        const anchor = new state.Token('html_inline', '', 0);
        anchor.content = `<a class="anchor" href="#${id}" aria-label="Link to ${escapeHtml(text)}">#</a>`;
        inline.children.push(anchor);
      }
    });
  });
}

// --- Moved sections: [New page](/new/page#part) {#old-id}{#older-id} ------
// When a long page is split, its overview links each new page and keeps the old section ids
// on that link. A redirect never sees a #fragment, so this script follows an old one to the
// new page; without JavaScript the browser still lands on the link.
export const movedScript = `<script>(function () {
  function follow() {
    var moved = document.getElementById(location.hash.slice(1))
    if (moved && moved.dataset.moved) location.replace(moved.dataset.moved)
  }
  addEventListener('hashchange', follow)
  follow()
})()</script>\n`;

function movedSectionsPlugin(md) {
  md.core.ruler.push('haikei_moved_sections', (state) => {
    let found = false;
    for (const token of state.tokens) {
      if (token.type !== 'inline') continue;
      for (let i = 1; i < token.children.length; i++) {
        const text = token.children[i];
        const ids = text.type === 'text' && token.children[i - 1].type === 'link_close' && text.content.match(/^\s*((?:\{#[\w-]+\})+)/);
        if (!ids) continue;
        text.content = text.content.slice(ids[0].length);
        let open = i - 1;
        while (token.children[open].type !== 'link_open') open -= 1;
        const href = escapeHtml(token.children[open].attrGet('href'));
        const anchors = new state.Token('html_inline', '', 0);
        anchors.content = [...ids[1].matchAll(/[\w-]+/g)].map(([id]) => `<span id="${id}" data-moved="${href}"></span>`).join('');
        token.children.splice(open, 0, anchors);
        i += 1;
        found = true;
      }
    }
    if (!found) return;
    const script = new state.Token('html_block', '', 0);
    script.content = movedScript;
    state.tokens.push(script);
  });
}

// --- Callouts: > **Note:** ... and > **Warning:** ... --------------------
const CALLOUTS = { note: 'note', warning: 'warning' };

function calloutsPlugin(md) {
  md.core.ruler.push('haikei_callouts', (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'blockquote_open') continue;
      const inline = tokens[i + 2];
      if (tokens[i + 1]?.type !== 'paragraph_open' || inline?.type !== 'inline') continue;
      const [open, text, close] = (inline.children ?? []).filter((child) => child.type !== 'text' || child.content);
      const kind = open?.type === 'strong_open' && close?.type === 'strong_close' && CALLOUTS[text?.content.replace(/:$/, '').toLowerCase()];
      if (!kind) continue;
      tokens[i].attrJoin('class', `callout callout-${kind}`);
      tokens[i].attrSet('role', 'note');
    }
  });
}

// --- Long reference tables: **Reference table:** Label {#anchor}, then the table ---
// The table goes in a closed <details>. Its text stays in the page, so search engines and
// find in page still reach it; assets/site.js opens it for a link to the anchor.
function disclosuresPlugin(md) {
  md.core.ruler.push('haikei_disclosures', (state) => {
    const tokens = state.tokens;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'paragraph_open') continue;
      const children = tokens[i + 1].children.filter((child) => child.type !== 'text' || child.content);
      if (children[0]?.type !== 'strong_open' || children[1]?.content !== 'Reference table:' || children[2]?.type !== 'strong_close') continue;
      const line = tokens[i + 1].content;
      const label = children.slice(3);
      const last = label.at(-1);
      const anchor = last?.type === 'text' && last.content.match(/\s*\{#([\w-]+)\}\s*$/);
      if (!anchor) throw new Error(`Reference table line needs an anchor: "${line}" must end with {#anchor}`);
      last.content = last.content.slice(0, anchor.index);
      const summary = md.renderer.renderInline(label, md.options, state.env).trim();
      if (!summary) throw new Error(`Reference table line needs a label before its anchor: "${line}"`);
      if (tokens[i + 3]?.type !== 'table_open') throw new Error(`Reference table line must sit directly above a table: "${line}"`);
      const open = new state.Token('html_block', '', 0);
      open.content = `<details class="disclosure" id="${anchor[1]}"><summary>${summary}</summary>\n`;
      const close = new state.Token('html_block', '', 0);
      close.content = '</details>\n';
      const end = tokens.findIndex((token, index) => index > i && token.type === 'table_close');
      tokens.splice(end + 1, 0, close);
      tokens.splice(i, 3, open);
    }
  });
}

// --- Fenced code ---------------------------------------------------------
export function parseInfo(info) {
  const [lang = ''] = info.trim().split(/\s+/);
  const title = info.match(/title="([^"]+)"/)?.[1] ?? '';
  return { lang: lang.replace(/\{.*$/, ''), title };
}

// GA4 skills_command_copy (C4) needs the assistant: `-a <agent>` names it; `kei skills add`
// detects the agents on the machine, so it is "auto".
export function copyAssistant(code) {
  if (!/\bskills add\b/.test(code)) return '';
  return code.match(/\s-a\s+([\w-]+)/)?.[1] ?? 'auto';
}

export function codeBlock(code, { lang = '', title = '' } = {}) {
  const label = title || lang || 'text';
  const assistant = copyAssistant(code);
  return `<div class="code-block"${assistant ? ` data-assistant="${escapeHtml(assistant)}"` : ''}><div class="code-head"><span class="code-label${title ? ' is-file' : ''}">${escapeHtml(label)}</span><button class="copy" type="button" aria-label="Copy ${escapeHtml(label)} code">Copy</button></div><pre tabindex="0"><code${lang ? ` class="language-${escapeHtml(lang)}"` : ''}>${highlight(code, lang)}</code></pre></div>\n`;
}

function fencePlugin(md) {
  md.renderer.rules.fence = (tokens, i) => {
    const token = tokens[i];
    const { lang, title } = parseInfo(token.info);
    if (lang.toLowerCase() === 'mermaid') {
      const source = token.content.trim();
      return `<div class="mermaid-wrap" data-source="${escapeHtml(source)}"><pre class="mermaid">${escapeHtml(source)}</pre></div>\n`;
    }
    return codeBlock(token.content.replace(/\n$/, ''), { lang, title });
  };
}

// The page title is rendered in the header row, so a leading `# Title` would repeat it.
export function stripLeadingTitle(body) {
  return body.replace(/^\s*# [^\n]*\n+/, '');
}

// Remove author comments while preserving examples in Markdown code spans and blocks.
// Markdown-it supplies source line ranges for fenced and indented blocks, including
// fences nested inside lists or blockquotes. Inline code can use any number of ticks.
const commentParser = new MarkdownIt({ html: true });
const inlineCodeParser = new MarkdownIt({ html: false });
export function stripHtmlComments(body) {
  if (!body.includes('<!--')) return body;
  const lineStarts = [0];
  for (let i = 0; i < body.length; i++) if (body[i] === '\n') lineStarts.push(i + 1);
  const tokens = commentParser.parse(body, {});
  const blocks = tokens.filter(token => ['fence', 'code_block'].includes(token.type) && token.map)
    .map(token => [lineStarts[token.map[0]], lineStarts[token.map[1]] ?? body.length]);
  const inlineRanges = inlineCodeParser.parse(body, {}).filter(token => token.type === 'inline' && token.map)
    .map(token => [lineStarts[token.map[0]], lineStarts[token.map[1]] ?? body.length]);
  let output = '', i = 0, block = 0, inline = 0;
  while (i < body.length) {
    while (blocks[block] && i >= blocks[block][1]) block++;
    while (inlineRanges[inline] && i >= inlineRanges[inline][1]) inline++;
    if (blocks[block] && i >= blocks[block][0]) {
      output += body.slice(i, blocks[block][1]);
      i = blocks[block][1];
      continue;
    }
    if (body[i] === '`') {
      let slashes = 0;
      for (let n = i - 1; n >= 0 && body[n] === '\\'; n--) slashes++;
      let end = i;
      while (body[end] === '`') end++;
      const inlineEnd = inlineRanges[inline] && i >= inlineRanges[inline][0] ? inlineRanges[inline][1] : i;
      if (slashes % 2 === 0 && inlineEnd > i) {
        const ticks = end - i;
        let candidate = end;
        while ((candidate = body.indexOf('`', candidate)) !== -1 && candidate < inlineEnd) {
          let close = candidate;
          while (body[close] === '`') close++;
          if (close - candidate === ticks) { output += body.slice(i, close); i = close; break; }
          candidate = close;
        }
        if (candidate !== -1 && candidate < inlineEnd) continue;
      }
      output += body.slice(i, end);
      i = end;
      continue;
    }
    if (body.startsWith('<!--', i)) {
      const closing = body.indexOf('-->', i + 4);
      const end = closing < 0 ? body.length : closing + 3;
      const startOfLine = body.lastIndexOf('\n', i - 1) + 1;
      const nextNewline = body.indexOf('\n', end);
      const endOfLine = nextNewline < 0 ? body.length : nextNewline;
      const prefix = body.slice(startOfLine, i);
      if (/^[\t ]*$/.test(prefix) && /^[\t \r]*$/.test(body.slice(end, endOfLine))) {
        output = output.slice(0, output.length - prefix.length);
        i = nextNewline < 0 ? body.length : nextNewline + 1;
      } else i = end;
      continue;
    }
    output += body[i++];
  }
  return output;
}

export function createMarkdown() {
  const md = new MarkdownIt({ html: false, linkify: true, typographer: true });
  md.use(headingsPlugin).use(movedSectionsPlugin).use(calloutsPlugin).use(disclosuresPlugin).use(fencePlugin);
  return md;
}

export function renderToc(toc) {
  if (toc.length < 3) return '';
  const items = toc.map((entry) => `<li class="toc-l${entry.level}"><a href="#${entry.id}">${escapeHtml(entry.text)}</a></li>`).join('');
  return `<aside class="toc" aria-label="On this page"><h2>On this page</h2><ul>${items}</ul></aside>`;
}

// Flat reading order for prev/next; returns neighbours of `current`.
export function neighbours(ordered, current) {
  const index = ordered.indexOf(current);
  if (index < 0) return { prev: null, next: null };
  return { prev: ordered[index - 1] ?? null, next: ordered[index + 1] ?? null };
}
