---
title: Set up your coding agent
description: "Connect Claude Code, Codex, OpenCode or Pi to Kei with kei connect, keep the runtime online, and sync command policies."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 10
nav_title: Set up agent settings and sync
---

# Set up your coding agent

`kei connect` connects a coding agent on your machine to Kei. Other setups: [Open WebUI](/kei/connect-your-harness/openwebui), [an agent you build](/agentware/build/runtime-setup), or [a deployed service](/kei/runtime/tenant-runtime).

## Before you start

[Install the kei CLI](/kei/get-started/install-the-cli). An owner or admin approves `kei login`.

## Connect it {#set-up-your-harness}

Run `kei login`, then your agent's command. `--workspace` is optional.

| Coding agent | Command |
| --- | --- |
| [Claude Code](/quickstart/claude-code) {#claude-code} | `kei connect claude-code --workspace Default` |
| [Codex](/quickstart/codex) {#codex} | `kei connect codex --workspace Default` |
| [OpenCode](/quickstart/opencode) {#opencode} | `kei connect opencode --workspace Default` |
| [Pi](/kei/connect-your-harness/connect-pi) {#pi}, then its adapter | `kei connect pi --workspace Default` |

You confirm, then it saves a runtime credential in `~/.config/kei.yaml`, installs a [service that sends heartbeats](/kei/connect-your-harness/keep-your-runtime-online) and syncs your policies. If it stops, run it again. To add another agent, run its command too.

**Codex only:** open a new Codex session, run `/hooks` and [approve the Kei hooks](/kei/get-started/fix-sync-and-hooks#approve-codex-hooks). Until you do, they do not run, and your calls are missing from the audit log.

## Check it worked

It ends with a line such as `Connected claude-code to Kei.` Run `kei doctor`: each line should start with `PASS`.

- Console: [check your connection](/kei/connect-your-harness/check-your-connection), or [fix a runtime that is not ready](/kei/connect-your-harness/fix-a-not-ready-runtime) {#if-you-see-not-ready}
- Policies: [how they apply](/kei/connect-your-harness/how-command-policies-apply) {#run-your-own-harness-with-kei-permissions}{#how-it-works}, [where Kei writes them](/kei/connect-your-harness/where-policies-are-written), [sync them](/kei/connect-your-harness/sync-command-policies), [use only Kei's](/kei/connect-your-harness/sync-command-policies#use-kei-as-the-only-permission-source) {#use-kei-as-the-only-permission-source}, [limits](/kei/connect-your-harness/sync-command-policies#known-limitations) {#known-limitations-as-of-2026-10-07}
- Runtime: [keep it online](/kei/connect-your-harness/keep-your-runtime-online) {#keep-your-runtime-online}, or [register an agent you built](/kei/connect-your-harness/register-an-agent) {#when-to-use-kei-harness-add}
- Bugs: [report one](/kei/connect-your-harness/report-a-bug) {#report-a-bug-from-your-harness}{#send-a-report}{#claude-code-1}{#codex-1}{#opencode-1}, and see [what a report sends](/kei/connect-your-harness/what-a-bug-report-sends) {#what-happens}
