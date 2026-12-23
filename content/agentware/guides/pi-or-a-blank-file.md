---
title: Build on Pi or start from a blank file
description: "Compare extending Pi with writing your own loop on Agentware, and a middle path that embeds Pi with only your tools."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Why build your own agent?](/agentware/guides/why-build-your-own-harness). You do not have to write an agent from nothing. The main choice is whether to start from an agent that already runs a loop, or to write the loop yourself with Agentware.

| | Build on Pi | Start from a blank file with Agentware |
| --- | --- | --- |
| What you get | A working coding agent: the loop, sessions, model providers, a terminal UI and built-in `read`, `write`, `edit` and `bash` tools. | A library: tool registry and schemas, a model backend for OpenAI-compatible endpoints, policy and audit middleware, and eval suites. You write the loop. |
| How you extend it | Install packages that add extensions and skills. An extension can add tools and hook into the loop. | Register your own tools and call the model and the evaluator from your own loop. |
| How Kei applies | The `kei-lime-pi` extension asks `kei-proxy` before Pi's built-in tools run. | `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. |
| Good for | An interactive agent for a developer, where a shell and file access are the point. | A narrow agent in a service or a pipeline, where the tool list should be closed and every call testable. |

Two things to keep in mind with Pi. Extensions run with your user's full system permissions, so review one before you install it. And Pi's built-in tools include `bash`, so everything in [Why MCP and a shell are hard to limit](/agentware/guides/why-mcp-and-a-shell-are-hard-to-limit) applies. If the job does not need a shell, consider the embedded approach below.

There is also a middle path. Pi can be embedded as a library in your own program. The Agentware [Pi SDK runtime example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) creates a Pi session with the built-in tools, extensions and skills turned off, and gives it only the tools your program registers, each one checked by Agentware before it runs. It is a prototype, not a production runtime, and its file tools are checked per tool, not per path.
