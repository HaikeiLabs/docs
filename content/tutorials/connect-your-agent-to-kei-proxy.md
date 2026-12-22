---
title: Connect your agent to kei-proxy
description: "Install the TypeScript example from the Agentware repository, so Kei policies can decide each tool call your agent makes."
type: read-and-use
product: agentware
language: typescript
---

# Connect your agent to kei-proxy

Step 3 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). You move the allow and deny decisions out of your code, so a policy admin can manage them.

With `withPolicy`, the rules live in your code: you change them, you ship them. To let a policy admin manage them instead, point the same check at Kei. Kei policies are deterministic rules for the tool calls your agent can make: the active policy bundle decides, and the agent asks before every call. The ask goes to `kei-proxy`, the Kei runtime next to the agent, over a Unix socket.

The [`minimal-harness` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/minimal-harness) shows the wiring. It uses the SDK you built in the previous tutorial. Install the example and typecheck it:

```sh
cd examples/typescript/minimal-harness
npm ci
npm run typecheck
```

The imports bring in the evaluator and the socket client:

```typescript
import {
  Action,
  KeiProxyEvaluator,
  selectAuthorizationClient,
} from "@haikeilabs/agentware";
import type {
  CallerContext,
  KeiProxyAuthorizeRequest,
} from "@haikeilabs/agentware";
```
