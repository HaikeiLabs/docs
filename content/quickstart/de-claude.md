---
seo_title: "Move off Claude to Kei: quickstart"
title: Move off Claude to Kei
description: "Inventory a Claude Code or Claude Desktop setup with the de-claude skill, map it onto Kei policies and connectors, and land on Codex, OpenCode or Pi."
type: read-and-use
product: kei
nav_title: Move off Claude
nav_group: Get started
nav_order: 32
nav_parent: kei/get-started/bring-your-agent
---

You are moving your setup off Claude — Claude Code or Claude Desktop — to a coding agent Kei checks: [Codex](/quickstart/codex), [OpenCode](/quickstart/opencode) or [Pi](/quickstart/pi-in-sandbox). You finish with:

- your permissions as Kei policies, not a second list inside the new coding agent,
- your remote MCP servers as Kei connectors,
- your memory and skills in the new coding agent,
- one allowed and one denied call in your audit log from it.

Models are not part of the move. A [Kei model profile](/kei/runtime/model-profiles) routes the model, and a Claude model stays available through it — you move your coding agent, your policies and your data, not your model. That is the [de-claude](https://de-claude.net) approach; see [Sovereignty posture](/kei/reference/sovereignty-posture). You need a Claude setup with permissions, MCP servers, memory or skills, and a macOS or Linux machine for the new coding agent.

This page uses the [de-claude skill](https://github.com/HaikeiLabs/skills) (`skills/de-claude/`); it also covers Cursor CLI. Paste this into the coding agent you are moving to, or follow the steps yourself:

```text
Read https://docs.haikeilabs.com/quickstart/de-claude.md and follow it.
Stop when I need to approve the sign-in.
Show me the scan inventory and each policy before you create it.
```

## Steps

1. [Scan your Claude setup](/quickstart/de-claude-scan) — the skill's read-only scan inventories your permission rules, MCP servers, skills, plugins and memory files.
2. [Move your permissions into Kei policies](/quickstart/de-claude-policies) — allow and deny rules become policy rows; Kei becomes the only permission source.
3. [Move your MCP servers, memory and skills](/quickstart/de-claude-data) — remote servers become Kei connectors, `CLAUDE.md` becomes `AGENTS.md`, skills move to the shared skills directory.
4. [Verify the move and retire Claude](/quickstart/de-claude-verify) — one allowed and one denied call in the new coding agent, then switch the old setup off.
