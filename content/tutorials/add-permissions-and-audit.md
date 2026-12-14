---
title: Add permissions and audit to your agent | Agentware
description: "Add Kei policies to the Hacker News agent: deny a tool, read the audit record, then let Kei decide. Needs Node 22.18+ and an OpenAI-compatible API key."
type: read-and-use
product: agentware
language: typescript
parts:
  - deny-a-tool-in-your-code
  - read-your-agents-audit-record
  - connect-your-agent-to-kei-proxy
  - create-the-kei-evaluator
  - test-an-allowed-and-a-denied-call
  - register-your-agent-with-kei
  - run-your-agent-with-kei
---

# Add permissions and audit to your agent

In the previous tutorial you built a Hacker News research agent that checks every tool call against a policy in your code. Now you read its audit record, then move the allow and deny decisions to Kei, so someone else can manage the policy. It takes about 15 minutes.

## What you'll build

- A local policy that denies a tool before it runs, with a rule name and a reason.
- An `AUDIT` line for every tool call: the tool, the arguments and the decision.
- A connection to Kei over a Unix socket, so Kei policies decide allow or deny.
- One allowed call and one denied call, with a reason code and a hint on the denial.

## Before you start

Finish [Build a Hacker News research agent](/tutorials/hacker-news-research-agent) first. You keep using its project, the `first-agent` example in the [Agentware repository](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/first-agent), with `OPENAI_API_KEY` set and Node 22.18 or later.

Steps 1 and 2 use that agent. Steps 3 to 5 use the [`minimal-harness` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/minimal-harness) on your machine, with no Kei account. Steps 6 and 7 connect to Kei for real: see [what you need](/tutorials/register-your-agent-with-kei).

## Steps

1. [Deny a tool in your code](/tutorials/deny-a-tool-in-your-code) {#1-add-a-local-policy-that-denies-a-tool}
2. [Read your agent's audit record](/tutorials/read-your-agents-audit-record) {#2-read-the-audit-record}
3. [Connect your agent to kei-proxy](/tutorials/connect-your-agent-to-kei-proxy) {#3-connect-to-kei-so-someone-else-manages-the-policy}
4. [Create the Kei evaluator](/tutorials/create-the-kei-evaluator)
5. [Test an allowed and a denied call](/tutorials/test-an-allowed-and-a-denied-call) {#4-see-an-allowed-and-a-denied-call}
6. [Register your agent with Kei](/tutorials/register-your-agent-with-kei)
7. [Run your agent with Kei](/tutorials/run-your-agent-with-kei), then see [what to do next](/tutorials/run-your-agent-with-kei#next-steps) {#next-steps}
