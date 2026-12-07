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

## Engineering checks

1. **Context handling.** List the connectors this workload can reach, and confirm payloads stay in your runtime.
2. **Identity delegation.** Run one action as the agent and one as a person; confirm the audit log tells them apart.
3. **Policy location.** On the machine, run `kei-proxy policy show` to see the bundle it enforces.
4. **Service failures.** Know what keeps working if Haikei is unavailable (below).
5. **Attribution.** Pick a decision in the audit log and trace it to the rule that made it.
6. **Switching.** Switch the configured agent's model profile, then rerun one allowed and one denied action.

## What depends on Haikei

| Control | If Haikei is unavailable |
| --- | --- |
| Enforcing cached policies | A runtime keeps deciding with the policy bundle it holds until the bundle expires, 12 hours after it was issued. After expiry, it denies decisions. |
| Changing policies or model profiles | These changes need Kei. Existing settings remain until a runtime receives an update. |
| Acting as a person | Policy decisions use the runtime's local session and cached bundle. A new user session can resolve a linked person from the bundle. Loading that person's credentials, or looking up a connector credential that is not already cached, needs a live call to Kei. |
| Sending audit records | Decision records are kept in a local spool and retried when the runtime can reach Kei. The default spool cap is 100 MiB. When it needs space, the runtime removes the oldest segments, including unsent records. |

## What it takes to leave

An organization owner or admin can download workspace policies from **Policies → Policies as JSON → Download**. The file is HuJSON. This is a read-only workspace snapshot; there is no CLI policy export command.

An organization owner or admin can download a workspace's audit history from **Audit → Download full history** as CSV or JSON. Kei keeps audit records for 30 days, so export what you need before you leave. If audit arguments were encrypted with your public key, the export contains ciphertext; only someone with the matching private key can decrypt it.

Delete each runtime installation in Kei to revoke its credential, then run `kei runtime service uninstall` on its machine to stop and remove the service. Uninstalling the service does not erase the runtime's local state or audit spool; remove local files separately if you no longer need them.

Before you ask us to delete your organization, export your policies and audit records and remove your runtimes. To delete your organization, [contact us](https://haikeilabs.com/team#contact).
