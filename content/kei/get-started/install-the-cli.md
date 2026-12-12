---
title: Install the kei CLI
description: "Install the kei CLI and the Kei runtime on macOS or Linux with one command, then check that both work."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 1
validated: 2026-12-11
validated_with: kei v0.7.2
---

# Install the kei CLI

Run this on the machine where your agent runs, on macOS or Linux:

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash
```

It installs two programs: `kei`, the CLI, and `kei-proxy`, the Kei runtime. The installer checks the download's checksum, then puts both in `/usr/local/bin`, or in `~/.local/bin` if it can't write to `/usr/local/bin`.

> **Warning:** On a Mac with no `/usr/local/bin` folder, the installer stops with `mkdir: /usr/local/bin: Permission denied`. Choose a folder you own instead:

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash -s -- -d "$HOME/.local/bin"
export PATH="$HOME/.local/bin:$PATH"
```

Add the `export` line to `~/.zshrc` or `~/.bashrc` to keep it.

## Check it worked

```sh
kei --version
kei-proxy --version
```

`kei --version` prints `kei 0.7.2` or later. If it prints kubectl output, your shell has an alias called `kei`: run `unalias kei` and try again.

## What is what

| Name | What it is |
| --- | --- |
| **Kei** | The platform: policies, groups and the audit log for your agents. |
| **The runtime** | `kei-proxy`, the binary you distribute to wherever your agents run. It holds your policies and decides the tool calls sent to it. |
| **The kei CLI** | Kei in your terminal: sign in, connect agents, manage policies. |
| **Agentware** | Open-source tools for building your own agent. |

## Installer options

Add options after `bash -s --`, as in the `-d` example above.

| Option | What it does |
| --- | --- |
| `-d DIR` | Installs to `DIR` |
| `-v VERSION` | Installs one version, such as `-v 0.7.2` |
| `--proxy-only` | Installs only the runtime, for a container or server |
| `--uninstall` | Removes the files the installer added. Use the same `-d DIR` you installed with |

To update later, run `kei upgrade`. It needs `gpg` to check the release signature.

## Next

Sign in with `kei login`, then connect your agent with `kei connect claude-code`. The [Kei quickstart](/kei/get-started/bring-your-agent) goes from here to one allowed and one denied call.
