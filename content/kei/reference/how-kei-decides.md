---
title: How Kei decides
description: "The single reference for how Kei evaluates policies against a request with deny-overrides: any matching deny wins."
type: reference
product: kei
nav_group: Write policies
nav_order: 100
---

# How Kei decides

Kei supplies the permission checks for covered actions: coding-agent commands rendered into native permissions, connector operations, and Agentware tool calls. The coding agent applies its native permissions; the runtime decides connector and Agentware calls. A deny always wins. With no match, connector and Agentware calls fail closed; desktop commands use the coding agent's own permission mode.

## Decision model

Kei uses **deny-overrides**: any matching deny decides the outcome, no matter how many allows also match and no matter the order the policies were created or listed in. See it [step by step](/kei/reference/how-a-request-is-evaluated#the-rule-step-by-step) {#the-rule-step-by-step}.

```mermaid
flowchart LR
  A["Request"] --> C{"Any matching<br/>deny?"}
  C -->|"yes"| D["⊘ Deny"]
  C -->|"no"| E{"Any matching<br/>allow?"}
  E -->|"yes"| F["Allow"]
  E -->|"no · desktop"| G["The coding agent<br/>asks"]
  E -->|"no · SDK (Agentware)<br/>or connector"| H["⊘ Deny · fail closed"]
  class D,H deny
  class G warn
```

## Learn more

- [Worked examples](/kei/reference/policy-decision-examples): six requests and the decision each one gets
- [How a request is evaluated](/kei/reference/how-a-request-is-evaluated) {#how-policies-are-collected-and-decided}, and calls with [required capabilities](/kei/reference/required-capabilities) {#capability-and-semantics}
- [See which policy won](/kei/reference/see-which-policy-won) {#where-precedence-is-visible} in the console
- [Policies have no priority](/kei/reference/policies-without-priority) {#from-priorities-to-deny-overrides}: [what changed](/kei/reference/policies-without-priority#what-changed-from-priority-order) {#what-changed-from-priority-order}, and [older clients and runtimes](/kei/reference/policies-without-priority#if-your-clients-or-runtimes-still-use-priority) {#if-your-clients-or-runtimes-still-use-priority}
- The [fields of a policy](/kei/reference/policy-file-syntax#fields) {#anatomy-of-a-policy}, its [effect values](/kei/reference/policy-effect-and-state#effect) {#effect-values}, and [who it can name](/kei/reference/policy-sources) {#who-and-what-a-policy-can-name}
- Matching rules for [every target](/kei/reference/policy-targets) {#matching-rules}, [commands, paths and skills](/kei/reference/command-and-path-patterns) {#commands-paths-and-skills}, and [tools and connectors](/kei/reference/policy-targets#tools-capabilities-and-connectors) {#tools-capabilities-and-connectors}
- [Groups and autogroups](/kei/policies/groups-and-autogroups), [each coding agent](/kei/reference/harness-rendering), and [from change to call](/kei/reference/how-it-works)
- [Deterministic guardrails](/kei/reference/deterministic-guardrails): how Kei compares with other policy models
