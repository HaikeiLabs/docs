---
seo_title: "Find and run an MCP server tool"
id: find-and-run-a-tool
title: "How do you find and run a tool on an MCP server?"
description: "See the MCP messages an agent sends to discover and run a tool on a server."
lede: "Your agent is the client. These are the two messages it sends the tool server."
---

Select `tools/list` to see how the agent discovers the available names and arguments. Then select `tools/call` to see how it asks the server to run a named tool. The model still exchanges messages with your agent through its usual model API.

[widget:api data=api-mcp]
