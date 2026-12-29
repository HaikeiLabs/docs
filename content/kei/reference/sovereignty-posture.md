---
title: Sovereignty posture
description: "Assess data, AI and agent sovereignty in Kei, including what depends on Haikei and how your team can leave."
type: reference
product: kei
nav_title: Sovereignty posture
nav_group: How Kei works
nav_order: 100
---

# Sovereignty posture

Your sovereignty posture is what your team can show today about who can act, where rules are enforced, and what happens when a dependency fails. Each workload can sit differently on data, AI and agent sovereignty.

## Three sovereignties

| Sovereignty | The question | Check it in Kei |
| --- | --- | --- |
| Data sovereignty | What does each agent get, for what purpose, and where did it go? | Connectors, tenant-side runtime, audit logs |
| AI sovereignty | Which model ran, where, what did it use, and was the result good enough? | Model profiles, Agentware evaluations |
| Agent sovereignty | What may the agent do, what did it do, and on whose authority? | How Kei decides, connector authentication, audit logs |

## Engineering checks

1. **Context handling.** List the connectors this workload can reach, and confirm payloads stay in your runtime.
2. **Identity delegation.** Run one action as the agent and one as a person; confirm the audit log tells them apart.
3. **Policy location.** On the machine, run `kei-proxy policy show` to see the bundle it enforces.
4. **Service failures.** Know what keeps working if Haikei is unavailable (next section).
5. **Attribution.** Pick a decision in the audit log and trace it to the rule that made it.
6. **Switching.** Switch the configured agent's model profile, then rerun one allowed and one denied action.

## Plan for failure and for leaving {#plan-for-failure-and-for-leaving}

- [What depends on Haikei](/kei/reference/what-depends-on-haikei) {#what-depends-on-haikei}: what keeps working if Haikei is unavailable
- [What it takes to leave](/kei/reference/leave-kei) {#what-it-takes-to-leave}: export your policies and audit history, then remove your runtimes
