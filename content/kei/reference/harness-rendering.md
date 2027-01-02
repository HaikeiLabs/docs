---
title: How policies render into coding agents
description: "How Kei turns a policy bundle into native permission settings for Claude Code, Codex, and OpenCode."
type: reference
product: kei
nav_group: How Kei works
nav_order: 60
---

# How policies render into coding agents

Kei translates the policy bundle into native permissions for each connected coding agent. The translation depends on the coding agent type and the target kind of each policy.

## Find your agent {#find-your-agent}

- [Desktop agent permissions](/kei/reference/desktop-agent-permissions) {#desktop-harness-rendering}: settings for [Claude Code](/kei/reference/desktop-agent-permissions#claude-code) {#claude-code}, [Codex](/kei/reference/desktop-agent-permissions#codex) {#codex} and [OpenCode](/kei/reference/desktop-agent-permissions#opencode) {#opencode}
- [SDK (Agentware)](/kei/reference/agentware-policy-checks) {#sdk-agentware-rendering}, [connectors](/kei/reference/agentware-policy-checks#sdk-agentware-and-connectors) {#sdk-agentware-and-connectors} and [MCP tools](/kei/reference/agentware-policy-checks#mcp-tools) {#mcp-tools}: a check on each call

## Which policies apply {#which-policies-apply}

- [Policies a desktop agent receives](/kei/reference/policies-a-desktop-agent-receives) {#which-policies-render-into-which-harness}{#desktop-harnesses-claude-code-codex-opencode}, and what happens when [a policy is skipped](/kei/reference/policies-a-desktop-agent-receives#skipped-deny-behavior) {#skipped-deny-behavior}
- [Block files and folders](/kei/policies/block-file-paths#limits): what each coding agent does with a `path:` policy
- [Sources a desktop agent matches](/kei/reference/sources-a-desktop-agent-matches) {#per-harness-source-matching-behavior}

## Pi

Pi uses its own package and a local-socket adapter. Kei renders policy into Pi-specific configuration through the adapter. See [Pi setup](/kei/connect-your-harness/harness-setup#pi).

## Open WebUI

Open WebUI uses its own container image and tool packs. Kei renders policy through the Open WebUI integration. See [Open WebUI with Kei](/kei/connect-your-harness/openwebui).

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Policy file syntax](/kei/reference/policy-file-syntax) — source and target pattern reference
- [How Kei applies policies to coding agents](/kei/reference/how-it-works) — architecture overview
- [Connect your coding agent](/kei/get-started/bring-your-agent) — coding agent setup
