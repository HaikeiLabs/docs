---
title: How Kei decides
description: "The single reference for how Kei evaluates policies against a request with deny-overrides: any matching deny wins."
type: reference
product: kei
nav_group: Write policies
nav_order: 3
---

# How Kei decides

Kei supplies the permission checks for covered actions: coding-agent commands rendered into native permissions, connector operations, and Agentware tool calls. The coding agent applies its native permissions; the runtime decides connector and Agentware calls. A deny always wins. With no match, connector and Agentware calls fail closed; desktop commands use the coding agent's own permission mode.

## Decision model

Kei uses **deny-overrides**. When several enabled policies match the same request, any matching deny decides the outcome, no matter how many allows also match and no matter the order the policies were created or listed in. If no policy denies and at least one allow matches, the request is allowed. If nothing matches, the request fails closed or uses the coding agent's own mode (see below).

```mermaid
flowchart TD
  A["Request"] --> B["Find enabled policies that match<br/>the caller and the target"]
  B --> C{"Does any matching<br/>policy deny?"}
  C -->|"yes"| D["Deny"]
  C -->|"no"| E{"Does any matching<br/>policy allow?"}
  E -->|"yes"| F["Allow"]
  E -->|"no"| G["Nothing matched:<br/>fail closed, or the agent's own mode"]
  classDef deny stroke-width:3px
  classDef warn stroke:#b45309,stroke-width:2px
  class D deny
  class G warn
```

### The rule, step by step

Kei checks in this order:

1. If any enabled matching policy has the **deny** effect, the decision is deny.
2. Otherwise, if any enabled matching policy has the **allow** effect, the decision is allow.
3. Otherwise nothing matched:
   - **Desktop coding agent** (Claude Code, Codex, OpenCode): the coding agent makes its own native decision, usually **ask**.
   - **SDK (Agentware)** integration or **connector** operation: the runtime fails closed, and the call is denied.

### Policies have no priority {#from-priorities-to-deny-overrides}

Creation order does not matter, and there is nothing to tune. To make an exception to a broad allow, add a narrower **deny**. To lift a deny, remove or disable it.

### What changed from priority order

Earlier versions ordered matching policies by an integer priority, so a high-priority allow could beat a low-priority deny. An allow can no longer override a deny:

| | Before: priority order | Now: deny-overrides |
| --- | --- | --- |
| What picks the winner | The highest-priority matching policy | Any matching deny |
| Can an allow beat a deny? | Yes, if its priority is higher | No |
| Does creation order matter? | It broke ties between equal policies | No |
| What you maintain | A priority number on every policy | Nothing: just allows and denies |

### If your clients or runtimes still use priority

The Kei policy service no longer reads priority, and the console no longer shows a priority input or column. Existing API and CLI clients that still send `priority` keep working: the value is accepted and ignored. Runtimes decide with deny-overrides starting with the kei-proxy release that ships it; the policy bundle declares it only to runtimes that accept it. Until a runtime is on that release, it keeps its earlier decision code, so update `kei-proxy` to get the new behavior on that machine.

### Effect values

The UI and documentation use **Allow** and **Deny**. The API and CLI accept `permit` as the stored value for an allow.

| Display | API / CLI value |
| ------- | --------------- |
| Allow   | `permit`        |
| Deny    | `deny`          |

## Anatomy of a policy

Each policy has a source (`src`), destination (`dst`), effect, and enabled state.

- **`src`:** who the policy applies to. `*`, `group:<name>` (or a bare group name), `harness:<kind>`, `autogroup:member` or `autogroup:admin`. For example, `group:developers`.
- **`dst`:** what it matches. `*`, or a target kind from [Matching rules](#matching-rules). For example, `shell:git push`.
- **`effect`:** the outcome if the policy decides: **allow** (`permit`) or **deny** (`deny`).
- **`enabled`:** whether the policy takes part in a decision, `true` or `false`.

### Who and what a policy can name

- `*` as a source matches any principal. `*` as a target matches any destination.
- A policy names groups, not individuals. Custom groups hold users, agents, and service principals. A direct subject appears only in an access grant, by ID; a policy never names an email address, and organization role is not a policy source. See [Who a policy can name](/kei/reference/policy-file-syntax#who-a-policy-can-name).
- Groups are scoped to a workspace. Members inherit policies from groups the group nests; cycles are rejected, and the maximum nesting depth is bounded.

## How policies are collected and decided

For a request, Kei:

1. Collects enabled policies whose source applies and whose destination matches the requested target.
2. Denies if any collected policy is a deny.
3. Otherwise allows if any collected policy is an allow.
4. Otherwise applies the no-match behavior described above.

For `kei-proxy authorize`, the runtime evaluates its current, verified, versioned policy bundle locally. If the bundle expires or cannot be validated, the runtime fails closed.

Desktop shell, skill, and path policies render into local coding agent settings. When no rendered rule matches, the coding agent makes its own native decision. The audit hook reports activity; it does not make a decision or block a call.

### Capability AND semantics

A tool call can declare `required_capabilities`. Every required capability must have an allow decision for the tool call to proceed. Deny-overrides is applied separately for each capability, and the combined result is allow only when every required capability is allowed. A tool-call allow never overrides a deny effect on one of those capabilities.

## Matching rules

### Commands, paths and skills

| Target kind | Matching rule |
| ----------- | ------------- |
| `shell:<prefix>` | Whole-token argv prefix. `shell:git` matches `git push`, but not `gitx`. Each policy token must match the corresponding command token exactly. No quoting, escaping, or partial-token slash match. |
| `path:<glob>` | Glob for an absolute, lexically cleaned path. `*` matches within one segment; `**` as a whole segment matches zero or more segments. `path:/repo/**` matches paths under `/repo`. |
| `skill:<name>` | Exact name. `skill:wiki` matches `wiki`, not `wiki-admin`. |

### Tools, capabilities and connectors

| Target kind | Matching rule |
| ----------- | ------------- |
| `tool:<name>` | Exact tool-call name, no wildcards, no `:` inside the name. `tool:registered_function` matches only the named registered tool call. |
| `capability:<name>` | Exact capability name, no wildcards. `capability:pull_request.read` matches only that capability. |
| `connector:<id>` | Exact connector ID. `connector:*` matches any non-empty connector ID. A `*` inside a name is literal — `connector:issues.*` matches that literal ID, not every connector beginning with `issues`. |
| `mcp:<name>` | Exact MCP server name. |

## See which policy won {#where-precedence-is-visible}

- **Policies list:** switch to the group view. An `except` note shows a narrower rule that changes where a broader rule applies. `Never applies` means a matching deny always supersedes that rule for its match. When the override applies to one coding agent, the note names it.
- **Group detail:** the **Effective** tab shows inherited and direct policies.
- **Audit Logs:** **Decided by** identifies the policy that decided, and **Outranked** lists matching policies that lost or were disabled.

![Expanded policy details showing an autogroup member deny covering an engineering grant](/assets/images/policy-docs/policy-detail-deny-overrides.png)

*The member deny covers an overlapping engineering grant.*

## Learn more

- [See how Kei decides: worked examples](/kei/reference/policy-decision-examples) — six requests and the decision each one gets
- [Policy file syntax](/kei/reference/policy-file-syntax) — source and target scheme reference
- [Set policies by group](/kei/policies/groups-and-autogroups) — groups, and how `autogroup:` sources resolve
- [How policies render into coding agents](/kei/reference/harness-rendering) — how Kei renders rules into each coding agent
- [Tools and capabilities](/kei/reference/tools-and-capabilities) — `required_capabilities` and capability-target semantics
- [Deterministic guardrails](/kei/reference/deterministic-guardrails) — how Kei compares with other policy models
- [How Kei checks coding agents](/kei/reference/how-it-works) — policy distribution and architecture overview
