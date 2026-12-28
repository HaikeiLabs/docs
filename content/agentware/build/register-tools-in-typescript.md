---
title: Register tools from a TypeScript agent
description: "Register the tools of a TypeScript agent with Kei over the runtime socket, so your policies can allow or deny each one by name."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 42
nav_parent: agentware/build/typescript
---

This is step 2 of [Set up a TypeScript agent](/agentware/build/typescript). Use `ToolSpec` with a `harness_executor` route. The tool name must match the name your agent authorizes:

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

Next: [run the example against a real kei-proxy](/agentware/build/run-the-typescript-example#try-against-a-real-kei-proxy).
