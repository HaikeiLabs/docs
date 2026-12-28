---
title: Set up a TypeScript agent
description: "Install the Agentware TypeScript SDK and run an offline agent that demonstrates allowed and denied tool calls."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 40
---

Add Kei policies to a TypeScript agent. Kei policies are deterministic guardrails for the tool calls your agent can make. The SDK provides the `KeiProxySocketAuthorizeClient` and tool registration helpers.

For Kei compatibility with your installed SDK version, check the [Agentware compatibility table](https://github.com/HaikeiLabs/agentware#compatibility). Requires Node 22.18 or later. For the full API reference, see the [TypeScript package source](https://github.com/haikeilabs/agentware/tree/main/typescript).

## Install

```sh
npm install @haikeilabs/agentware
```

## Prerequisites for a real runtime

The local example does not need Kei. For a real integration, run `kei-proxy serve` beside the agent and set `KEI_RUNTIME_SOCKET_PATH` and `KEI_RUNTIME_TOKEN` in the agent process environment. The daemon owns the user session and policy decision. Do not put the token in code, arguments, or logs.

## Steps

1. [Run the allow and deny example](/agentware/build/run-the-typescript-example) {#run-the-allow-and-deny-example} without Kei.
2. [Register your tools](/agentware/build/register-tools-in-typescript) {#register-tools-over-the-socket} so policies can name them.
3. [Run the example against a real kei-proxy](/agentware/build/run-the-typescript-example#try-against-a-real-kei-proxy) {#try-against-a-real-kei-proxy}.

## Next steps

- [Runtime setup](/agentware/build/runtime-setup) — connect an agent to a real Kei runtime.
- [Policy and audit](/agentware/build/policy-and-audit) — create policies and view audit entries.
