---
title: Run your agent with Kei
description: "Start the agent beside its Kei runtime, let your workspace policies decide each tool call, and read the Kei audit log."
type: read-and-use
product: agentware
language: typescript
---

# Run your agent with Kei

Step 7 of [Add permissions and audit to your agent](/tutorials/add-permissions-and-audit). The runtime is registered. Now the policies in your workspace decide.

The real run happens where the agent is deployed, on the server or container from step 6. On the server or container, set the socket path and the runtime token, then start:

```sh
export KEI_RUNTIME_SOCKET_PATH="/path/to/kei-proxy.sock"
export KEI_RUNTIME_TOKEN="your-runtime-token"
npm start
```

The same two calls run, and the decisions come from the policy bundle in your workspace. The allow carries the ID of the policy that matched, and a denial carries its reason code and hint. Every decision is recorded in the Kei audit log. Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com/?source=docs-add-permissions-and-audit-audit-logs&utm_source=docs&utm_medium=docs&utm_campaign=launch-2027-01). Each record shows the time, the person who started the call (the `invoking_subject`), the agent, the tool, `permit` or `deny`, the policy that matched and, on a denial, the reason code and hint. See [Read the audit log](/kei/audit/logs) for the recorded fields.

[checkpoint:run]

## Next steps

- [Policy and audit for Agentware SDK agents](/agentware/build/policy-and-audit) — how the socket check works, and what the runtime records.
- [Runtime setup](/agentware/build/runtime-setup) — installations, ToolSpec registration, group policies and audit entries.
- [Write a policy](/kei/policies/create-policies) — write the allow and deny policies for your tools.
- [Read the audit log](/kei/audit/logs) — the fields Kei records for every decision.
- [Bring the agent you use](/kei/get-started/bring-your-agent) — connect Claude Code or Codex to Kei and watch it allow one command and deny another.

More step-by-step guides are in the [tutorials index](/tutorials/).
