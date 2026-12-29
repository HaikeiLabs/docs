---
title: Installer options
description: "Install the kei CLI to another folder, pin a version, install only the runtime, or uninstall."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 11
nav_parent: kei/get-started/install-the-cli
---

# Installer options

These options are for the one command on [Install the kei CLI](/kei/get-started/install-the-cli).

## Choose a folder

The installer checks the download's checksum, then puts both programs in `/usr/local/bin`, or in `~/.local/bin` if it can't write to `/usr/local/bin`. On a Mac with no `/usr/local/bin` folder it stops with `mkdir: /usr/local/bin: Permission denied`. Choose a folder you own instead:

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash -s -- -d "$HOME/.local/bin"
export PATH="$HOME/.local/bin:$PATH"
```

Add the `export` line to `~/.zshrc` or `~/.bashrc` to keep it.

## All options

Add options after `bash -s --`, as in the example above.

| Option | What it does |
| --- | --- |
| `-d DIR` | Installs to `DIR` |
| `-v VERSION` | Installs one version, such as `-v 0.7.2` |
| `--proxy-only` | Installs only the runtime, for a container or server |
| `--uninstall` | Removes the files the installer added. Use the same `-d DIR` you installed with |

## Update

To update later, run `kei upgrade`. It needs `gpg` to check the release signature.
