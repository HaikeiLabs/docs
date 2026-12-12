---
title: How Kei applies policies to coding agents
description: "How Kei applies policies to coding agents across Claude Code, Codex, OpenCode, Pi, Open WebUI, and Agentware agents."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 11
---
# How Kei applies policies to coding agents

Kei supports six agent types: Claude Code, Codex, OpenCode, Pi, Open WebUI, and SDK (Agentware). Claude Code, Codex, and OpenCode are desktop coding agents; Pi uses its own package and local-socket adapter; Open WebUI uses its own integration; other agents integrate through the Agentware SDK. Each developer machine has one runtime installation, and each coding agent session is associated with it. Kei renders eligible command policies into desktop editor settings; each editor makes its own **native decision** (allow, deny, or ask), and Kei audits the session.

To see how this approach differs from policy engines, MCP gateways and sandboxes, read [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

## How policies are created and distributed

```mermaid
flowchart TD
  subgraph Admin["Org admin / owner"]
    A1["Console → Policies<br/>(Create agent command policy)"]
    A2["kei policy create<br/>(kei login)"]
  end
  subgraph CP["Kei control plane"]
    G["Groups & Roles<br/>admins ⊃ developer …"]
    P["Policy<br/>src: group:developer · user:x · harness:claude_code · *<br/>dst: shell:git · skill:wiki · path:/repo<br/>effect: allow|deny"]
    R["Policy revision"]
    B["Policy bundle per installation<br/>version · digest · expiry"]
  end
  A1 --> P
  A2 --> P
  G -->|"effective group and user grants"| B
  P --> R --> B
  subgraph Mac["Developer machine: one runtime installation"]
    S["kei runtime service<br/>(heartbeat, policy refresh, audit upload)"]
    ST[("cached policy bundle")]
    SYNC["kei harness sync"]
  end
  B -- "fetch with the runtime credential" --> S --> ST --> SYNC
  SYNC -- "allows / denies / Skill()" --> N1["Claude Code settings.json"]
  SYNC --> N2["Codex rules (allow / forbidden)"]
  SYNC --> N3["OpenCode permission block"]
  SYNC -. "automatic re-sync on bundle change (planned)" .-> SYNC
```

- Admins create policy in the console or with the Kei CLI, and Kei records each change as a policy revision.
- Kei distributes a versioned, expiring policy bundle to the machine's single runtime installation.
- `kei harness sync` translates the bundle into native permissions for the installed coding agents.
- The runtime evaluates group, user, and `autogroup:member` policy sources for protected calls. For desktop command policies, a `group:` source renders when it matches one of the bundle subject's groups, and a `user:` source renders when it matches that subject. A non-matching source is skipped; policies for user and group sources are not rendered for other subjects. `autogroup:member` resolves at runtime for every organization member and is never stored. Automatic re-sync is planned, as shown by the dotted arrow.

## What happens on a protected call

1. An admin writes a policy in Kei. Kei versions it and distributes the bundle to the runtime in the environment where the agent runs.
2. For desktop coding-agent commands, `kei harness sync` renders eligible rules into the coding agent's native permissions. For connector and Agentware calls, the integration sends the request to the runtime.
3. The desktop coding agent makes its own allow, deny, or ask decision. For connector and Agentware calls, the runtime returns allow or deny before the operation executes.
4. The audit hook reports desktop activity and its native outcome. The runtime records its own authorization decisions. Both paths keep the caller and requested tool in the audit trail.

An allowed connector call is performed by its integration in your environment; Kei authorizes it but does not take custody of the provider payload or result. See [Connector authentication](/kei/connectors/connector-auth) and [Read the audit log](/kei/audit/logs).

## Bring your own editor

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

## Learn more

- [Deterministic guardrails: how Kei compares with other policy models](/kei/reference/deterministic-guardrails)
- [How Kei decides](/kei/reference/how-kei-decides)
- [How policies render into coding agents](/kei/reference/harness-rendering)
- [Connect your coding agent](/kei/get-started/bring-your-agent)
- [Policies, explained](/kei/policies/policies-explained)
- [Read the audit log](/kei/audit/logs)
