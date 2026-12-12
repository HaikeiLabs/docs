---
title: Connect your agent
description: "Connect Claude Code, Codex, OpenCode, Pi, or another agent to the Kei runtime on this machine."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 4
---

# Connect your agent

Choose the agent you want to connect and follow its quickstart. This step connects your [coding agent](/kei/reference/glossary#harness) to the runtime on this machine, with one command: `kei connect` and the agent's name. Installing skills alone does not connect an agent. If your agent does not have them yet, start with [Install Haikei Skills in your coding assistant](/skills/).

- [Claude Code](/quickstart/claude-code)
- [Codex](/quickstart/codex)
- [OpenCode](/quickstart/opencode)
- [Pi](/quickstart/pi)
- [Open WebUI](/quickstart/open-webui)
- [Cursor](/quickstart/cursor), skills only

If you are building your own agent, see [Build on the Agentware SDK](/kei/reference/agentware-sdk).

## Check it worked

Run `kei doctor`. The runtime service, heartbeat, hook and policy bundle lines should start with `PASS`.

Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).
