---
title: Agent terms
description: "What agent, coding agent, execution loop, tool call and related words mean in the Kei docs."
type: reference
product: kei
nav_group: Reference
nav_order: 81
nav_parent: kei/reference/glossary
---

# Agent terms

Part of [Kei terms](/kei/reference/glossary).

## Agent

On the Agents page and in the API, an **agent** is a configured agent: a named configuration with a model profile, group membership, and policies. One runtime can run many configured agents, and each configured agent has its own ID. On the dashboard, “agent” means one running session; each time a configured agent runs, that run is counted there.

## Coding agent {#harness}

A coding assistant such as Claude Code, Codex, OpenCode, or Pi that an engineer runs to change code with tools. It runs the loop around the model: it supplies prompts and skills, selects tools, runs the calls, handles failures and tracks context. The site's "Bring your own coding agent" path means connecting one of these to Kei.

## Execution loop

The agent's cycle of deciding, calling a tool, observing the result, then continuing or stopping. The model proposes; the loop controls progress and recovery.

## Tool call

An action an agent takes through a tool, such as reading a file or calling an API. A protected call touches tenant data, external systems, or credentials and goes through the Kei runtime; a local call never reaches Kei.

## Tool-call boundary

The single point where every tool call passes through Agentware, so it can be checked against policy and recorded.
