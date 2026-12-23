---
title: Why MCP and a shell are hard to limit
description: "Why a policy can limit a typed tool precisely, but only loosely limit an MCP server, a shell or a Python REPL."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why build your own agent?](/agentware/guides/why-build-your-own-harness). A policy is only as precise as the tool it names.

**MCP servers expose what the server exposes.** Connecting an MCP server gives the model every tool the server publishes, with whatever access its credential has. You can choose which servers to connect, but the tool list and its scope are set by the server's author, not by your task. If you do use MCP through Kei, an administrator reviews and approves each connector's tool manifest before its tools can be called, and policies can name a single MCP tool. See [Connectors explained](/kei/connectors/connectors-explained).

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

**A shell or a Python REPL is one tool that can do anything.** A policy sees the command, not what the command does. Kei's `shell:` policies match on the command's prefix: `shell:git` allows every `git` subcommand, and allowing `shell:python` allows any Python program, including one that opens a network connection or deletes a directory. Pipes, `-c` strings and scripts written to disk all hide the real action from a prefix rule. You can deny the interpreter outright, but you cannot allow it safely for only some of what it can do.

A typed tool is the opposite: one action, named arguments, a schema. It is something a policy can allow or deny precisely, and something an audit record can describe.
