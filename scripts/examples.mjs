// The runnable examples: one list for the docs home (R5), the Examples page (R17) and its
// Markdown copy. Every entry is public; `path` is the folder in the repository.
// TODO(confirm): research-scout and agent-evals are in a private repository. Add them here
// when they are public.
import { externalArrow, newTab } from './chrome.mjs';
import { githubUrl } from './links.mjs';
import { escapeHtml } from './render.mjs';

const agentware = `${githubUrl}/agentware`;
const inAgentware = (path) => ({ path, href: `${agentware}/tree/main/${path}` });

export const examples = [
  {
    language: 'Python', kind: 'Agentware and Kei', title: 'Minimal agent in Python', home: true,
    text: 'One echo tool: one allow, and one deny with its reason code and hint. Runs offline.',
    ...inAgentware('examples/python/minimal-harness'),
    prompt: `Clone ${agentware}, run examples/python/minimal-harness with --fake as its README describes, and explain the ALLOW and DENY lines it prints.`,
  },
  {
    language: 'TypeScript', kind: 'Agentware', title: 'Hacker News agent', home: true,
    text: 'Summarizes the top five stories, with a local policy and an audit line for each call. Needs a model API key.',
    ...inAgentware('examples/typescript/first-agent'),
    prompt: `Clone ${agentware}, follow the README in examples/typescript/first-agent to run the Hacker News agent, and explain each AUDIT line it prints. Ask me to set OPENAI_API_KEY myself; don't ask me to paste it.`,
  },
  {
    language: 'Go', kind: 'Agentware and Kei', title: 'Minimal agent in Go', home: true,
    text: 'The same allow and deny through the kei-proxy socket. The README has an offline run.',
    ...inAgentware('examples/go/minimal-harness'),
    prompt: `Clone ${agentware}, do the offline run in the README of examples/go/minimal-harness, and explain the ALLOW and DENY lines it prints.`,
  },
  {
    language: 'Pi and OpenShell', kind: 'Deploy', title: 'Pi in a sandbox', home: true,
    text: 'Pi in an OpenShell sandbox, with its tool calls checked by Kei. One setup script.',
    path: 'pi-agent-template', href: `${githubUrl}/pi-agent-template`,
    prompt: `Clone ${githubUrl}/pi-agent-template and read its README. Check that I have everything its Start section needs, then run setup.sh with me and show me the request it blocks.`,
  },
  {
    language: 'TypeScript', kind: 'Agentware and Kei', title: 'Minimal agent in TypeScript',
    text: 'One echo tool and a fake proxy: one allow, one deny and an audit line for each. Runs offline.',
    ...inAgentware('examples/typescript/minimal-harness'),
    prompt: `Clone ${agentware}, run examples/typescript/minimal-harness with --fake as its README describes, and explain the allow and the deny it prints.`,
  },
  {
    language: 'Go', kind: 'Agentware', title: 'Hacker News agent in Go',
    text: 'The Hacker News agent in Go: it runs one tool, denies another and audits both. Needs a model API key.',
    ...inAgentware('examples/go/first-agent'),
    prompt: `Clone ${agentware}, follow the README in examples/go/first-agent to run the Hacker News agent, and explain each audit line it prints. Ask me to set OPENAI_API_KEY myself; don't ask me to paste it.`,
  },
];

export function exampleCards(list, { heading = 'h3' } = {}) {
  return `<ul class="example-grid">${list.map(({ language, kind, title, text, path, href, prompt }) => `<li class="example-card"><p class="example-meta"><span class="eyebrow">${escapeHtml(language)}</span><span>${escapeHtml(kind)}</span></p><${heading}>${escapeHtml(title)}</${heading}><p>${escapeHtml(text)}</p><code>${escapeHtml(path)}</code><div class="example-actions"><button class="copy" type="button" data-prompt="${escapeHtml(prompt)}" aria-label="Copy prompt: ${escapeHtml(title)}">Copy prompt</button><a href="${escapeHtml(href)}" ${newTab} aria-label="View on GitHub: ${escapeHtml(title)}">View on GitHub${externalArrow}</a></div></li>`).join('')}</ul>`;
}

// The same list for the Markdown copy of the Examples page.
export function examplesMarkdown(list = examples) {
  return list.map(({ language, kind, title, text, path, href, prompt }) => `## ${title}\n\n${language} · ${kind}. ${text}\n\nCode: [${path}](${href})\n\nPrompt for your coding agent:\n\n\`\`\`text\n${prompt}\n\`\`\``).join('\n\n');
}
