---
title: How Kei applies policies to coding agents
description: "How Kei applies policies to coding agents across Claude Code, Codex, OpenCode, Pi, Open WebUI, and Agentware agents."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 20
---

# How Kei applies policies to coding agents

Kei supports six agent types: Claude Code, Codex, OpenCode, Pi, Open WebUI, and SDK (Agentware). Claude Code, Codex, and OpenCode are desktop coding agents; Pi uses its own package and local-socket adapter; Open WebUI uses its own integration; other agents integrate through the Agentware SDK. Each developer machine has one runtime installation, and each coding agent session is associated with it. Kei renders eligible command policies into desktop editor settings; each editor makes its own **native decision** (allow, deny, or ask), and Kei audits the session.

## What happens on a protected call

1. An admin writes a policy in Kei. Kei versions it and distributes the bundle to the runtime in the environment where the agent runs.
2. For desktop coding-agent commands, `kei harness sync` renders eligible rules into the coding agent's native permissions. For connector and Agentware calls, the integration sends the request to the runtime.
3. The desktop coding agent makes its own allow, deny, or ask decision. For connector and Agentware calls, the runtime returns allow or deny before the operation executes.
4. The audit hook reports desktop activity and its native outcome. The runtime records its own authorization decisions. Both paths keep the caller and requested tool in the audit trail.

An allowed connector call is performed by its integration in your environment; Kei authorizes it but does not take custody of the provider payload or result. See [Connector authentication](/kei/connectors/connector-auth) and [Read the audit log](/kei/audit/logs).

- [How policies are distributed](/kei/reference/how-policies-are-distributed) {#how-policies-are-created-and-distributed}: from an admin's change to a developer's machine
- [How each agent connects](/kei/reference/how-each-agent-connects) {#bring-your-own-editor}: which agents decide for themselves, and which ask `kei-proxy`. Also [what's planned](/kei/reference/how-each-agent-connects#whats-planned) {#whats-planned}

## Learn more

See [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes), [How Kei decides](/kei/reference/how-kei-decides), [How policies render into coding agents](/kei/reference/harness-rendering), and [Connect your coding agent](/kei/get-started/bring-your-agent).
