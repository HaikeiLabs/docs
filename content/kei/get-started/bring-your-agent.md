---
seo_title: "Connect your coding agent to Kei"
title: Connect your coding agent
description: "Pick your coding agent and connect it to Kei. Each quickstart ends with one allowed and one denied call."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 20
---

# Connect your coding agent

Kei checks the tool calls your [coding agent](/kei/reference/glossary#harness) makes. Allow `kubectl get`. Never allow `git push --force`. Pick the agent you use:

- [Claude Code](/quickstart/claude-code)
- [Codex](/quickstart/codex)
- [OpenCode](/quickstart/opencode)
- [Pi in a sandbox](/quickstart/pi-in-sandbox)
- [Open WebUI](/quickstart/open-webui)

Moving off Claude Code or Claude Desktop? [Move your setup off Claude](/quickstart/de-claude).

[Installing skills](/skills/) {#what-setup-does-not-do} alone does not connect an agent.

Building your own agent? Start with [Agentware](/agentware/build/overview).

## Before you start

- [Install the kei CLI](/kei/get-started/install-the-cli) on the machine that runs your agent.
- An organization owner or admin approves `kei login`. One machine needs one setup, even with several coding agents.

## The runtime credential {#runtime-credential}

`kei connect` saves a credential for this machine in `~/.config/kei.yaml` without showing it. It says which installation is calling, not what it may do. If it leaks, or you run several agents, see [Keep the runtime credential safe](/kei/runtime/runtime-credential). Never put it in a chat, an agent prompt, git or a command argument.

## Next steps

- [See what `kei connect` does](/kei/connect-your-harness/harness-setup#set-up-your-harness) {#connect} and [check it worked](/kei/connect-your-harness/harness-setup#check-it-worked) {#check-it-worked}.
- [Test a tool or a connector](/kei/get-started/test-a-tool-or-connector) {#prove-access}, or [check a decision without making the call](/kei/get-started/test-a-tool-or-connector#check-a-decision-without-making-the-call) {#check-a-decision-without-making-the-call}.
- [Fix a deny that doesn't happen](/kei/get-started/fix-a-missing-deny) {#if-the-deny-doesnt-happen}, or [a wrong decision](/kei/get-started/fix-a-missing-deny#a-call-gets-the-wrong-decision) {#a-call-gets-the-wrong-decision}.
- [Roll out Kei to your company](/kei/guides/roll-out-kei), [set policies by group](/kei/policies/groups-and-autogroups), or [give one person access that ends](/kei/policies/time-bound-access). See [how it works](/kei/reference/how-it-works).
