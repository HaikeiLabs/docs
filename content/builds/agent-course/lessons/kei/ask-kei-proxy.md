---
id: ask-kei-proxy
title: "Ask kei-proxy before every call"
description: "See how the example agent asks Kei for a policy decision on each tool call."
lede: "The example is installed. This is how it sends each call to Kei for a decision."
---

The example reads the kei-proxy socket path [[1]], opens a client [[2]], and builds a `KeiProxyEvaluator` around the selected authorization client [[3]]. With `KEI_RUNTIME_SOCKET_PATH` set, the selector chooses the socket client. The caller context names the person the call runs for [[4]], and the audit record keeps that identity.

```typescript title="index.ts" marks="1=1;4=2;6=3;13=4"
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
