---
title: Kei terms
description: "Definitions of the terms used across the Kei docs: agent, harness, workspace, runtime, policy, and more."
type: reference
product: kei
nav_group: Reference
---

## Agent

On the Agents page and in the API, an **agent** is a configured agent: a named configuration with a model profile, group membership, and policies. One runtime can run many configured agents, and each configured agent has its own ID. On the dashboard, “agent” means one running session; each time a configured agent runs, that run is counted there.

## Agentware

The open-source SDK for building your own AI agents: the agent loop, tools, model adapters, and guardrails, plus an optional permission boundary for tool calls.

## Audit record

The record Kei writes for every protected tool call: who invoked the agent, the call itself, and the decision the runtime made.

## Coding agent

A coding assistant such as Claude Code, Codex, Cursor, OpenCode, or Pi that an engineer runs to change code with tools. A coding agent is a harness built for writing code; the site's "Bring your own coding agent" path means connecting one of these to Kei.

## Dual identity

The workload identity of a running service and the delegated identity of the person it acts for. Kei records whose authority was used when a supported action runs on a person's behalf.

## Connector

A data source or service an agent reads from or writes to through Kei, such as GitHub or Linear. Connectors live inside a workspace boundary.

## Guardrails

The checks in your agent's own workflow, such as Agentware middleware: policy rules, response validators, step limits. Kei's tool-call permissions are called Kei policies, not guardrails; see [Kei policies](#kei-policies).

## Haikei Labs

The company behind Agentware and Kei. Haikei is the sovereign context framework: build and run agents while you keep your own models and your own data.

## Haikei Skills

Instructions you install into a coding assistant (Claude Code, Codex, Cursor, OpenCode, Pi) so it knows how to use Agentware and Kei.

## Harness

The model proposes answers or tool calls; the agent is the loop that decides, calls a tool, observes the result, and continues or stops. The harness runs and steers that loop: it supplies prompts and skills, selects tools, validates calls, handles failures, and tracks context. A harness sends protected operations to the Kei runtime; build one with Agentware, or use an existing one such as Claude Code, Codex, OpenCode, or Pi. See [Anatomy of an Agent Harness](https://substack.com/home/post/p-223279678).

## Kei

The platform that protects agents: shared permissions, identity, audit, and data protection for every tool call, enforced by a runtime in your environment.

## Inference adapter

A component that normalizes model-provider calls while the agent retains control of its loop, tool execution, and policy decisions.

## Kei policies

Deterministic guardrails on the tool calls an agent can make, enforced by the Kei runtime (kei-proxy).

## Runtime

The installed Kei binary in your environment. The runtime ID is the same as the installation ID: a stable UUID for that deployment. One runtime can run many configured agents. The process run ID changes when kei-proxy restarts and is not the runtime ID. See [Tenant-side runtime](/kei/runtime/tenant-runtime) and [Sovereignty posture](/kei/reference/sovereignty-posture).

## Runtime credential

The token that identifies one runtime installation to Kei, like an ID badge. It is not a signing key, a provider login, or a permission. See [What the runtime credential is](/kei/get-started/connect-this-machine#runtime-credential).

## Sovereign AI

Software that puts the terms of the AI exchange into practice: data, AI and agent sovereignty, each with controls you set and records you can check.

## Sovereignty posture

What a team can show today about who can act, where rules are enforced, and what happens when a dependency fails. See [Sovereignty posture](/kei/reference/sovereignty-posture).

## Tool call

An action an agent takes through a tool, such as reading a file or calling an API. A protected call touches tenant data, external systems, or credentials and goes through the Kei runtime; a local call never reaches Kei.

## Tool-call boundary

The single point where every tool call passes through Agentware, so it can be checked against policy and recorded.

## Execution loop

The agent's cycle of deciding, calling a tool, observing the result, then continuing or stopping. The model proposes; the loop controls progress and recovery.

## Workspace

A boundary for a team's connectors, users, groups, policies, and setup activity.
