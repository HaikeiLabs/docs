// Pages that merged into another page (R20): old address -> new home. Each one redirects
// with and without a trailing slash, and so does its Markdown copy, which agents fetch.
// A browser keeps the #fragment, so a merged section that keeps its id still opens in place.
export const mergedPages = {
  '/quickstart/pi': '/quickstart/pi-in-sandbox',
  '/kei/get-started/install-skills': '/skills/',
  '/agentware/getting-started/overview': '/agentware/build/overview',
  '/agentware/make-and-maintain/intro': '/agentware/build/overview',
  '/kei/reference/agentware-sdk': '/agentware/build/overview',
  '/kei/get-started/connect-your-agent': '/kei/get-started/bring-your-agent',
  '/kei/get-started/connect-this-machine': '/kei/get-started/bring-your-agent',
  '/kei/get-started/prove-it': '/kei/get-started/bring-your-agent',
  '/kei/policies/your-first-policy': '/kei/policies/create-policies',
  '/kei/policies/policies-and-approvals': '/kei/policies/policies-explained',
  '/kei/policies/what-can-i-do-here': '/kei/policies/policies-explained',
  '/kei/policies/policy-precedence': '/kei/reference/how-kei-decides',
  '/kei/reference/autogroups': '/kei/policies/groups-and-autogroups',
  '/kei/runtime/troubleshooting': '/kei/get-started/troubleshooting',
  // Kei does not support Cursor yet: its pages were removed, so their addresses open the chooser.
  '/quickstart/cursor': '/kei/get-started/bring-your-agent',
  '/quickstart/cursor-first-policies': '/kei/get-started/bring-your-agent',
  '/kei/connect-your-harness/connect-cursor-cli': '/kei/get-started/bring-your-agent',
};

// The how-tos that moved out of Learn (D1, PR 1): /guides/<slug> went to the product
// guides folders, with the same slug. Each one redirects bare, with a trailing slash, and
// as its Markdown copy. One rule per slug, never a broad /guides/* rule, so nothing that
// later takes one of these addresses is caught by an old how-to's redirect.
export const movedGuides = {
  '/guides/how-coding-agents-connect': '/kei/guides/how-coding-agents-connect',
  '/guides/how-kei-fits-your-harness': '/kei/guides/how-kei-fits-your-harness',
  '/guides/parse-tool-calls-from-two-models': '/agentware/guides/parse-tool-calls-from-two-models',
  '/guides/pi-or-a-blank-file': '/agentware/guides/pi-or-a-blank-file',
  '/guides/read-tool-calls-in-one-shape': '/agentware/guides/read-tool-calls-in-one-shape',
  '/guides/roll-out-kei': '/kei/guides/roll-out-kei',
  '/guides/saved-tools-vs-scripts': '/agentware/guides/saved-tools-vs-scripts',
  '/guides/separate-reasoning-from-answers': '/agentware/guides/separate-reasoning-from-answers',
  '/guides/tool-call-formats-by-model': '/agentware/guides/tool-call-formats-by-model',
  '/guides/tool-call-middleware': '/agentware/guides/tool-call-middleware',
  '/guides/what-kei-adds': '/kei/guides/what-kei-adds',
  '/guides/where-kei-sits-in-the-loop': '/kei/guides/where-kei-sits-in-the-loop',
  '/guides/why-build-your-own-harness': '/agentware/guides/why-build-your-own-harness',
  '/guides/why-mcp-and-a-shell-are-hard-to-limit': '/agentware/guides/why-mcp-and-a-shell-are-hard-to-limit',
  '/guides/write-tools-once': '/agentware/guides/write-tools-once',
};

export function movedGuideRedirects() {
  return Object.entries(movedGuides).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`, `${from}.md ${to}.md 301`]);
}

// The eval how-tos that merged into the four product guides (D2). The old addresses under
// /guides/ and, since PR 212, under /agentware/guides/ all redirect once, to the final page
// and the heading that now holds the content. The Markdown copies redirect to the final
// page's Markdown copy, where a #fragment has nothing to land on.
export const mergedGuides = {
  'run-exported-evals': '/agentware/guides/run-evals-on-your-model#run-the-suite',
  'eval-export-files': '/agentware/guides/run-evals-on-your-model#get-the-suite-files',
  'run-an-eval-suite-locally': '/agentware/guides/run-evals-on-your-model#point-the-profile-at-your-model',
  'read-eval-results': '/agentware/guides/run-evals-on-your-model#read-the-results',
  'evals-with-a-kei-model-profile': '/agentware/guides/run-evals-on-your-model#run-it-with-a-kei-model-profile',
  'run-evals-from-pi': '/agentware/guides/run-evals-on-your-model#run-it-from-pi',
  'run-your-first-eval': '/agentware/guides/run-evals-on-your-model#write-your-own-suite',
  'run-an-eval-suite-in-ci': '/agentware/guides/run-evals-in-ci#the-workflow',
  'eval-workflow-model-matrix': '/agentware/guides/run-evals-in-ci#the-workflow',
  'eval-workflow-choices': '/agentware/guides/run-evals-in-ci#what-each-choice-does',
  'where-to-run-evals': '/agentware/guides/run-evals-in-ci#choose-where-it-runs',
  'self-hosted-eval-runners': '/agentware/guides/run-evals-in-ci#self-hosted-runners-on-aws',
  'eval-model-profiles': '/agentware/guides/run-evals-in-ci#a-profile-for-each-model',
  'catch-skill-regressions': '/agentware/guides/catch-regressions',
  'rerun-evals-on-every-model': '/agentware/guides/catch-regressions#compare-your-models-by-hand',
  'when-to-rerun-evals': '/agentware/guides/catch-regressions#when-to-rerun-your-evals',
  'read-an-eval-drop': '/agentware/guides/catch-regressions#read-a-drop',
  'what-an-eval-case-can-check': '/agentware/guides/eval-suite-reference#what-a-case-can-check',
  'code-review-eval-suite': '/agentware/guides/eval-suite-reference#a-complete-example-a-code-review-agent',
  // The three eval concept guides folded into the evals course. Course pages answer 308
  // on the bare address, so the targets carry the trailing slash, and a target without a
  // #fragment lets the browser keep the old one, which movedScript follows.
  'why-deterministic-evals': '/evals/course/what-to-evaluate/',
  'how-an-eval-is-scored': '/evals/course/graders/',
  'why-not-ask-a-model-to-grade': '/evals/course/what-to-evaluate/',
};

// The Markdown copy of a merged-guide target. Course lessons serve theirs under
// /evals/course/lessons/, the other pages beside their HTML.
export function mergedGuideMdTarget(bare) {
  if (bare.startsWith('/evals/course/')) {
    const id = bare.replace(/\/$/, '').split('/').pop();
    return `/evals/course/lessons/${id}.md`;
  }
  return `${bare}.md`;
}

export function mergedGuideRedirects() {
  return Object.entries(mergedGuides).flatMap(([slug, to]) => {
    const md = mergedGuideMdTarget(to.replace(/#.*$/, ''));
    return [
      `/guides/${slug} ${to} 301`, `/guides/${slug}/ ${to} 301`, `/guides/${slug}.md ${md} 301`,
      `/agentware/guides/${slug} ${to} 301`, `/agentware/guides/${slug}/ ${to} 301`, `/agentware/guides/${slug}.md ${md} 301`,
    ];
  });
}

export function mergedRedirects() {
  return Object.entries(mergedPages).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`, `${from}.md ${to.replace(/\/$/, '')}.md 301`]);
}

// Build routes and Markdown copies come from the generated site, not the test snapshot.
// The retired Hacker News HTML page keeps redirecting; its Markdown remains available.
export function movedBuildRedirects(routes, markdownCopies) {
  const rules = new Map();
  const add = (from, to) => {
    if (rules.has(from) && rules.get(from) !== to) throw new Error(`Conflicting redirect: ${from}`);
    rules.set(from, to);
  };
  add('/tutorials/hacker-news-research-agent', '/builds/build-an-agent-you-can-trust/');
  add('/tutorials/hacker-news-research-agent/', '/builds/build-an-agent-you-can-trust/');
  for (const route of routes.filter(route => route.startsWith('/builds/'))) {
    const old = route.replace(/^\/builds/, '/tutorials');
    const bare = old.replace(/\/$/, '');
    const target = route === '/builds/hacker-news-research-agent' ? '/builds/build-an-agent-you-can-trust/' : route;
    add(bare, target);
    add(`${bare}/`, target);
  }
  for (const copy of markdownCopies.values()) {
    if (copy.startsWith('builds/')) add(`/${copy.replace(/^builds\//, 'tutorials/')}`, `/${copy}`);
  }
  return [...rules].map(([from, to]) => `${from} ${to} 301`);
}
