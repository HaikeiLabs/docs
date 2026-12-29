---
title: "Reference: kei CLI"
description: "Reference for the kei CLI: commands for signing in and administering Kei runtime installations, plus sign-in troubleshooting."
type: reference
product: kei
nav_group: Reference
nav_order: 20
---

# Reference: kei CLI

The `kei` CLI is for people administering Kei runtime installations. [Install it](/kei/get-started/install-the-cli), then use `kei help` or a command's `--help` output to see what your version supports.

| Task | Command |
| --- | --- |
| Sign in as an organization owner or admin | `kei login` |
| List, create, or switch workspaces | `kei workspaces list` / `kei workspaces create --name NAME` / `kei workspaces use NAME` |
| List or create groups in a workspace | `kei groups list --workspace WORKSPACE` / `kei groups create --name NAME --workspace WORKSPACE` |
| List or create, update, or resolve users | `kei users list` / `kei users create --email EMAIL` / `kei users update USER` / `kei users resolve --email EMAIL` |
| List, get, create, delete, or test workspace policies | `kei policy list|get|create|delete|test --workspace WORKSPACE` |
| Manage workspace connectors | `kei connectors create|test|list|get|connect|reconnect|delete --workspace WORKSPACE` |
| List connector templates or manage connector tool manifests | `kei connectors templates` / `kei connectors manifests list|show|approve --workspace WORKSPACE` |
| Inspect runtime installations | `kei bot status --installation INSTALLATION_ID` |
| Set up this machine and connect a coding agent | `kei connect AGENT --workspace WORKSPACE`, where `AGENT` is `claude-code`, `codex`, `opencode`, `cursor` or `pi` |
| Check the local runtime, hooks and policy bundle | `kei doctor` |
| Check the installation and send a heartbeat | `kei runtime bootstrap` |
| Preview or apply policies in your coding agent's settings | `kei harness sync --dry-run` / `kei harness sync` |
| Show the CLI version | `kei --version` |

See also [sign-in errors](/kei/reference/cli-sign-in-errors) {#sign-in-troubleshooting}, [how to upgrade](/kei/reference/cli-scope-and-upgrades#upgrade-the-cli) {#upgrade-the-cli}, and [which workspace a command uses](/kei/reference/cli-scope-and-upgrades#which-workspace-a-command-uses).
