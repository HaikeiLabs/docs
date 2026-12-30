---
title: See what an agent session did
description: "Open an agent session in the Kei console to see which agent made each tool call and what happened to it."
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

## Next steps

- [Read a session's tree](/kei/audit/read-a-session-tree): the runs, their subagents and the agents they started
- [Read the results of a session](/kei/audit/read-session-results): which calls succeeded, failed or were denied
- [Read the audit log](/kei/audit/logs): search calls across all sessions
- [Fix missing sessions](/kei/get-started/fix-missing-sessions): when a session is not in the list
