---
title: Test an allow and a deny
description: "Add two policies to Claude Code, Codex or OpenCode, then see one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 202
---

# Test an allow and a deny

Do this after you connect [Claude Code](/quickstart/claude-code), [Codex](/quickstart/codex) or [OpenCode](/quickstart/opencode). You finish with one allowed and one denied call in your audit log.

## Add two policies

Allow `kubectl get`, deny `git push --force`, then write both into your agent's own settings:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
kei harness sync
```

`autogroup:member` is everyone in your organization. Kei writes both policies to:

- **Claude Code:** `~/.claude/settings.json`. Kei leaves your own entries alone.
- **Codex:** `~/.codex/rules/kei.rules`, with the deny as `forbidden`.
- **OpenCode:** `~/.config/opencode/opencode.json`.

## Run one allowed and one denied call

Start a new session of your agent in an empty Git repository with no remote, so nothing can be pushed. Ask for each call:

1. **Allowed:** `Run kubectl get pods.` It runs without asking you, even if `kubectl` cannot reach a cluster.
2. **Denied:** `Run git push --force.` Your agent refuses, and the command never runs.

Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com) to see both calls. Not what you saw? See [If the deny doesn't happen](/kei/get-started/fix-a-missing-deny).

Next: [Roll out Kei to your company](/guides/roll-out-kei/).
