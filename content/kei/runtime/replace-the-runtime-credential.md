---
title: Replace the runtime credential
description: "Replace a Kei runtime credential that leaked or belongs to the wrong workspace, then check that the runtime is back online."
type: read-and-use
product: kei
nav_group: Runtime
nav_order: 62
nav_parent: kei/runtime/runtime-credential
---

# Replace the runtime credential

Replace a leaked credential right away. For what it is and how to store it, see [Keep the runtime credential safe](/kei/runtime/runtime-credential). Rotation stops the old credential immediately, so the runtime is offline until it has the new one. Running `kei connect` again does not replace it: on a connected machine it keeps the saved credential. The installation acts for the person who created its current credential. If someone else rotates it, the installation then acts for them, with their groups and policies.

## On your own machine

Find the ID with `kei bot status`, write the new credential to `~/.config/kei.yaml` and restart the runtime service. This step uses `kei setup`:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | kei setup --control-plane-url https://app.haikeilabs.com
kei runtime service uninstall
kei runtime service install
```

## On a deployed runtime

Pipe the new credential into your secret manager, then restart the runtime:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | <your secret manager's import command>
```

If the runtime can stay offline, `kei bot delete --installation <INSTALLATION_ID> --yes` removes the installation and its credential. The [`kei-credential-rotation` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-credential-rotation) has the full steps.

## Check it worked

Run `kei doctor`. The runtime service and heartbeat lines start with `PASS`. If they don't, see [Troubleshoot setup](/kei/get-started/troubleshooting).
