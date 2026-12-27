---
title: See what an agent session did
description: "Open an agent session in the Kei console and read its tree: the runs, their subagents, and which tool calls succeeded or were denied."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 13
---

# See what an agent session did

A session is one conversation with an agent, for example one Claude Code window. Kei shows the tool calls of a session as a tree, so you can see which agent made each call.

## Open a session

You need to be an administrator of the organization to open a session.

1. Open **Agents** and choose **Runtime sessions**. The newest session is first.
2. Choose a session. Below each one is the kind of agent, such as `claude_code`, and when it was last active. `custom` is an agent built with an SDK.

![Sessions page with one custom and one claude_code session, each with the time it was last active](/assets/images/agent-sessions/sessions-list.png)

An agent's page also lists its recent sessions, with the link **See all sessions on this runtime**.

## Read the tree

Each box is a run: one agent at work. Its tool calls are listed in order, oldest first. A box inside another box is a run that the outer one started.

This session has a main run and an `Explore` subagent:

![Session tree with a main run and an Explore subagent inside it, each with its tool calls](/assets/images/agent-sessions/session-with-subagent.png)

An agent can also start another coding agent. That run has the label **spawned** and the name of the agent it started:

![Session tree of a custom agent with a spawned claude_code run inside it](/assets/images/agent-sessions/session-with-spawned-agent.png)

**linkage unknown** above the tree means that Kei knows no parent for any run in it. A session with a single run always shows it.

## Read the results

| Result | Meaning |
| --- | --- |
| `success` | The tool ran and reported no error. |
| `error` | The tool ran and failed. The word after it says what kind of error. |
| `denied` | The call was refused. `denied · policy` means that a policy refused it. |
| `cancelled` | The call was stopped before it finished. |
| `unknown` | Kei has no result for this entry. |

A run with denied or failed calls shows how many it has, so you can find them without reading every line:

![Session tree with the label 1 denied and a shell call marked denied, policy](/assets/images/agent-sessions/session-with-denied-call.png)

The tree never shows a tool's arguments or its error text.

## Next steps

- [Why was this denied?](/kei/policies/why-was-this-denied): find the policy behind a denied call
- [Read the audit log](/kei/audit/logs): search calls across all sessions
- [Fix missing sessions](/kei/get-started/fix-missing-sessions): when a session is not in the list
