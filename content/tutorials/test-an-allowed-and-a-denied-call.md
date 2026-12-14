---
title: Test an allowed and a denied call
description: "Run the TypeScript example offline to see one allowed and one denied tool call, with a reason code and a hint."
type: read-and-use
product: agentware
language: typescript
---

# Test an allowed and a denied call

Step 5 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). The evaluator is ready. Put it in front of the tool and check both decisions on your laptop.

Each call goes through the evaluator:

```typescript
    const decision = await evaluator.evaluate(tool, args, caller);
    const result = decision.action === Action.ALLOW ? echo.execute(args) : undefined;
```

This evaluator takes the place of the local `evaluate` function from step 1. The rule that denies `hn_post_comment` moves out of `agent.ts` and into a Kei policy that an admin can change without a code change.

## Run it offline

Start offline, with no Kei account. The example ships a fake proxy that permits `echo`, denies `delete_everything` with separate reason code and hint fields, and prints one audit line per authorization:

```sh
npm start -- --fake
```

```text
{"tool":"echo","decision":"allow",...,"reason_code":null,"hint":null,"result":"hello"}
{"tool":"delete_everything","decision":"deny",...,"reason_code":"no_matching_policy","hint":"Add a policy for this target: kei policy create --group <group> --allow <target> --workspace <workspace>"}
```

`echo` matches the fake's allow policy, so the tool runs and returns `hello`. `delete_everything` matches no policy, and no matching policy is a deny: the tool never runs. The `reason_code` says why, and the `hint` says what to do next. Preserve and surface both, so the user can act on the denial.
