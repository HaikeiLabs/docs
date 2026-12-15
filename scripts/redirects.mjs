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

export function mergedRedirects() {
  return Object.entries(mergedPages).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`, `${from}.md ${to.replace(/\/$/, '')}.md 301`]);
}
