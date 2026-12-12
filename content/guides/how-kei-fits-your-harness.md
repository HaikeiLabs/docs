---
title: How Kei fits your coding agent
description: "Kei adds tool-call policies, model routing and audit logs to the coding agent you already run. Agentware is the open-source SDK that connects them."
type: read-and-use
product: kei
section: guides
---

Kei is the Haikei Labs layer that adds tool-call policies, model routing and audit logs to the agent you already run. You keep your coding agent and your model. Kei decides which tool calls are allowed, tells the coding agent which model to use, and records what happened. Agentware is the open-source SDK you use to connect an agent you build yourself.

## Three words to know {#harness-agent-and-kei}

These three words come up on every page, so here is what each one means.

| Term | What it is | Examples |
| --- | --- | --- |
| Coding agent | The program that runs the model loop: it sends the conversation to a model, reads the tool calls the model asks for, runs the tools and sends the results back. | Claude Code, Codex, OpenCode, Cursor, Pi |
| Agent | One configuration a coding agent runs: a model, a system prompt and a set of tools. | A code-review agent, a support agent |
| Kei | The policies, model profiles and audit trail around the coding agent. A small runtime, `kei-proxy`, runs beside the coding agent and makes each decision on your machine. | — |

The coding agent does the work. Kei does not run your agent loop and does not replace your coding agent. It sits at the points where the coding agent is about to act.

## What Kei adds

| Capability | What it does | Where to read more |
| --- | --- | --- |
| Tool-call policies | Before a protected tool runs, Kei decides allow or deny from your workspace policies. A fixed rule engine decides, not a model, and any matching deny wins. | [Deterministic guardrails](/kei/reference/deterministic-guardrails) |
| Model routing | Each agent is assigned a model profile: an endpoint, a default model and an API format. The coding agent reads the assigned profile at run time, so you switch models in Kei without changing code. | [Choose a model for your agent](/kei/runtime/model-profiles) |
| Audit logs | Each decision is recorded with the person who started the task, the tool, the decision and an arguments digest. Desktop coding agent activity is recorded with the coding agent kind and session. | [Read the audit log](/kei/audit/logs) |

Kei does not fail over between models on its own. A profile names one endpoint, and an administrator changes the assignment.

## Where Kei sits in the loop

An agent loop repeats the same steps until the model answers without asking for a tool. Kei adds one step before a tool runs and one after.

```text
model asks for a tool call
            │
            ▼
       Kei decides
            │
     ┌──────┴───────┐
   allow           deny
     │               │
agent runs     the tool never runs;
 the tool      the agent gets a reason
     │               │
     └──► audit ◄────┘
            │
            ▼
  back to the model
```

1. The coding agent sends the conversation and the tool definitions to the model.
2. The model replies with a tool call: a tool name and arguments.
3. Before running it, the coding agent asks Kei. For an Agentware app or Pi, that question goes to `kei-proxy` over a local socket. For Claude Code, Codex, OpenCode and Cursor, Kei has already written your policies into the coding agent's own permission settings, and the coding agent applies them.
4. On allow, the coding agent runs the tool. On deny, the tool does not run, and the coding agent gets a reason code instead of a result.
5. The decision is recorded for audit, and the loop continues.

## How each coding agent connects {#how-each-harness-connects}

| Coding agent | How Kei policies apply |
| --- | --- |
| Claude Code, Codex, OpenCode | `kei harness sync` renders your policies into the coding agent's native permission settings. The coding agent makes its own allow, deny or ask decision, and a Kei hook reports the activity for audit. |
| Cursor | The same native-first approach, written to the Cursor CLI's permission settings. |
| Pi | The `kei-lime-pi` extension asks `kei-proxy` over its owner-only Unix socket before Pi's built-in tools run. The runtime token stays in the `kei-proxy` daemon, out of Pi. |
| Open WebUI | The `openwebui-kei` image with Kei's tool integration. |
| An agent you build | Agentware's `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. Anything other than an explicit allow is a deny, including an unreachable runtime. |

Setup steps for each one are in [Set up your coding agent](/kei/connect-your-harness/harness-setup). For an agent you build, start with [Policy and audit in Agentware](/agentware/build/policy-and-audit).

## What stays in your environment

- **Model calls.** The coding agent calls the model itself. Kei tells it which profile to use; prompts and completions do not pass through Kei.
- **Tool execution.** Allowed tools run in your coding agent or in the runtime in your environment.
- **Data and credentials.** Provider payloads, results and customer content stay with you. Kei holds policies, connector metadata and redacted audit records.

If Kei is unreachable, the runtime keeps deciding with the policy bundle it already has until that bundle expires. See [What depends on Haikei](/kei/reference/sovereignty-posture#what-depends-on-haikei).

## Do you need Kei to start?

No. Agentware runs on its own. The [first-agent example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/first-agent) builds an agent with one typed tool, checks each call against a local policy and prints an audit record, with no Kei account. Add Kei when you want policies that a team manages in one place, model profiles you can switch without a deploy, and one audit trail across every agent your team uses.

## Next steps

- Take the [Intro to tool calls course](/agentware/course/) to see the loop step by step.
- Connect a coding agent you already use: [Set up your coding agent](/kei/connect-your-harness/harness-setup).
- Build your own: [Agentware overview](/agentware/build/overview).
- See how a decision is made: [How Kei decides](/kei/reference/how-kei-decides).
