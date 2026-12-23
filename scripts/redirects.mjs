// Pages that merged into another page (R20): old address -> new home. Each one redirects
// with and without a trailing slash, and so does its Markdown copy, which agents fetch.
// A browser keeps the #fragment, so a merged section that keeps its id still opens in place.
export const mergedPages = {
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
  '/guides/catch-skill-regressions': '/agentware/guides/catch-skill-regressions',
  '/guides/code-review-eval-suite': '/agentware/guides/code-review-eval-suite',
  '/guides/eval-export-files': '/agentware/guides/eval-export-files',
  '/guides/eval-model-profiles': '/agentware/guides/eval-model-profiles',
  '/guides/eval-workflow-choices': '/agentware/guides/eval-workflow-choices',
  '/guides/eval-workflow-model-matrix': '/agentware/guides/eval-workflow-model-matrix',
  '/guides/evals-with-a-kei-model-profile': '/agentware/guides/evals-with-a-kei-model-profile',
  '/guides/how-an-eval-is-scored': '/agentware/guides/how-an-eval-is-scored',
  '/guides/how-coding-agents-connect': '/kei/guides/how-coding-agents-connect',
  '/guides/how-kei-fits-your-harness': '/kei/guides/how-kei-fits-your-harness',
  '/guides/parse-tool-calls-from-two-models': '/agentware/guides/parse-tool-calls-from-two-models',
  '/guides/pi-or-a-blank-file': '/agentware/guides/pi-or-a-blank-file',
  '/guides/read-an-eval-drop': '/agentware/guides/read-an-eval-drop',
  '/guides/read-eval-results': '/agentware/guides/read-eval-results',
  '/guides/read-tool-calls-in-one-shape': '/agentware/guides/read-tool-calls-in-one-shape',
  '/guides/rerun-evals-on-every-model': '/agentware/guides/rerun-evals-on-every-model',
  '/guides/roll-out-kei': '/kei/guides/roll-out-kei',
  '/guides/run-an-eval-suite-in-ci': '/agentware/guides/run-an-eval-suite-in-ci',
  '/guides/run-an-eval-suite-locally': '/agentware/guides/run-an-eval-suite-locally',
  '/guides/run-evals-from-pi': '/agentware/guides/run-evals-from-pi',
  '/guides/run-exported-evals': '/agentware/guides/run-exported-evals',
  '/guides/run-your-first-eval': '/agentware/guides/run-your-first-eval',
  '/guides/saved-tools-vs-scripts': '/agentware/guides/saved-tools-vs-scripts',
  '/guides/self-hosted-eval-runners': '/agentware/guides/self-hosted-eval-runners',
  '/guides/separate-reasoning-from-answers': '/agentware/guides/separate-reasoning-from-answers',
  '/guides/tool-call-formats-by-model': '/agentware/guides/tool-call-formats-by-model',
  '/guides/tool-call-middleware': '/agentware/guides/tool-call-middleware',
  '/guides/what-an-eval-case-can-check': '/agentware/guides/what-an-eval-case-can-check',
  '/guides/what-kei-adds': '/kei/guides/what-kei-adds',
  '/guides/when-to-rerun-evals': '/agentware/guides/when-to-rerun-evals',
  '/guides/where-kei-sits-in-the-loop': '/kei/guides/where-kei-sits-in-the-loop',
  '/guides/where-to-run-evals': '/agentware/guides/where-to-run-evals',
  '/guides/why-build-your-own-harness': '/agentware/guides/why-build-your-own-harness',
  '/guides/why-deterministic-evals': '/agentware/guides/why-deterministic-evals',
  '/guides/why-mcp-and-a-shell-are-hard-to-limit': '/agentware/guides/why-mcp-and-a-shell-are-hard-to-limit',
  '/guides/why-not-ask-a-model-to-grade': '/agentware/guides/why-not-ask-a-model-to-grade',
  '/guides/write-tools-once': '/agentware/guides/write-tools-once',
};

export function movedGuideRedirects() {
  return Object.entries(movedGuides).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`, `${from}.md ${to}.md 301`]);
}

export function mergedRedirects() {
  return Object.entries(mergedPages).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`, `${from}.md ${to.replace(/\/$/, '')}.md 301`]);
}
