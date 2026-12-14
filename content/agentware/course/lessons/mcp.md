---
id: mcp
num: 6
title: "What is MCP?"
seo_title: "What is MCP? Model Context Protocol tools explained"
description: "Learn what MCP (Model Context Protocol) is: how a tool server lists and runs tools over JSON-RPC, and how to convert MCP tools for OpenAI and Anthropic."
parts:
  - find-and-run-a-tool
  - convert-mcp-tools
mins: 5
updated: 2026-11-27
lede: "MCP (Model Context Protocol) is a standard way for a separate server to offer tools to your agent. Your agent, the code that runs the loop, speaks MCP; the model never does."
quiz:
  q: Which side speaks MCP?
  opts:
    - The model
    - Your agent and the tool server
    - Only Claude
    - The chat template
  a: 1
  why: MCP sits between your agent and tool servers. The model still sees tools in its own format.
---

A weather function can live in a separate program. **Model Context Protocol (MCP)** gives your agent loop and that tool server a shared way to communicate. Your **agent**, the code that runs the loop, acts as the client.

The client and server use JSON-RPC, a format for naming an operation in a JSON message and getting its result. They first use `initialize` to agree on the protocol version and supported features.
