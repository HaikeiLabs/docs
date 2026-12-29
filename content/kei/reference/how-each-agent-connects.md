---
title: How each agent connects
description: "How Claude Code, Codex, OpenCode, Pi, Open WebUI and Agentware agents connect to one Kei runtime."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 22
nav_parent: kei/reference/how-it-works
---

# How each agent connects

Part of [How Kei applies policies to coding agents](/kei/reference/how-it-works).

```mermaid
flowchart TD
  U["Developer, signed in as themself<br/>member of group:developer"] --> I["One runtime installation per machine<br/>(one Agents card)"]
  subgraph Harnesses["Six agent types"]
    C["Claude Code"]
    X["Codex"]
    O["OpenCode"]
    K["SDK (Agentware)"]
    P["Pi"]
    W["Open WebUI"]
  end
  I --> C & X & O & K & P & W
  C -- "native permissions + report-only Kei hook" --> D1{"Native decision<br/>allow / deny / ask"}
  X --> D1
  O --> D1
  K -- "KeiProxyEvaluator → kei-proxy authorize (fail closed)" --> D2{"kei-proxy decides"}
  P --> P1["Pi-specific local-socket adapter"]
  W --> W1["Open WebUI's own image and tool packs"]
  D1 -- "report-only event: kind + session" --> AU["Audit upload"]
  D2 --> AU
  AU --> UI1["Audit Logs (agent kind, session)"]
  AU --> UI2["Agents card: live sessions"]
  M["Model choice per coding agent"] -. "switching models through Kei (future)" .-> C
```

- One installation supports multiple coding agents and sessions on the same developer machine.
- Supported editors apply eligible Kei-generated native permission settings and make their own native decision (allow, deny, or ask). The audit hook reports activity and does not decide or block calls.
- SDK (Agentware) integrations use `KeiProxyEvaluator` to call `kei-proxy authorize`, which fails closed when it cannot authorize a request. Start with [Build your first agent](/agentware/build/overview).
- Pi and Open WebUI remain separate agent types with their own integrations; see [Pi setup](/kei/connect-your-harness/harness-setup#pi) and [Open WebUI with Kei](/kei/connect-your-harness/openwebui).
- Kei receives audit events with the coding agent kind and session, and shows activity in Audit Logs and the Agents card.

## What's planned

Kei plans to automatically re-sync coding agent permissions when a policy bundle changes and to support switching models per coding agent through Kei. These capabilities are planned and do not have promised release dates.
