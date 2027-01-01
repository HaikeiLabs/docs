---
title: Fix sync and hooks
description: "Fix an empty agent list and Kei hooks that stay inactive after a sync."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 13
nav_parent: kei/get-started/troubleshooting
---

# Fix sync and hooks

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). To see what a sync changes, read [Sync command policies](/kei/connect-your-harness/sync-command-policies).

## `kei harness list` is empty after a sync {#empty-list}

This is expected for Claude Code, Codex and OpenCode. They are sessions of the runtime installation, and `kei harness sync` configures them. Run `kei doctor` and look for `PASS  harness <kind>: Kei hook installed`.

Only agents you built with the SDK appear in the list. Register one yourself:

```sh
kei harness add --kind custom --installation <installation-id> --agent <agent-id>
```

## Hooks are not active after `kei harness sync` {#hooks-not-active}

The sync installs the hook files, but a running agent session keeps the configuration it started with. Close the session and start a new one after the sync.

In Codex, you also approve the hooks yourself, as below.

## Approve the Kei hooks in Codex {#approve-codex-hooks}

Open a new Codex session, run `/hooks` and approve the Kei hooks. Codex asks before it runs new hooks, and Kei does not approve them for you.

Until you do, Kei's hooks do not run in Codex, so your calls are missing from the audit log. Your allow and deny rules for commands still apply: Codex reads them from a separate file.

To check, run the sync again:

```sh
kei harness sync --harness codex
```

The warning that the Kei hooks "are not trusted yet" should be gone. The reminder to run `/hooks` always prints, and `kei doctor` shows `PASS` once the hooks are installed, approved or not.
