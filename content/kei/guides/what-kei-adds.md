---
title: What Kei adds to your coding agent
description: "The tool-call policies, model routing and audit logs Kei adds to a coding agent, and the calls and data that never pass through Kei."
type: read-and-use
product: kei
nav_group: Guides
---

Part of [How Kei fits your coding agent](/kei/guides/how-kei-fits-your-harness). Kei adds decisions, model profiles and records around the coding agent, not a new place for your data.

## What Kei adds

| Capability | What it does | Where to read more |
| --- | --- | --- |
| Tool-call policies | Before a protected tool runs, Kei decides allow or deny from your workspace policies. A fixed rule engine decides, not a model, and any matching deny wins. | [Deterministic guardrails](/kei/reference/deterministic-guardrails) |
| Model routing | Each agent is assigned a model profile: an endpoint, a default model and an API format. The coding agent reads the assigned profile at run time, so you switch models in Kei without changing code. | [Choose a model for your agent](/kei/runtime/model-profiles) |
| Audit logs | Each decision is recorded with the person who started the task, the tool, the decision and an arguments digest. Desktop coding agent activity is recorded with the coding agent kind and session. | [Read the audit log](/kei/audit/logs) |

Kei does not fail over between models on its own. A profile names one endpoint, and an administrator changes the assignment.

## What stays in your environment

- **Model calls.** The coding agent calls the model itself. Kei tells it which profile to use; prompts and completions do not pass through Kei.
- **Tool execution.** Allowed tools run in your coding agent, or in the agent you build. `kei-proxy` decides; it does not run the tool.
- **Data and credentials.** Provider payloads, results and customer content stay with you. Kei holds policies, connector metadata and redacted audit records.

If Kei is unreachable, the runtime keeps deciding with the policy bundle it already has until that bundle expires. See [What depends on Haikei](/kei/reference/sovereignty-posture#what-depends-on-haikei).
