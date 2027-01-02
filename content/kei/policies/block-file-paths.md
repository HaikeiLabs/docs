---
title: Block files and folders
description: "Stop a group's coding agents from reading or changing a file or folder, check that it works, and know the limits."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 67
nav_parent: kei/policies/govern-harness-commands
---

# Block files and folders

<!-- TODO(version): replace "a kei release newer than 0.14.3" with the first release that writes path denies for Claude Code. Do not publish this page before that release. -->

Part of [Govern coding agent commands](/kei/policies/govern-harness-commands). For Claude Code, you need a kei release newer than 0.14.3. Older versions do not write these rules.

## 1. Deny the path

```sh
kei policy create --workspace my-workspace --group developers --deny 'path:~/.ssh/**'
kei policy create --workspace my-workspace --group developers --deny 'path:**/*.env'
```

Start the target with `/`, `~/` or `**`. `path:*.env` starts with none of them, so Claude Code does not get it. A blocked folder covers everything below it.

## 2. Sync and check

On each person's machine, run `kei harness sync`, then:

1. Look for `not enforceable in Claude Code:` in the output. It names each policy that was not written. Claude Code never gets a `path:` allow.
2. In `~/.claude/settings.json`, each path has a `Read` and an `Edit` rule under `deny`.
3. Start a new session and ask the agent to read a dummy `test.env`. It is refused.

`kei policy test` needs the policy's exact target. A real file path shows no match.

## Know the limits {#limits}

- **Programs and MCP servers:** Claude Code blocks its file tools and the file commands it recognizes, such as `cat`. A Python script or an MCP server can still open the file.
- **Codex:** not written, and sync reports it. Codex [enforces only `shell:`](/kei/policies/codex-policy-limits).
- **OpenCode:** written under `external_directory`, which covers only paths outside your project.
- **Cursor:** sync writes none of your Kei policies while a `path:` policy applies to you.

These rules alone do not fully protect a secret file. Also turn on [Claude Code's sandbox](https://code.claude.com/docs/en/sandboxing) and deny the file there, to limit the programs it starts.
