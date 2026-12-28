---
title: Where Kei writes your policies
description: "The settings file Kei edits for Claude Code, Codex and OpenCode, and the hooks it installs to report tool calls."
type: read-and-use
product: kei
nav_group: Manage agents
nav_order: 12
nav_parent: kei/connect-your-harness/harness-setup
---

# Where Kei writes your policies

When you [set up your coding agent](/kei/connect-your-harness/harness-setup) or run `kei harness sync`, Kei writes the bundle's matched permits and denies to that agent's settings.

- **Claude Code:** `~/.claude/settings.json`, in `permissions.allow` and `permissions.deny`.
- **Codex:** `~/.codex/rules/kei.rules`; deny policies render as `prefix_rule(..., decision="forbidden")`. Only `shell:` command policies are enforceable in Codex; `skill:`, `path:`, and tool policies are not rendered.
- **OpenCode:** the `permission` block in one config file. See [which file](#opencode-config).

Start a new session afterward so the agent loads them.

## Which OpenCode config Kei edits {#opencode-config}

If `OPENCODE_CONFIG` names a file, Kei edits that file. Otherwise it edits the first of these that exists, as `opencode.json` or `opencode.jsonc`:

1. `$XDG_CONFIG_HOME/opencode/`, when that variable is set
2. `~/.config/opencode/`
3. your project: the current folder, then each parent up to the Git root

If none exists, Kei creates `opencode.json` in your user config folder. Before kei 0.8.1, a project config or an `opencode.jsonc` got no rules: run `kei upgrade`.

## Hooks that report tool calls {#hooks}

Kei also installs `PreToolUse` and `PostToolUse` hooks for reporting tool calls to the audit pipeline. The hooks always exit with code `0`; they only report and never decide or block a call. The coding agent's native permission settings determine the native decision.

For who decides when no policy matches, see [How command policies apply](/kei/connect-your-harness/how-command-policies-apply).
