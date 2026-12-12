---
seo_title: "Connect your coding agent to Kei"
title: Connect your coding agent
description: "Pick your coding agent and connect it to Kei. Each quickstart ends with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 0
---

# Connect your coding agent

Kei puts guardrails on the tool calls your agent makes. Allow `kubectl get`. Never allow `git push --force`. Pick the agent you use:

- [Claude Code](/quickstart/claude-code)
- [Codex](/quickstart/codex)
- [OpenCode](/quickstart/opencode)
- [Pi](/quickstart/pi), in an OpenShell sandbox
- [Open WebUI](/quickstart/open-webui)
- [Cursor](/quickstart/cursor), skills only

Building your own agent? Start with [Agentware](/agentware/build/overview). One machine needs one setup, even if you use several coding agents on it. If `kei` is not on it yet, [install the kei CLI](/kei/get-started/install-the-cli).

## If the deny doesn't happen

- **The agent asks instead of refusing.** The deny is missing from its settings. Run `kei harness sync --check`. A policy that does not apply to the person this machine runs as is skipped. See [Skipped-deny behavior](/kei/reference/harness-rendering#skipped-deny-behavior).
- **OpenCode has no new rules.** Kei writes to `~/.config/opencode/opencode.json`, not to a project-level `opencode.json`. If that file is missing, create it with `{}` in it and run `kei harness sync` again.
- **Every command is denied.** The policy bundle may have expired. `kei doctor` shows its state. See [Troubleshoot setup](/kei/get-started/troubleshooting).
- **You are not sure the policy matches.** Run `kei policy test --as autogroup:member --workspace Default "shell:git push --force"`. `Decision: no_match` means the target or the workspace is wrong.
- **Nothing shows up in Audit Logs.** Records upload through the runtime service. Run `kei runtime service status`.

## Next steps

- Roll it out: [Roll out Kei to your company](/guides/roll-out-kei/).
- Give a team its own rules: [Groups and autogroups](/kei/policies/groups-and-autogroups).
- Grant one person access that ends: [Time-bound access](/kei/policies/time-bound-access).
- See where a decision is made: [How it works](/kei/reference/how-it-works).
