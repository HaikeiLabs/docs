---
title: "Example: only an allow matches"
description: "A git status matches an allow and no deny. See why Kei allows it."
type: reference
product: kei
nav_group: Write policies
nav_order: 106
nav_parent: kei/reference/how-kei-decides
---

# Example: only an allow matches

One of the [worked examples](/kei/reference/policy-decision-examples). Policy 1 allows `shell:git` for `group:engineering`. Policy 2 denies `shell:git push` for the same group.

The same member runs `git status`. Policy 1 matches. Policy 2 does not, because `git status` does not start with `git push`. No matching policy denies, and one allows, so the decision is **allow**.

```mermaid
flowchart TD
  A["git status<br/>caller: group:engineering"] --> B["Policy 1 matches · allow"]
  A -.-> C["Policy 2 does not match"]
  B --> D{"Any deny?"}
  D -->|"no"| E{"Any allow?"}
  E -->|"yes"| F["Allow"]
```

Next: [nothing matches](/kei/reference/example-nothing-matches).
