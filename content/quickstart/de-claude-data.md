---
title: Move your MCP servers, memory and skills
description: "Step 3 of moving off Claude: remote MCP servers become Kei connectors, CLAUDE.md becomes AGENTS.md, skills move to the shared skills directory."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 35
nav_parent: kei/get-started/bring-your-agent
---

# Move your MCP servers, memory and skills

This is step 3 of [Move off Claude to Kei](/quickstart/de-claude).

## 1. Move MCP servers into Kei connectors

For each remote server (`http` or `sse`): [Create a connector](/kei/connectors/create-a-connector) walks through it:

```sh
kei connectors create --workspace Default --template custom_mcp --kind mcp \
  --label "Linear (work)" --slug linear --mcp-url https://mcp.linear.app/mcp
kei connectors connect <connector-id> --workspace Default
kei connectors manifests list <connector-id> --workspace Default
kei connectors manifests approve <manifest-id> --workspace Default
kei harness sync
```

Tools fail closed until the manifest is approved ([Approve connector tools](/kei/connectors/approve-connector-tools)); put the redacted `env` and `headers` values in the Kei credential store ([Where connector credentials live](/kei/connectors/where-connector-credentials-live)).

Local `stdio` servers cannot become connectors: keep each in the agent's own MCP config and note it as a review item.

## 2. Move memory to AGENTS.md

- Repo `CLAUDE.md` → repo `AGENTS.md`: rename; merge if one exists.
- User `~/.claude/CLAUDE.md` → the global `AGENTS.md` (the agent dir's file for Pi).
- `CLAUDE.local.md` → a personal file you do not commit.

## 3. Move skills and review plugins

Move user skills into `~/.agents/skills/` — one copy for all three agents ([Install Haikei Skills](/skills)); plugins without an equivalent are review items.

Next: [Verify the move and retire Claude](/quickstart/de-claude-verify).
