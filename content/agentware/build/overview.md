---
description: Build a custom AI agent with Agentware, coding-agent Skills, and local examples in TypeScript, Python, and Go.
title: Build your first agent
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 1
---

Agentware is an open-source SDK for building your own agent: call typed tools, add guardrails, and record tool decisions. Start with an offline echo example, then adapt the tool to a research, monitoring, or workflow application.

[Haikei Skills](/skills/) are instructions for your coding assistant. [Kei](/kei/overview) is an optional integration that allows or denies operations.

## Start locally

Install the [Haikei Skills](https://github.com/HaikeiLabs/skills) for Codex (requires Node.js 22.20+ and npx):

```sh
npx skills add HaikeiLabs/skills --skill haikei --skill agentware-sdk -a codex -y
```

Replace `codex` with `claude-code`, `cursor`, `opencode`, or `pi`. Skills guide the assistant; they do not install SDKs, configure Kei, or grant permissions.

## Pick your language

Each guide installs the SDK and runs an offline fake-proxy example that prints an allowed echo and a denied operation. The fake needs no Kei account or runtime.

- [TypeScript](/agentware/build/typescript)
- [Python](/agentware/build/python)
- [Go](/agentware/build/go)

[Agentware languages and status](/agentware/reference/languages) lists what each SDK ships and what it does not yet have. The [Agentware README](https://github.com/HaikeiLabs/agentware#start-building) also has a local Python echo example, and the repository has a [getting-started guide](https://github.com/HaikeiLabs/agentware/tree/main/docs/getting-started).

## What the middleware does

Agentware puts one control point around your agent's tool calls:

- **A closed tool registry.** You register each tool once with its name, input schema and executor. Every call reuses them.
- **Checks on each call.** The middleware validates inputs, then allows or denies the call and records redacted audit metadata.
- **Agent-loop guardrails.** Response validation, step enforcement, error tracking and nudges.
- **Evaluation tools.** Use them to [check how your agent behaves](/agentware/reference/how-haikei-evals-work).

## Add Kei when needed

Add Kei when your agent reaches external systems. Each language has a `KeiProxyEvaluator` that sends the caller's identity, the tool, the action and the resource to `kei-proxy`, the [runtime in your environment](/kei/runtime/tenant-runtime). The runtime checks the active workspace policy before the tool runs.

Only the decision and redacted metadata go back to Kei. Provider payloads, customer content and credentials stay in your environment.

### Allow what your agent needs

Register the connectors and operations your agent needs in the [Kei console](https://app.haikeilabs.com), then allow them with a [policy](/kei/policies/create-policies). Test one allowed and one denied operation before you give the agent to users.

### Build a connector

Agentware implements the **kei-connector-contracts** platform specification: it imports the tool schemas and capability types, validates call templates, registers tools, and builds provider calls after the runtime allows them. See [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## Connect your agent to the runtime {#six-step-protected-path}

1. [Install the kei CLI](/kei/get-started/install-the-cli), then run `kei login`. An organization owner or admin approves it.
2. Create a runtime installation: in the console, open **Agents → Add Agent**. The runtime credential is shown once; put it straight into your secret manager.
3. Register the agent: `kei harness add --kind custom --installation INSTALLATION_ID`. The CLI resolves the assigned agent for that installation.

### Register tools and run it

1. Register tools: use `ToolSpec` with a `harness_executor` route over the runtime socket (`POST /v1/tools:register`), or sync a `tools.json` manifest with `kei harness sync --harness custom --manifest tools.json`. The manifest is tool metadata, not a permission grant. By default, a sync removes every tool this installation registered that is not in the manifest; see [Register tools](/agentware/build/runtime-setup#register-tools-over-the-runtime-socket).
2. Start the runtime daemon, `kei-proxy serve`. The SDK finds its Unix socket through `KEI_RUNTIME_SOCKET_PATH`.
3. Run the agent. An explicit allow lets the tool run, a deny returns `reason_code` and `hint`, and a socket or protocol failure fails closed.

[Run Kei locally for your agent](/agentware/build/runtime-setup) has each step in full.

## Agents that connect to Kei {#six-harness-types}

| Agent type | How it connects |
|---|---|
| **SDK (Agentware)** | `KeiProxyEvaluator` → `kei-proxy authorize`, fail closed. Covers pydantic-ai, Gemini SDK, AWS AgentCore, and bespoke loops. API kind `custom`. |
| **Claude Code, Codex, OpenCode** | Native permission files and a hook. |
| **Pi** | Its own package and local-socket adapter. |
| **Open WebUI** | Its own Python library (`openwebui-kei`), not the SDK path. It reads [tool specs from a deployment-provided file](/kei/connect-your-harness/openwebui#3-tool-implementations-and-definitions). |

Not building your own? [Connect the coding agent you use](/kei/get-started/bring-your-agent).

## Compatible versions

<!-- compat:begin -->
<!-- Generated by scripts/sync-compat.mjs from the Agentware VERSION file and README compatibility table. Do not edit by hand; run npm run sync:compat. -->

The current Agentware release is 0.21.0. It needs kei-proxy v0.17.0 or later and kei-cli 0.8.0 or later. An older SDK version needs at least the runtime versions in its row:

| Agentware SDK | kei-proxy (minimum) | kei-cli (minimum) |
|---|---|---|
| 0.21.0 | v0.17.0 | 0.8.0 |
| 0.20.0 | v0.13.0 | 0.6.0 |
| 0.19.0 | v0.12.2 | 0.6.0 |
| 0.18.1 | v0.11.0 | 0.6.0 |
| 0.18.0 | v0.11.0 | 0.6.0 |
| 0.17.0 | v0.6.5 | 0.3.6 |
| 0.16.0 | v0.6.5 | 0.3.6 |
| 0.15.0 | v0.6.5 | 0.3.6 |
| 0.14.0 | v0.3.0 | 0.2.0 |
| 0.13.0 | v0.3.0 | 0.2.0 |
| 0.12.0 | v0.3.0 | 0.2.0 |
| 0.11.0 | v0.3.0 | 0.2.0 |
| 0.10.0 | v0.2.13 | 0.1.33 |
| 0.9.0 | v0.2.13 | 0.1.33 |

<!-- compat:end -->

This block is generated from the [Agentware compatibility table](https://github.com/HaikeiLabs/agentware#compatibility), which is the source of truth. The TypeScript examples need Node 22.18 or later.

## Next steps

- [Run Kei locally for your agent](/agentware/build/runtime-setup): connect an agent to a local `kei-proxy` daemon.
- [Add policy and audit to your agent](/agentware/build/policy-and-audit): create policies and view audit entries.
- [Deny reason codes](/agentware/reference/deny-hints): every `reason_code` and its `hint`.
- [Agentware SDK repository](https://github.com/haikeilabs/agentware): the complete API reference.
