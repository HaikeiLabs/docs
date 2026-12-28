---
title: One credential, or one per agent
description: "When your agents can share one Kei runtime credential, and when each agent needs its own."
type: read-and-use
product: kei
nav_group: Runtime
nav_order: 61
nav_parent: kei/runtime/runtime-credential
---

# One credential, or one per agent

This page helps you choose how many credentials to create. For what the credential is and where to store it, see [Keep the runtime credential safe](/kei/runtime/runtime-credential).

| | Shared | Separate |
| - | ------ | -------- |
| Setup | `kei connect` saves one credential in `~/.config/kei.yaml` | Each agent has its own installation, credential, and `kei-proxy` |
| Kei sees | One installation for everything on the machine | One installation per agent |
| Rotating affects | Everything that uses it | One agent |

## Which one to choose

- **Shared:** one person runs their own tools on their own machine. Start here on your own workstation.
- **Separate:** agents need separate audit records or revocation, or run unattended or on their own host or container.

## Which programs read it

Agentware's [`pi-sdk-runtime` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) reads the shared credential and keeps it in its own process memory. The [Pi adapter](/kei/connect-your-harness/harness-setup#pi) works differently: by default Pi calls `kei-proxy` over a local socket and never holds the credential.
