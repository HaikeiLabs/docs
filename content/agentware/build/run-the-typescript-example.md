---
title: Run the TypeScript example
description: "Run the minimal TypeScript agent on your machine to see one allowed and one denied tool call, then point it at a live kei-proxy daemon."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 41
nav_parent: agentware/build/typescript
---

This is step 1 of [Set up a TypeScript agent](/agentware/build/typescript). Start without Kei, then run the same agent against a real runtime.

## Run the allow and deny example

From the root of the [Agentware repository](https://github.com/haikeilabs/agentware), the minimal example starts the fake socket, makes one allowed and one denied request, and prints the result:

```sh
cd examples/typescript/minimal-harness
npm ci --prefix ../../../typescript
npm --prefix ../../../typescript run build
npm ci
npm start -- --fake
```

The example prints one JSON result per authorization, including `reason_code` and `hint` on denial. Only proceed to the tool handler for an explicit allow. A socket or protocol failure fails closed.

## Try against a real kei-proxy

Point the socket path at a live `kei-proxy serve` daemon and drop `--fake`:

```sh
export KEI_RUNTIME_SOCKET_PATH=/run/kei-proxy/runtime.sock
export KEI_RUNTIME_TOKEN=<your runtime token>
npm start
```

For the complete working agent, see the [TypeScript minimal agent example](https://github.com/haikeilabs/agentware/tree/main/examples/typescript/minimal-harness).
