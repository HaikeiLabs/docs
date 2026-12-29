---
title: What protects a connected service
description: "The three separate parts that protect a service such as Gmail: provider approval, the runtime credential and the policy rule."
type: reference
product: kei
nav_group: Runtime
nav_order: 63
nav_parent: kei/runtime/runtime-credential
---

# What protects a connected service

The runtime credential is one of three parts. For what it is and where to store it, see [Keep the runtime credential safe](/kei/runtime/runtime-credential).

Three separate parts protect a service such as Gmail. None replaces another:

- **Provider approval: may Kei reach this account?** The account's owner gives it on the provider's consent page. Kei's identity service holds it.
- **Runtime credential: which installation is calling?** An organization owner or admin creates it. `kei-proxy` reads it from an owner-only file or your secret manager.
- **Policy rule: may this person's agent use this tool?** An organization owner or admin writes it. Kei holds it and sends the rules to the runtime.

`kei-proxy` keeps a released provider token in memory only. After Kei allows a call, the agent or its tool calls the service directly. A valid runtime credential with no matching policy rule gets no provider token, so that call is not made.
