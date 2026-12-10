---
title: What is Kei
description: "Kei adds tool-call policies, model routing and audit logs inside the harness you already use. See its main pieces and where to start."
type: read-and-use
product: kei
---

# What is Kei

Kei adds guardrails, tool-call policies, model routing and audit logs inside the harness you already use: no separate router in your infrastructure.

Agents are a black box, but yours don't have to be. Kei is a framework for engineers building agents inside their company. It lets you build and deploy agents you can trust: guardrails around outcomes, unauthorized actions blocked before they run, only the models your administrators approved, and agents and skills that are easy to distribute across the company.
<!-- TODO: no docs page yet describes distributing agents and skills across a company; link it once one exists. -->

Evals, guardrails and audit logs are what make an agent trustworthy. [Evals](/evals/course/) check that its results are good enough. Guardrails decide each tool call before it runs, with a fixed rule engine, not a model. Audit logs record who started the task, which tool it called and whether that call was allowed. Model hosting is the AI sovereignty part: a model profile names the endpoint, so you decide which model runs and where, including a model you host yourself. See [Sovereignty posture](/kei/reference/sovereignty-posture).

You keep your harness and your model. Kei does not run your agent loop and does not replace your harness: it decides which tool calls are allowed, tells the harness which model to use, and records what happened.

## The main pieces

| Piece | What it does | Read more |
| --- | --- | --- |
| Policies | A policy says which group may do what, and whether it is allowed or denied. Before a protected tool runs, Kei decides allow or deny from your workspace policies, and any matching deny wins. For coding agents, command policies control shell commands, skills and file paths. | [Policies, explained](/kei/policies/policies-explained) |
| Audit logs | Each decision is recorded with the person who started the task, the tool, the decision and an arguments digest. Desktop harness activity is recorded with the harness kind and session. | [Audit logs](/kei/audit/logs) |
| Model profiles | Each agent is assigned a model profile: an endpoint, a default model and an API format. The harness reads the assigned profile at run time, so you switch models in Kei without changing code. Kei does not fail over between models on its own. | [Model profiles](/kei/runtime/model-profiles) |
| Runtime and `kei-proxy` | A small runtime, `kei-proxy`, runs beside the harness and makes each decision on your machine. Kei sends the runtime a versioned, expiring policy bundle, and if Kei is unreachable it keeps deciding with the bundle it has until that bundle expires. | [Tenant-side connector runtime](/kei/runtime/tenant-runtime) |

Model calls, tool execution, provider payloads and credentials stay in your environment. Kei holds policies, connector metadata and redacted audit records. See [What depends on Haikei](/kei/reference/sovereignty-posture#what-depends-on-haikei).

## Harnesses it works with

| Harness | How Kei policies apply |
| --- | --- |
| Claude Code, Codex, OpenCode | `kei harness sync` writes your policies into the harness's native permission settings. The harness makes its own allow, deny or ask decision, and a Kei hook reports the activity for audit. |
| Cursor | The same native-first approach, written to the Cursor CLI's permission settings. Needs `kei-cli` 0.3.0 or later. |
| Pi | The `kei-lime-pi` extension asks `kei-proxy` over a local socket before Pi's built-in tools run. |
| Open WebUI | The `openwebui-kei` image with Kei's tool integration. |
| Your own harness | Agentware's `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. Anything other than an explicit allow is a deny. |

For how a policy reaches each harness, read [How Kei puts guardrails on coding agents](/kei/reference/how-it-works).

## Limit what your agent can run

To control which shell commands, skills and file paths Claude Code, Codex or OpenCode may use, write command policies with `shell:`, `skill:` or `path:` destinations. `kei harness sync` writes them into each harness's native permission settings. Codex renders only `shell:` policies. Start with [Govern harness commands](/kei/policies/govern-harness-commands), and see [Policies, explained](/kei/policies/policies-explained) for how sources, destinations and effects fit together.

To try rules before you write them, open the [policy playground](https://playground.haikeilabs.com/policy?source=docs-kei-overview-limit-agent) and choose the **Limit what your local agent can run** preset. It denies force pushes and every `kubectl` command, allows `git commit` and `npm run dev`, and denies anything else. You can edit the rules after you load it.

## Next steps

- Connect the agent you use and see one allowed and one denied call: [Kei quickstart](/kei/get-started/bring-your-agent).
- See where Kei sits in the agent loop: [How Kei fits your harness](/guides/how-kei-fits-your-harness/).
- Control which commands, skills and file paths a coding agent may use: [Govern harness commands](/kei/policies/govern-harness-commands).
