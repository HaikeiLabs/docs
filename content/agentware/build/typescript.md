---
description: Install the Agentware TypeScript SDK and run an offline agent that demonstrates allowed and denied tool calls.
title: Set up a TypeScript agent
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 2
---

Add Kei policies to a TypeScript agent. Kei policies are deterministic guardrails for the tool calls your agent can make. The SDK provides the `KeiProxySocketAuthorizeClient` and tool registration helpers.

For Kei compatibility with your installed SDK version, check the [Agentware compatibility table](https://github.com/HaikeiLabs/agentware#compatibility). Requires Node 22.18 or later. For the full API reference, see the [TypeScript package source](https://github.com/haikeilabs/agentware/tree/main/typescript).

## Install

```sh
npm install @haikeilabs/agentware
```

## Prerequisites for a real runtime

The fake example below does not need Kei. For a real integration, run `kei-proxy serve` beside the agent and set `KEI_RUNTIME_SOCKET_PATH` and `KEI_RUNTIME_TOKEN` in the agent process environment. The daemon owns the user session and policy decision. Do not put the token in code, arguments, or logs.

## Run the allow and deny example

From the repository root, the minimal example starts the fake socket, makes one allowed and one denied request, and prints the result:

```sh
cd examples/typescript/minimal-harness
npm ci --prefix ../../../typescript
npm --prefix ../../../typescript run build
npm ci
npm start -- --fake
```

The example prints one JSON result per authorization, including `reason_code` and `hint` on denial. Only proceed to the tool handler for an explicit allow. A socket or protocol failure fails closed.

## Register tools over the socket

Use `ToolSpec` with a `harness_executor` route. The tool name must match the name your agent authorizes:

```ts
import {
  KeiProxySocketAuthorizeClient,
  registerToolSpecs,
  type ToolSpec,
} from "@haikeilabs/agentware";

async function register(client: KeiProxySocketAuthorizeClient) {
  const specs: ToolSpec[] = [
    {
      name: "echo", description: "Echo a message", parameters: { type: "object" },
      service: "minimal_harness", source: "minimal_harness", operation_class: "read",
      route: { harness_executor: { executor: "minimal_harness", registration: "echo" } },
    },
    {
      name: "delete_everything", description: "Delete everything", parameters: { type: "object" },
      service: "minimal_harness", source: "minimal_harness", operation_class: "write",
      route: { harness_executor: { executor: "minimal_harness", registration: "delete_everything" } },
    },
  ];
  return registerToolSpecs(specs, client);
}
```

## Try against a real kei-proxy

Point the socket path at a live `kei-proxy serve` daemon and drop `--fake`:

```sh
export KEI_RUNTIME_SOCKET_PATH=/run/kei-proxy/runtime.sock
export KEI_RUNTIME_TOKEN=<your runtime token>
npm start
```

For the complete working agent, see the [TypeScript minimal agent example](https://github.com/haikeilabs/agentware/tree/main/examples/typescript/minimal-harness).

## Next steps

- [Runtime setup](/agentware/build/runtime-setup) — connect an agent to a real Kei runtime.
- [Policy and audit](/agentware/build/policy-and-audit) — create policies and view audit entries.
