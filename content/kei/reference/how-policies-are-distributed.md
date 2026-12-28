---
title: How policies are distributed
description: "Follow a Kei policy from the console or CLI, through a policy bundle, to the settings of each coding agent."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 21
nav_parent: kei/reference/how-it-works
---

# How policies are distributed

Part of [How Kei applies policies to coding agents](/kei/reference/how-it-works).

```mermaid
flowchart TD
  subgraph Admin["Org admin / owner"]
    A1["Console → Policies<br/>(Create agent command policy)"]
    A2["kei policy create<br/>(kei login)"]
  end
  subgraph CP["Kei control plane"]
    G["Groups & Roles<br/>admins ⊃ developer …"]
    P["Policy<br/>src: group:developer · user:x · harness:claude_code · *<br/>dst: shell:git · skill:wiki · path:/repo<br/>effect: allow|deny"]
    B["Policy bundle per installation<br/>version · digest · expiry"]
  end
  A1 --> P
  A2 --> P
  G -->|"effective group and user grants"| B
  P -->|"policy revision"| B
  subgraph Mac["Developer machine: one runtime installation"]
    S["kei runtime service<br/>(heartbeat, policy refresh, audit upload)<br/>keeps a cached policy bundle"]
    SYNC["kei harness sync"]
  end
  B -- "fetch with the runtime credential" --> S --> SYNC
  SYNC -- "allows / denies / Skill()" --> N1["Claude Code settings.json"]
  SYNC --> N2["Codex rules (allow / forbidden)"]
  SYNC --> N3["OpenCode permission block"]
```

- Admins create policy in the console or with the kei CLI, and Kei records each change as a policy revision.
- Kei distributes a versioned, expiring policy bundle to the machine's runtime.
- `kei harness sync` translates the bundle into native coding agent permissions.
