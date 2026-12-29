---
title: What Kei policies cover
description: "Where Kei enforces policy, what identity- and group-based policies limit, and what is not yet supported."
type: reference
product: kei
nav_group: How Kei works
nav_order: 41
nav_parent: kei/reference/deterministic-guardrails
---

# What Kei policies cover

This page adds to [Deterministic guardrails](/kei/reference/deterministic-guardrails).

## Where Kei enforces policy

For SDK and connector calls, `kei-proxy authorize` evaluates the active workspace policy before the operation proceeds. A missing match denies these calls. For Claude Code, Codex, and OpenCode desktop command policies, `kei harness sync` renders eligible rules into each coding agent's native permission settings, and the coding agent makes its own allow, deny, or ask decision. Kei's desktop hook reports activity; it does not decide or block a call. Group membership changes reach desktop settings at the next sync.

## Who may act

Kei provides identity- and group-based authorization for agent tool calls. It can limit which users or groups may invoke registered tools and connector capabilities. It does not track the flow of information read by one tool into a later tool call. Information-flow labels, as used by OpenAPPA, can complement identity-based authorization: one controls who may act, while the other controls where data may flow.

For how Kei relates to Open Policy Agent, Cedar, MCP gateways and sandboxes, and how to use them together, see [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

## Not yet supported

Kei policies do not yet support conditions such as time windows or transaction amounts, or formal or SMT policy analysis. [Time-bound access](/kei/policies/time-bound-access) (just-in-time grants) is in beta. Decisions made by desktop coding agents also do not yet include Kei policy-ID attribution.
