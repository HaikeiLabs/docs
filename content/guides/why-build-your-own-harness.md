---
title: Why build your own harness?
description: "A harness with a few saved tools is easier to limit, test and pay for than a general agent with a shell and MCP servers. How Pi compares with a blank file."
type: read-and-use
product: agentware
section: guides
---

A general coding agent can do almost anything. That is just bloat when you need it to do one thing and do it well. A harness you build for that job carries only the tools the job needs, runs the same code every time, and is something you can put limits on and test. This guide explains the trade-off, then compares building on Pi with starting from a blank file. If the words harness, agent and Kei are new, read [How Kei fits your harness](/guides/how-kei-fits-your-harness/) first.

## Fewer tools, less room to go wrong

A model picks from the tools you give it. Each extra tool is another wrong choice it can make: a write tool it calls when it only needed to read, or a search it skips because another tool looked close enough. A support agent that can only look up an order, refund an order and search the FAQ has three ways to act. The same agent with a shell and a filesystem has thousands.

A short, closed tool list also makes policy simple. You can name every tool in a Kei policy, and for an Agentware harness a tool call that no policy allows is denied.

## Saved functions run the same way every time

When a general agent needs to do a task, it often writes a script, runs it and reads the output. Next time it writes the script again, a little differently. The steps drift, a flag changes, an edge case is handled one run and missed the next.

A tool is a saved function. You write `refund_order` once, review it, test it, and the model only chooses when to call it and with which arguments. The code that touches your systems is the same on every run, and your harness can check the arguments against the tool's schema before it runs. That is also what makes the agent testable: an eval can check that the model called `refund_order` with the right order ID, which is much easier to pin down than whether a generated script did the right thing. See [Describe a tool](/agentware/build/describe-a-tool).

## Fewer tokens on every turn

The harness sends every tool definition with every model request. A handful of short definitions costs little. A general agent with several MCP servers can send dozens of tool descriptions on each turn, most of which the task never uses, and pays for them on every step of the loop.

The same goes for the work itself. A saved function returns only the fields the model needs. A script the model wrote, or a command it ran, tends to return whatever the program printed, and all of it goes back into the context.

## Why MCP and a shell are hard to limit

**MCP servers expose what the server exposes.** Connecting an MCP server gives the model every tool the server publishes, with whatever access its credential has. You can choose which servers to connect, but the tool list and its scope are set by the server's author, not by your task. If you do use MCP through Kei, an administrator reviews and approves each connector's tool manifest before its tools can be called, and policies can name a single MCP tool. See [Connectors explained](/kei/connectors/connectors-explained).

**A shell or a Python REPL is one tool that can do anything.** A policy sees the command, not what the command does. Kei's `shell:` policies match on the command's prefix: `shell:git` allows every `git` subcommand, and allowing `shell:python` allows any Python program, including one that opens a network connection or deletes a directory. Pipes, `-c` strings and scripts written to disk all hide the real action from a prefix rule. You can deny the interpreter outright, but you cannot allow it safely for only some of what it can do.

A typed tool is the opposite: one action, named arguments, a schema. It is something a policy can allow or deny precisely, and something an audit record can describe.

## Pi or a blank file

You do not have to write a harness from nothing. The main choice is whether to start from a harness that already runs a loop, or to write the loop yourself with Agentware.

| | Build on Pi | Start from a blank file with Agentware |
| --- | --- | --- |
| What you get | A working coding-agent harness: the loop, sessions, model providers, a terminal UI and built-in `read`, `write`, `edit` and `bash` tools. | A library: tool registry and schemas, a model backend for OpenAI-compatible endpoints, policy and audit middleware, and eval suites. You write the loop. |
| How you extend it | Install packages that add extensions and skills. An extension can add tools and hook into the loop. | Register your own tools and call the model and the evaluator from your own loop. |
| How Kei applies | The `kei-lime-pi` extension asks `kei-proxy` before Pi's built-in tools run. | `KeiProxyEvaluator` asks `kei-proxy` before each protected tool call. |
| Good for | An interactive agent for a developer, where a shell and file access are the point. | A narrow agent in a service or a pipeline, where the tool list should be closed and every call testable. |

Two things to keep in mind with Pi. Extensions run with your user's full system permissions, so review one before you install it. And Pi's built-in tools include `bash`, so everything in the previous section applies. If the job does not need a shell, consider the embedded approach below.

There is also a middle path. Pi can be embedded as a library in your own program. The Agentware [Pi SDK runtime example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) creates a Pi session with the built-in tools, extensions and skills turned off, and gives it only the tools your program registers, each one checked by Agentware before it runs. It is a prototype, not a production runtime, and its file tools are checked per tool, not per path.

## Next steps

- See the loop and a tool call step by step in the [Intro to tool calls course](/agentware/course/).
- Start a harness of your own: [Agentware overview](/agentware/build/overview).
- Put Kei policies on it: [Policy and audit in Agentware](/agentware/build/policy-and-audit).
- Connect Pi to Kei: [Connect a harness to an agent](/kei/connect-your-harness/harness-setup).
