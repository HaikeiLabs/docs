---
title: Set up a Go agent
description: "Add Kei policies to a Go agent with the runtimesocket client, which sends each tool call to kei-proxy over a local Unix socket."
type: read-and-use
product: agentware
nav_order: 3
nav_group: Get started
---

Add Kei policies to a Go agent with the `runtimesocket` client. Kei policies are deterministic guardrails for the tool calls your agent can make: the socket client sends each tool call to `kei-proxy authorize` over the local Unix socket and returns the decision.

For the Agentware, kei-proxy and kei-cli versions that work together, see [Compatible versions](/agentware/build/overview#compatible-versions). For the full API reference, see the [Go module documentation](https://github.com/haikeilabs/agentware/tree/main/go).

## Install

```sh
go get github.com/haikeilabs/agentware/go
```

The module path is lowercase; `github.com/HaikeiLabs/agentware/go` does not resolve. Releases are tagged `go/vX.Y.Z` at the same version as the npm and PyPI packages.

## Prerequisites

Run `kei-proxy serve` beside the agent and set `KEI_RUNTIME_SOCKET_PATH` and `KEI_RUNTIME_TOKEN` in the agent process environment. The daemon owns the user session and policy decision. Do not put the token in code, arguments, or logs.

## Steps

1. [Authorize a tool call](/agentware/build/authorize-a-tool-in-go) {#authorize-a-tool}: open a session, ask for a decision, and run the tool only on an allow.
2. [Register your tools](/agentware/build/register-tools-in-go) {#register-tools-over-the-socket} so policies can name them.
3. [Try it without Kei](/agentware/build/try-a-go-agent-locally) {#try-locally-with-the-fake-socket} against a fake socket.

## Next steps

- [Runtime setup](/agentware/build/runtime-setup) — connect an agent to a real Kei runtime.
- [Policy and audit](/agentware/build/policy-and-audit) — create policies and view audit entries.
