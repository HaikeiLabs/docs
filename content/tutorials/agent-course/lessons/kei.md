---
id: kei
num: 6
title: "Move the rules to Kei"
mins: 6
lede: "With withPolicy, the rules live in your code. Point the same check at Kei and a policy admin can change them without a code change."
quiz:
  q: After the move to Kei, who can change the rule that denies hn_post_comment?
  opts:
  - Only the model
  - A policy admin, without a code change
  - Nobody
  - The Hacker News API
  a: 1
  why: The rule lives in a Kei policy, so an admin changes it without shipping code.
---

## Install the example

The minimal-harness example shows the authorization boundary. It uses an `echo` tool, while its fake proxy allows `echo` and denies `delete_everything`. Your HN agent has different tool names; in a registered setup, Kei evaluates each tool call against the policies an admin manages.

```sh title="terminal"
cd examples/typescript/minimal-harness
npm ci
npm run typecheck
```

## Ask kei-proxy before every call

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

## The evaluator replaces evaluate

Each call goes through the evaluator [[1]], and the `echo` tool runs only on an allow [[2]]. In this example, the fake proxy denies `delete_everything`; the registered setup sends the tool name to Kei, where an admin manages the policy. For a registered harness, register the tool manifest before starting `kei-proxy serve`; then route each tool call through the evaluator before its executor runs.

```typescript title="index.ts" marks="1=1;2=2"
    const decision = await evaluator.evaluate(tool, args, caller);
    const result = decision.action === Action.ALLOW ? echo.execute(args) : undefined;
```
