---
title: Sovereignty posture
description: "Assess data, AI and agent sovereignty in Kei, including what depends on Haikei and how your team can leave."
type: reference
product: kei
nav_group: Reference
nav_title: Sovereignty posture
nav_order: 12
---

# Sovereignty posture

Your sovereignty posture is what your team can show today about who can act, where rules are enforced, and what happens when a dependency fails. Each workload can sit differently on data, AI and agent sovereignty.

## Three sovereignties

| Sovereignty | The question | Check it in Kei |
| --- | --- | --- |
| Data sovereignty | What does each agent get, for what purpose, and where did it go? | Connectors, tenant-side runtime, audit logs |
| AI sovereignty | Which model ran, where, what did it use, and was the result good enough? | Model profiles, Agentware evaluations |
| Agent sovereignty | What may the agent do, what did it do, and on whose authority? | How Kei decides, connector authentication, audit logs |

## Dependency levels

The Category Vocabulary glossary defines five dependency levels for describing the external dependencies of one workload. **To confirm:** carry over the five level names and the glossary's original attribution before publishing this section.

## Engineering checks

1. **Context handling.** List the connectors this workload can reach, and confirm payloads stay in your runtime.
2. **Identity delegation.** Run one action as the agent and one as a person; confirm the audit log tells them apart.
3. **Policy location.** On the machine, run `kei-proxy policy show` to see the bundle it enforces.
4. **Service failures.** Know what keeps working if Haikei is unavailable (below).
5. **Attribution.** Pick a decision in the audit log and trace it to the rule that made it.
6. **Switching.** Switch the configured agent's model profile, then rerun one allowed and one denied action.

## What depends on Haikei

The runtime keeps the policy bundle it holds and continues making decisions. A bundle is valid for 12 hours after its last refresh, and refresh is attempted at 6 hours. If it expires without renewal, the runtime fails closed.

| Control | If Haikei is unavailable |
| --- | --- |
| Enforcing rules already on your machines | Keeps working with the held bundle for up to 12 hours after its last refresh, then fails closed. |
| Changing rules | Waits. New or edited policies reach runtimes when Haikei is back. |
| Model profile changes | Waits. Profiles are delivered to runtimes by Kei; changes apply after the runtime receives the updated profile. See [Model profiles](/kei/runtime/model-profiles). |
| Acting on a person's behalf | **To confirm (#14):** which operations need online identity delegation. |
| Audit records | **To confirm (#15):** whether decisions made offline are kept and sent later. |

## What it takes to leave

**To confirm (#16):** the exact supported exit steps and their paths. The proposed steps are:

1. Export your policies.
2. Export your audit records.
3. Remove runtimes from your machines.
4. Delete your organization.

## Decisions that depend on Haikei

**To confirm (#13):** who owns and when Haikei will publish a clear account of which decisions depend on its services.
