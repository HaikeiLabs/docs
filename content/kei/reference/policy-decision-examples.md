---
title: "See how Kei decides: worked examples"
description: "Six example requests and the decision Kei makes for each: both match, only the allow matches, nothing matches, and more."
type: reference
product: kei
nav_title: Policy decision examples
nav_group: Write policies
nav_order: 4
---

# See how Kei decides: worked examples

Each example applies the rule from [How Kei decides](/kei/reference/how-kei-decides): any matching deny wins, otherwise a matching allow lets the request run.

The examples use these two policies unless stated otherwise. Both name a group, never a person.

| Policy | Source | Destination | Effect |
| ------ | ------ | ----------- | ------ |
| 1 | `group:engineering` | `shell:git` | allow |
| 2 | `group:engineering` | `shell:git push` | deny |

`shell:git` matches any command that starts with the token `git`, so it covers `git status`, `git log`, and `git push`. `shell:git push` matches only commands that start with `git push`.

## A request that matches both: denied

A member of `group:engineering` runs `git push origin main`. Policy 1 matches, and policy 2 matches. One of the matches is a deny, so the decision is **deny**. It does not matter that an allow also matches.

```mermaid
flowchart TD
  A["git push origin main<br/>caller: group:engineering"] --> B["Policy 1 matches · allow"]
  A --> C["Policy 2 matches · deny"]
  B --> D{"Any deny?"}
  C --> D
  D -->|"yes"| E["Deny"]
  classDef deny stroke-width:3px
  class E deny
```

## A request that matches only the allow: allowed

The same member runs `git status`. Policy 1 matches. Policy 2 does not, because `git status` does not start with `git push`. No matching policy denies, and one allows, so the decision is **allow**.

```mermaid
flowchart TD
  A["git status<br/>caller: group:engineering"] --> B["Policy 1 matches · allow"]
  A -.-> C["Policy 2 does not match"]
  B --> D{"Any deny?"}
  D -->|"no"| E{"Any allow?"}
  E -->|"yes"| F["Allow"]
```

## A request that matches nothing: fails closed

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
  B -->|"no · SDK (Agentware) or connector"| E["Deny · fail closed"]
  classDef warn stroke:#b45309,stroke-width:2px
  class D,E warn
```

## A deny scoped to one group: only that group is affected

Add two policies:

| Policy | Source | Destination | Effect |
| ------ | ------ | ----------- | ------ |
| 3 | `autogroup:member` | `shell:git` | allow |
| 4 | `group:contractors` | `shell:git push` | deny |

Every organization member can run `git` commands. A member who is also in `group:contractors` matches policy 4, so `git push` is denied for them. Other members, who do not match policy 4, can still push.

## Disabled policies are skipped

Disable policy 2. A disabled policy does not participate, so `git push origin main` now matches only policy 1 and is **allowed**. Re-enable the deny and the same request is denied again.

## Order does not matter

Policies 1 and 2 give the same results whether policy 2 was created first, last, or in between. Reordering, duplicating an allow, or adding more allows never changes a denied request into an allowed one.
