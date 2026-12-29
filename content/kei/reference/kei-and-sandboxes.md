---
title: Kei and sandboxes
description: "What a sandbox limits, when to use one, and what Kei decides beside it."
type: reference
product: kei
nav_group: How Kei works
nav_order: 126
nav_parent: kei/reference/kei-vs-opa-cedar-gateways-sandboxes
---

# Kei and sandboxes

Part of [Kei compared with OPA, Cedar, MCP gateways and sandboxes](/kei/reference/kei-vs-opa-cedar-gateways-sandboxes).

A sandbox limits what a process can reach. For example, [Claude Code's Bash sandbox](https://code.claude.com/docs/en/sandboxing) uses operating-system primitives (Seatbelt on macOS, bubblewrap on Linux) to limit the files and network domains that shell commands can reach. Its own documentation notes that some tools, such as the built-in file and web tools and local MCP servers, are outside the sandbox and follow permission rules instead.

**Use it when** you want to contain the blast radius of a command: if the agent runs something unexpected, it cannot write outside the project or reach an unknown host.

**How Kei relates.** A sandbox answers "what can this process touch?". Kei answers "may this person's agent make this call?". A sandbox applies the same limits whoever the agent works for. Kei can sit beside a sandbox: the sandbox contains what a command can reach, and Kei decides which commands and tool calls are allowed for which groups, and records each decision.
