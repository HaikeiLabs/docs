---
seo_title: Contracts, Agentware, and custom connectors
title: Contracts, Agentware, and how to build a custom connector
description: "How kei-connector-contracts, Agentware, and connectors fit together, and how to build a custom connector."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 20
---

# Contracts, Agentware, and how to build a custom connector

Kei checks agent tool calls through three layers: the **kei-connector-contracts** platform specification, the **Agentware** SDK that implements it, and the runtime, **`kei-proxy`**, which only decides: it authorizes, releases credentials and audits.

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

**Reference table:** Contract vs SDK vs runtime: each layer, its repository, and who uses it {#contract-vs-sdk-vs-runtime}

| Layer | Repository | What it is | Who uses it |
|-------|-----------|------------|-------------|
| **Contracts** | `github.com/HaikeiLabs/kei-connector-contracts` | Platform spec: operation contracts (proto), tool definition schemas, call template validator, capability declarations, provider client interfaces, conformance tests | Every agent that goes through the runtime must meet this contract. The catalog uses it as a spec library. |
| **Agentware** | `github.com/HaikeiLabs/agentware` | SDK and generic engine: imports contracts, validates templates, converts them to tool registrations, builds provider requests after an allow, syncs tool manifests | Agent developers who add Kei policies to a custom agent. |
| **Runtime** | `github.com/HaikeiLabs/kei-connector-runtime` | `kei-proxy`, the local decision point (authorize, release credentials, audit). No provider calls, no data storage. | Every agent installation on a developer machine or server. |

## Each layer {#contents}

- [kei-connector-contracts](/kei/reference/kei-connector-contracts) {#kei-connector-contracts-the-platform-specification}, its [tool call templates](/kei/reference/tool-call-templates) {#tool-call-template-profile}, and [how an agent uses them](/kei/reference/use-tool-call-templates) {#how-a-harness-imports-and-uses-templates}.
- [Operation contracts](/kei/reference/operation-contracts) {#operation-contracts} in the specification, and [operation ids and versions](/kei/reference/operation-contract-versions).
- [The Agentware engine](/kei/reference/agentware-connector-engine) {#agentware-the-sdk-and-engine}, [why not import contracts directly](/kei/reference/why-agentware-wraps-contracts#why-not-import-contracts-directly) {#why-not-import-contracts-directly}, and [building and syncing](/kei/reference/agentware-build-and-sync).
- [The decision-only runtime](/kei/reference/decision-only-runtime) {#the-runtime-is-decision-only} and [the authorize flow](/kei/reference/connector-authorize-flow) {#the-authorize-flow}.
- [The Go providers package](/kei/reference/go-providers-package) {#what-the-providers-package-is}, or [providers or templates](/kei/reference/providers-or-templates) {#the-providers-package-when-to-use-it-versus-a-template}{#when-to-use-providers-versus-a-template} and [how they relate](/kei/reference/providers-or-templates#how-templates-and-providers-relate) {#how-templates-and-providers-relate}.

## Worked example: a custom connector end to end

1. [Write the tool definition](/kei/reference/write-a-connector-tool-definition) {#1-write-the-tool-definition} for a fictional status page API, and see [what it declares](/kei/reference/connector-tool-definition-fields).
2. [Validate the template](/kei/reference/validate-a-connector-template) {#2-validate-the-template}.
3. [Register the tool with Kei](/kei/reference/register-a-connector-tool) {#3-register-the-tool-with-kei}, with [the complete code](/kei/reference/connector-registration-example).
4. [Authorize and build the provider call](/kei/reference/build-a-provider-call) {#4-authorize-and-build-the-provider-call}, then check [the key invariants](/kei/reference/provider-call-invariants).
5. [Follow the full startup flow](/kei/reference/connector-startup-flow) {#5-the-full-startup-flow} and the [example layout](/kei/reference/connector-example-layout) {#complete-example-directory-structure}.

## Learn more

[Build your first agent](/agentware/build/overview), [How Kei decides](/kei/reference/how-kei-decides), [Connectors, explained](/kei/connectors/connectors-explained), the [Connector catalog](/kei/connectors/connector-catalog), [Connector authentication](/kei/connectors/connector-auth), [Tools and capabilities](/kei/reference/tools-and-capabilities), and the [Agentware](https://github.com/HaikeiLabs/agentware) and [kei-connector-contracts](https://github.com/HaikeiLabs/kei-connector-contracts) repositories.
