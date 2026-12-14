---
title: Why teams use Kei
description: "How policies, audit logs and model choice make an agent trustworthy, and what Kei does not replace."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 240
---

# Why teams use Kei

This is part of [What is Kei](/kei/overview).

Evals, policies and audit logs are what make an agent trustworthy. [Evals](/evals/course/) check that its results are good enough. Kei policies decide each tool call before it runs, with a fixed rule engine, not a model. Audit logs record who started the task, which tool it called and whether that call was allowed. Model hosting is the AI sovereignty part: a model profile names the endpoint, so you decide which model runs and where, including a model you host yourself. See [Sovereignty posture](/kei/reference/sovereignty-posture).

You keep your coding agent and your model. Kei does not run the agent loop and does not replace your coding agent: it decides which tool calls are allowed, tells the agent which model to use, and records what happened.

Next: [the main pieces of Kei](/kei/overview-main-pieces).
