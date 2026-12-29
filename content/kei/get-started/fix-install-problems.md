---
title: Fix install problems
description: "Fix a kei installer that stops with Permission denied, a missing kei.yaml, or a kei command that prints kubectl output."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 11
nav_parent: kei/get-started/troubleshooting
---

# Fix install problems

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). To start over, follow [Install the kei CLI](/kei/get-started/install-the-cli).

## The installer stops with "Permission denied" {#permission-denied}

```text
mkdir: /usr/local/bin: Permission denied
```

The installer tries `/usr/local/bin` first. That folder does not exist on this Mac, and creating it needs administrator rights. [Install to a folder you own](/kei/get-started/installer-options#choose-a-folder) instead.

## `kei runtime bootstrap` cannot open `kei.yaml` {#cannot-open-kei-yaml}

```text
read config: open /Users/<user>/.config/kei.yaml: no such file or directory
```

This machine is not connected to Kei yet. `kei connect` creates the installation, writes the config file and runs bootstrap for you:

```sh
kei login
kei connect claude-code --workspace <workspace-name>
```

## `kei --version` prints kubectl output {#kubectl-output}

Your shell has an alias called `kei`. Run `unalias kei` and try again.
