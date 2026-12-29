---
title: "Example: a deny beats an allow"
description: "A git push matches an allow and a deny. See why Kei denies it."
type: reference
product: kei
nav_group: Write policies
nav_order: 105
nav_parent: kei/reference/how-kei-decides
---

# Example: a deny beats an allow

One of the [worked examples](/kei/reference/policy-decision-examples). Policy 1 allows `shell:git` for `group:engineering`. Policy 2 denies `shell:git push` for the same group.

A member of `group:engineering` runs `git push origin main`. Policy 1 matches, and policy 2 matches. One of the matches is a deny, so the decision is **deny**. It does not matter that an allow also matches.

```mermaid
flowchart TD
  A["git push origin main<br/>caller: group:engineering"] --> B["Policy 1 matches · allow"]
  A --> C["Policy 2 matches · deny"]
  B --> D{"Any deny?"}
  C --> D
  D -->|"yes"| E["⊘ Deny"]
  class E deny
```

Next: [only an allow matches](/kei/reference/example-only-an-allow-matches).
