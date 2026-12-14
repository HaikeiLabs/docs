---
title: Create the Kei evaluator
description: "Build a KeiProxyEvaluator over the kei-proxy socket, so your TypeScript agent can ask Kei before each tool call."
type: read-and-use
product: agentware
language: typescript
---

# Create the Kei evaluator

Step 4 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). The example is installed. This is the code that asks Kei for a decision.

The example reads the socket path, opens the client, and builds a `KeiProxyEvaluator` that sends every call to `kei-proxy authorize`:

```typescript
  const socketPath = process.env.KEI_RUNTIME_SOCKET_PATH;
  if (!socketPath) throw new Error("KEI_RUNTIME_SOCKET_PATH is required");

  const client = selectAuthorizationClient("example", { socketPath });
  let authorization: Authorization = {};
  const evaluator = new KeiProxyEvaluator({
    authorize: async (request: KeiProxyAuthorizeRequest): Promise<unknown> => {
      const response: unknown = await client.authorize(request);
      authorization = isRecord(response) ? response : {};
      return response;
    },
  }, { logger: () => undefined });
  const caller: CallerContext = {
    user_id: "local-user",
    invoking_subject: "local-user",
    trusted: false,
  };
```

`KEI_RUNTIME_SOCKET_PATH` is the path of the kei-proxy socket. The runtime token comes from `KEI_RUNTIME_TOKEN`; the agent ID is discovered from the runtime installation. The caller context names the person the call runs for, `user_id` and `invoking_subject`, and the audit record keeps that identity.
