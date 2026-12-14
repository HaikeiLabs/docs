---
title: If the deny doesn't happen
description: "Fix a coding agent that asks instead of refusing, has no new rules, or gets the wrong decision from a Kei policy."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 206
---

# If the deny doesn't happen

Use this when the last step of your quickstart from [Connect your coding agent](/kei/get-started/bring-your-agent) does not go as described.

## The denied call is not denied

- **The agent asks instead of refusing.** The deny is missing from its settings. Run `kei harness sync --check`. A policy that does not apply to the person this machine runs as is skipped. See [Skipped-deny behavior](/kei/reference/harness-rendering#skipped-deny-behavior).
- **OpenCode has no new rules.** Kei writes rules to `~/.config/opencode/opencode.json`, not to a project-level `opencode.json` or an `opencode.jsonc`. If one of those is your only OpenCode config, create the global file with `{}` in it and run `kei harness sync` again.

## A call gets the wrong decision

- **You are not sure the policy matches.** Run `kei policy test --as autogroup:member --workspace Default "shell:git push --force"`. `Decision: no_match` means the target or the workspace is wrong.
- **Every command is denied.** The policy bundle may have expired. `kei doctor` shows its state.
- **A call is denied that should run.** Check the selected workspace, the person's groups and the policy.
- **Nothing shows up in Audit Logs.** Records upload through the runtime service. Run `kei runtime service status`.

For setup problems, see [Troubleshoot setup](/kei/get-started/troubleshooting).
