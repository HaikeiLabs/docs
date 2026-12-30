---
title: Read the results of a session
description: "What success, error, denied, cancelled and unknown mean in an agent session, and how to find denied calls."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 15
---

# Read the results of a session

Each tool call in an [agent session](/kei/audit/agent-sessions) has a result next to its name.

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
