---
title: Find a denial in the audit log
description: "Read an audit log entry to see which Kei policy denied a call and which other policies matched."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 41
nav_parent: kei/policies/why-was-this-denied
---

# Find a denial in the audit log

The audit log is the first place to look when you ask [Why was this denied?](/kei/policies/why-was-this-denied)

The audit log records every policy decision. Each entry includes:

![Audit decision details showing a force push denied by autogroup:member and the overlapping engineering grant](/assets/images/policy-docs/audit-denied-decision.png)

*The audit record names the deciding policy and why it applied.*

- **Decided by** — the policy that made the decision
- **Outranked** — other matching policies that lost or were disabled
- **Decision** — allow or deny
- **Target** — the tool, command, or capability that was requested

Open the **Audit Logs** in the console or use the `kei` CLI to review recent decisions.
