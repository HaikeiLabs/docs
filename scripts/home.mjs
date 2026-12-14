// The developer home: hero (R1), agent tabs (R3), set up with your agent (R4), two ways to
// build, examples (R5), rollout (R6) and roadmap (R7). Commands come from the docs pages they
// link to; test/developer-home.test.mjs checks that they still match.
import { readFileSync } from 'node:fs';
import { externalArrow, newTab } from './chrome.mjs';
import { exampleCards, examples } from './examples.mjs';
import { docsUrl, githubUrl, installLine } from './links.mjs';
import { codeBlock, escapeHtml } from './render.mjs';

const guideUrl = `${docsUrl}/get-started.md`;
const setupPrompt = `Read ${guideUrl} and follow it to install the kei CLI, connect this agent to my Kei workspace, and show me one allowed and one denied tool call. Ask me before you install anything or add a policy.`;

// The brand package's EffectPill, as static markup. Its deny glyph (U+2298) is not in the docs'
// font subset, so the same circled slash is drawn as an icon.
const pill = (effect) => effect === 'permit'
  ? '<span class="effect-pill effect-pill-permit"><span class="effect-pill-check" aria-hidden="true">✓</span>Allowed</span>'
  : '<span class="effect-pill effect-pill-deny"><svg class="deny-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m6 18 12-12"/></svg>Denied</span>';
const code = (text) => `<code>${escapeHtml(text)}</code>`;

// Monochrome marks from the brand package; Open WebUI and your own agent have none.
const mark = (name) => readFileSync(new URL(`../node_modules/@haikeilabs/brand/assets/harnesses/${name}.svg`, import.meta.url), 'utf8')
  .trim().replace(/<title>[\s\S]*?<\/title>/, '').replace('role="img"', 'aria-hidden="true"');

function promptBlock(label, prompt) {
  return `<div class="code-block prompt-block"><div class="code-head"><span class="code-label">${escapeHtml(label)}</span><button class="copy" type="button" data-prompt="${escapeHtml(prompt)}" aria-label="Copy prompt: ${escapeHtml(label)}">Copy prompt</button></div><p>${escapeHtml(prompt)}</p></div>`;
}

const connectPrompt = (name) => `Read ${guideUrl} and follow it to connect ${name} to my Kei workspace. Ask me before you install anything or add a policy. Then show me how to see one allowed and one denied call.`;
const policies = [
  'kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"',
  'kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"',
];
const shellResults = [
  ['permit', `Ask it to run ${code('kubectl get pods')}. It runs.`],
  ['deny', `In a scratch repository with no remote, ask it to run ${code('git push --force')}. It never runs.`],
];
const everyone = `These policies apply to every member of your organization. An owner or admin approves ${code('kei login')}.`;

// `link(page, href, label)` renders nothing when the page does not exist.
function agents(link) {
  const coding = (id, name, icon, { more }) => ({
    id, name, icon, ask: `Ask ${name}`, prompt: connectPrompt(name),
    steps: [
      ['Install, sign in and connect', `${installLine}\nkei login\nkei connect ${id} --workspace Default`],
      ['Add two policies and sync them', [...policies, 'kei harness sync'].join('\n')],
    ],
    note: everyone, results: shellResults, more,
  });
  const quickstart = (id) => link(`quickstart/${id}.md`, `/quickstart/${id}`, 'Open the quickstart');
  const setup = (page, label) => link(`kei/connect-your-harness/${page}.md`, `/kei/connect-your-harness/${page}`, label);
  return [
    coding('claude-code', 'Claude Code', 'anthropic', { more: [quickstart('claude-code')] }),
    coding('codex', 'Codex', 'openai', { more: [quickstart('codex')] }),
    coding('opencode', 'OpenCode', 'opencode', {
      more: [quickstart('opencode'), setup('where-policies-are-written', 'OpenCode setup details')],
    }),
    {
      id: 'cursor', name: 'Cursor CLI', icon: 'cursor', ask: 'Ask the Cursor CLI',
      prompt: `Read ${docsUrl}/quickstart/cursor.md and follow it to connect the Cursor CLI to my Kei workspace. Then follow ${docsUrl}/quickstart/cursor-first-policies.md. Ask me before you install anything or add a policy.`,
      steps: [
        ['Install, sign in and connect', `${installLine}\nkei login\nkei connect cursor --workspace Default`],
        ['Add two policies and sync them', [
          'kei policy create --workspace Default --group autogroup:member --allow "shell:ls"',
          'kei policy create --workspace Default --group autogroup:member --deny "shell:sudo"',
          'kei harness sync',
        ].join('\n')],
      ],
      note: `${everyone} This covers the Cursor CLI, not the Cursor desktop app. Cursor can only enforce one-word commands.`,
      results: [['permit', `Ask it to run ${code('ls')}. It runs.`], ['deny', `Ask it to run ${code('sudo ls')}. It never runs.`]],
      more: [quickstart('cursor'), setup('connect-cursor-cli', 'Cursor CLI setup details')],
    },
    {
      id: 'pi', name: 'Pi', icon: 'pi', ask: 'Ask Pi', prompt: connectPrompt('Pi'),
      steps: [
        ['Install, sign in and connect', `${installLine}\nkei login\nkei connect pi --workspace Default`],
        ['Add two policies', policies.join('\n')],
      ],
      warning: `Pi needs ${code('kei-proxy serve')} running on this machine, and ${code('kei connect')} does not start it. Do these two steps by hand: ${[
        setup('connect-pi', 'install the Pi adapter'),
        link('agentware/build/runtime-setup.md', '/agentware/build/runtime-setup#start-the-daemon-and-check-readiness', 'start the daemon'),
      ].filter(Boolean).join(', then ')}.`,
      note: everyone, results: shellResults, more: [quickstart('pi')],
    },
    {
      id: 'open-webui', name: 'Open WebUI', ask: 'Ask your coding agent',
      prompt: `Read ${docsUrl}/kei/connect-your-harness/openwebui.md and help me deploy Open WebUI with Kei for my team. Ask me where it should run before you start.`,
      steps: [
        ['Create the installation', 'kei login\nkei bot init --platform openwebui --name <name> --agent <agent-id> --workspace <workspace>'],
        ['Allow the model and one tool', 'kei policy create --workspace <workspace> --group <group> --allow model:invoke\nkei policy create --workspace <workspace> --group <group> --allow tool:<name>'],
      ],
      note: 'Open WebUI runs on a server, not a laptop. The guide covers the credential, the model profile and the image to deploy.',
      results: [['permit', 'Ask for something that uses the allowed tool. The answer has data.'], ['deny', `Ask for a tool with no policy. The model answers ${code('Refused (kei.denied)')}.`]],
      more: [quickstart('open-webui'), link('kei/connect-your-harness/openwebui.md', '/kei/connect-your-harness/openwebui', 'Full setup guide')],
    },
    {
      id: 'your-own-agent', name: 'Your own agent', ask: 'Ask your coding agent',
      prompt: examples[0].prompt,
      steps: [['Run the Python example offline', `git clone ${githubUrl}/agentware\ncd agentware/python\nuv run python ../examples/python/minimal-harness/main.py --fake`]],
      note: `The example runs against a fake runtime on your machine: no Kei account and no model key. It needs ${code('uv')} and Python 3.10 or later.`,
      results: [['permit', code('ALLOW tool=echo policy_id=fake-allow-echo')], ['deny', code('DENY tool=delete_everything reason_code=no_matching_policy')]],
      more: [link('agentware/build/overview.md', '/agentware/build/overview', 'Build your first agent')],
    },
  ];
}

function agentPanel({ id, name, meta, ask, prompt, steps, warning, note, results, more }, index) {
  const links = more.filter(Boolean);
  return `<article class="agent-panel${index === 0 ? ' is-active' : ''}" id="agent-${id}" aria-labelledby="agent-${id}-name"><h3 id="agent-${id}-name">${name}${meta ? ` <span>${meta}</span>` : ''}</h3><div class="agent-ask">${promptBlock(ask, prompt)}</div><div class="agent-run"><p class="agent-label">Run it yourself</p>${steps.map(([title, commands]) => codeBlock(commands, { lang: 'sh', title })).join('')}</div><div class="agent-end">${warning ? `<p class="agent-warning">${warning}</p>` : ''}${results ? `<ul class="agent-results">${results.map(([effect, text]) => `<li>${pill(effect)}<span>${text}</span></li>`).join('')}</ul>` : ''}<p class="agent-note">${note}</p>${links.length ? `<p class="home-links">${links.join('')}</p>` : ''}</div></article>`;
}

// Where the agent and kei-proxy run. Facts from content/kei/overview.md ("The main pieces"),
// content/agentware/build/runtime-setup.md (Prerequisites) and content/kei/runtime/tenant-runtime.md.
function whereItRuns(link) {
  const rows = [
    ['Your laptop', `Your coding agent, with ${code('kei-proxy')} beside it. ${code('kei connect')} sets it up.`],
    ['Your hardware', `An agent you build and ${code('kei-proxy')}, on one macOS or Linux host.`],
    ['Your cloud', `A service or bot agent, with ${code('kei-proxy')} in the same container.`],
  ];
  return `<div class="where-it-runs"><p class="eyebrow">Where it runs</p><dl>${rows.map(([place, text]) => `<div><dt>${place}</dt><dd>${text}</dd></div>`).join('')}</dl><p class="home-fine">Kei holds identity, policy and the audit record. ${link('agentware/build/runtime-setup.md', '/agentware/build/runtime-setup', 'Set up the runtime')}</p></div>`;
}

const section = (id, eyebrow, heading, body) => `<section class="home-section" id="${id}" aria-labelledby="${id}-title"><p class="eyebrow">${eyebrow}</p><h2 id="${id}-title">${heading}</h2>${body}</section>`;

function buildCard({ eyebrow, heading, id, path, text, actions }) {
  return `<div class="path-card" data-path="${path}" role="group" aria-labelledby="${id}"><p class="path-eyebrow eyebrow">${eyebrow}</p><h3 id="${id}">${heading}</h3><p>${text}</p><ul class="path-actions">${actions.filter(Boolean).map(([href, label, placement], index) => `<li><a${index === 0 ? ' class="path-primary button-primary"' : ''} href="${href}" data-placement="${placement}">${escapeHtml(label)}</a></li>`).join('')}</ul></div>`;
}

export function homeBody(links, exists) {
  const link = (page, href, label) => exists(page) ? `<a href="${href}">${escapeHtml(label)}</a>` : '';
  const list = agents(link);

  const hero = `<section class="home-hero" id="start" aria-labelledby="start-title"><div><p class="eyebrow">Developer home</p><h1 id="start-title">Deploy trusted agents where you run them</h1><p class="home-intro">Kei is the framework engineers use to run trusted agents on their own laptops, hardware and cloud. Bring the coding agent you already use, or build your own with Agentware.</p>${codeBlock(installLine, { lang: 'sh', title: 'Install the kei CLI' })}<p class="home-buttons"><a class="button-primary" href="#pick-your-agent" data-placement="docs-home-hero-deploy">Deploy your first agent</a><a class="button-secondary" href="${exists('guides/roll-out-kei.md') ? '/guides/roll-out-kei/' : '#rollout'}" data-placement="docs-home-hero-rollout">Roll out to your company</a></p>${exists('kei/policies/policies-explained.md') ? '<p class="home-links"><a href="/kei/policies/policies-explained" data-placement="docs-home-hero-policies">Set what your agents may run: Policies</a></p>' : ''}</div>${whereItRuns(link)}</section>`;

  const tabs = `<div class="agent-tabs" data-tabs aria-label="Agents">${list.map(({ id, name, meta, icon }) => `<a class="agent-tab" href="#agent-${id}">${icon ? mark(icon) : ''}${name}${meta ? ` <span>${meta}</span>` : ''}</a>`).join('')}</div>`;
  const pick = section('pick-your-agent', 'Quickstarts', 'Pick your agent', `${tabs}${list.map(agentPanel).join('')}`);

  const agentSetup = section('set-up-with-your-agent', 'Let your agent do it', 'Set up with your agent', `<div class="home-split"><div><p>Paste this into your coding agent. It reads a short setup guide and asks before it changes anything.</p><p class="home-links"><a href="/get-started.md">Read the guide</a><a href="/llms.txt">llms.txt</a></p><p class="home-fine">Every docs page has a Markdown copy: use View as Markdown at the top of the page.</p></div>${promptBlock('Ask your coding agent', setupPrompt)}</div>`);

  const cards = [
    buildCard({
      eyebrow: 'Agentware', heading: 'Build your own agent', id: 'build-your-own-agent', path: 'build',
      text: 'Write tools and run the agent loop on any OpenAI-compatible model. You need a model key, not a Kei account.',
      actions: [[(links.trustCourse ?? links.course)?.href ?? links.agentware, 'Start the course →', 'docs-home-agentware']],
    }),
    buildCard({
      eyebrow: 'Kei', heading: 'Bring the agent you use', id: 'bring-the-agent-you-use', path: 'bring',
      text: 'Claude Code, Codex, OpenCode, Cursor CLI, Pi or Open WebUI. Connect it, add a policy, and see one allow and one deny.',
      actions: [
        links.bring && [links.bring.href, 'Connect your agent →', 'docs-home-connect-agent'],
        links.harnessCommands && [links.harnessCommands, 'Limit what your agent can run', 'docs-home-limit-agent'],
      ],
    }),
  ].join('');
  const ways = section('two-ways-to-build', 'Choose a path', 'Two ways to build', `<div class="path-grid">${cards}</div><p class="home-links">${links.course ? `<a href="${links.course.href}" data-placement="docs-home-learn-tool-calling">New to agents? Intro to tool calls, 50 min</a>` : ''}<a href="${links.tutorials}" data-placement="docs-home-all-tutorials">All tutorials and courses</a></p>`);

  const exampleSection = section('examples', 'Examples', 'Clone one and run it', `${exampleCards(examples.filter(({ home }) => home))}${exists('examples/index.md') ? '<p class="home-links"><a href="/examples/" data-placement="docs-home-examples">All examples</a></p>' : ''}`);

  // TODO(confirm): the console shows the Google Groups import only when it is turned on for the
  // organization. Confirm that it is on for every customer.
  const steps = [
    ['Sync Google Groups', 'In the console, open Settings, then Google Groups. Pick the groups and review the members before you apply. Each import runs once, so repeat it when your groups change.', [link('kei/connect-your-harness/sync-google-groups.md', '/kei/connect-your-harness/sync-google-groups', 'Sync Google Groups'), link('kei/connect-your-harness/directory-sync.md', '/kei/connect-your-harness/directory-sync', 'Using Entra?')]],
    ['Set policies by group', 'Give each group only the tools and connectors it needs. Test an allow and a deny first.', [link('kei/policies/create-policies.md', '/kei/policies/create-policies', 'Write a policy'), link('kei/policies/test-before-you-sync.md', '/kei/policies/test-before-you-sync', 'Test before you sync')]],
    ['Have users install', `Invite people and send them one prompt. An owner or admin approves each ${code('kei login')}.`, [link('kei/get-started/have-users-install.md', '/kei/get-started/have-users-install', 'Have users install')]],
    ['Watch the audit log', 'See each tool call with its user, agent and decision.', [link('kei/audit/logs.md', '/kei/audit/logs', 'Read the audit log')]],
  ];
  const rollout = section('rollout', 'For admins', 'Roll out to your organization', `<ol class="home-tiles">${steps.map(([title, text, actions]) => `<li><h3>${title}</h3><p>${text}</p><p class="home-links">${actions.filter(Boolean).join('')}</p></li>`).join('')}</ol>${exists('guides/roll-out-kei.md') ? '<p class="home-links"><a href="/guides/roll-out-kei/" data-placement="docs-home-rollout-guide">Open the rollout guide</a></p>' : ''}`);

  const capabilities = [
    ['Tool-call tracing', 'Each call and its decision.', true],
    ['Errors and alerts', 'Failed calls you can alert on.'],
    ['Sessions and chat', 'The conversation around each run.'],
    ['Tokens, cost and evals', 'What each agent spends, and how well it works.'],
  ];
  const roadmap = section('roadmap', 'Roadmap', 'What you can see today, and what’s next', `<ul class="home-tiles roadmap">${capabilities.map(([title, text, available]) => `<li${available ? ' class="is-available"' : ''}><p class="roadmap-status">${available ? 'Available' : 'Coming soon'}</p><h3>${title}</h3><p>${text}</p></li>`).join('')}</ul>`);

  return [hero, pick, agentSetup, ways, exampleSection, rollout, roadmap].join('');
}

// The home's Markdown copy.
export const homeMarkdown = `# Haikei documentation

Deploy trusted agents where you run them. Kei is the framework engineers use to run trusted agents on their own laptops, hardware and cloud.

Install the kei CLI:

\`\`\`sh
${installLine}
\`\`\`

- Setting up from a coding agent: read [the setup guide](${guideUrl}) and follow it.
- Bring the coding agent you use: [pick a quickstart](${docsUrl}/kei/get-started/bring-your-agent).
- Build your own agent: [Agentware](${docsUrl}/agentware/build/overview).
- Clone and run one: [Examples](${docsUrl}/examples/).
- Set what your agents may run: [Policies](${docsUrl}/kei/policies/policies-explained).
- Roll out to your organization: [the four steps](${docsUrl}/guides/roll-out-kei/).
- Learn: [all tutorials and courses](${docsUrl}/tutorials/), [Haikei Skills](${docsUrl}/skills/) and [Research](${docsUrl}/research/).
- Every page: [llms.txt](${docsUrl}/llms.txt).
`;
