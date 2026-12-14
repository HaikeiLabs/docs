---
title: Where Kei writes your policies
description: "The settings file Kei edits for Claude Code, Codex and OpenCode, and the hooks it installs to report tool calls."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 222
---

# Where Kei writes your policies

When you [set up your coding agent](/kei/connect-your-harness/harness-setup) or run `kei harness sync`, Kei writes the bundle's matched permits and denies to that agent's settings.

- **Claude Code:** `~/.claude/settings.json`, in `permissions.allow` and `permissions.deny`.
- **Codex:** `~/.codex/rules/kei.rules`; deny policies render as `prefix_rule(..., decision="forbidden")`. Only `shell:` command policies are enforceable in Codex; `skill:`, `path:`, and tool policies are not rendered.
- **OpenCode:** the `permission` block in `opencode.json`, resolved from the `OPENCODE_CONFIG` environment variable, falling back to `XDG_CONFIG_HOME` (default `~/.config/opencode/`).

Start a new session afterward so the agent loads them.

## Hooks that report tool calls {#hooks}

Kei also installs `PreToolUse` and `PostToolUse` hooks for reporting tool calls to the audit pipeline. The hooks always exit with code `0`; they only report and never decide or block a call. The coding agent's native permission settings determine the native decision.

For who decides when no policy matches, see [How command policies apply](/kei/connect-your-harness/how-command-policies-apply).
