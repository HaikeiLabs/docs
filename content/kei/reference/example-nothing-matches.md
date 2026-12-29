---
title: "Example: nothing matches"
description: "No policy names the request. See when Kei denies it and when the coding agent asks instead."
type: reference
product: kei
nav_group: Write policies
nav_order: 107
nav_parent: kei/reference/how-kei-decides
---

# Example: nothing matches

One of the [worked examples](/kei/reference/policy-decision-examples).

An agent calls the connector operation `connector:billing.charge`, and no policy names it. Nothing matches, so there is no allow to find. A connector or SDK (Agentware) call is **denied** (fail closed). A desktop coding agent command that matches nothing uses the coding agent's own mode instead, usually ask.

| Request | Matching policy | Result |
| ------- | --------------- | ------ |
| `shell:deploy-prod` on Claude Code | None | Native decision from Claude Code's configured mode, usually ask |
| `connector:billing.charge` through a connector | None | `deny` decision (fail closed) |

```mermaid
flowchart TD
  A["Request"] --> B{"Any enabled source<br/>and destination match?"}
  B -->|"yes"| C["Deny if any deny matches,<br/>otherwise allow"]
  B -->|"no · desktop"| D["Native decision:<br/>the coding agent asks"]
  B -->|"no · SDK (Agentware) or connector"| E["⊘ Deny · fail closed"]
  class D warn
  class E deny
```

Next: [a deny for one group](/kei/reference/example-deny-for-one-group).
