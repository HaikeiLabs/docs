---
title: Keep the runtime credential safe
description: "What the Kei runtime credential is, when each agent needs its own, where to store it, and how to replace one that leaks."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 4
---

# Keep the runtime credential safe

On your own machine, `kei connect` creates the runtime credential and saves it for you. Read this page when you run several agents, deploy a runtime, or need to replace a credential.

## What the runtime credential is {#runtime-credential}

The runtime credential is a token that tells Kei which runtime installation is calling. Think of it as an ID badge: it says who the runtime is, not what it may do. The CLI and console also call it the runtime token or runtime installation token, and `kei-proxy` reads it from `KEI_RUNTIME_TOKEN`.

It is not a signing key, a Google login, or a provider password. It is also not your `kei login` session, which the CLI keeps in your operating system's keychain.

## What else protects a service

Three separate parts protect a service such as Gmail. None replaces another:

- **Provider approval: may Kei reach this account?** The account's owner gives it on the provider's consent page. Kei's identity service holds it.
- **Runtime credential: which installation is calling?** An organization owner or admin creates it. `kei-proxy` reads it from an owner-only file or your secret manager.
- **Policy rule: may this person's agent use this tool?** An organization owner or admin writes it. Kei holds it and sends the rules to the runtime.

`kei-proxy` keeps a released provider token in memory only. A valid runtime credential with no matching policy rule gets no connector data.

## One credential, or one per agent {#shared-or-separate}

| | Shared | Separate |
| - | ------ | -------- |
| Setup | `kei connect` saves one credential in `~/.config/kei.yaml` | Each agent has its own installation, credential, and `kei-proxy` |
| Kei sees | One installation for everything on the machine | One installation per agent |
| Rotating affects | Everything that uses it | One agent |

### Which one to choose

- **Shared:** one person runs their own tools on their own machine. Start here on your own workstation.
- **Separate:** agents need separate audit records or revocation, or run unattended or on their own host or container.

### Which programs read it

Agentware's [`pi-sdk-runtime` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) reads the shared credential and keeps it in its own process memory. The [Pi adapter](/kei/connect-your-harness/harness-setup#pi) works differently: by default Pi calls `kei-proxy` over a local socket and never holds the credential.

## Store it safely {#store-the-credential}

For the shared setup there is nothing to store: `kei connect` writes the credential to `~/.config/kei.yaml`, readable only by you, and never shows it.

For a separate credential, create the installation in the console under **Agents → Add Agent**. Kei shows the credential once, with the control-plane URL next to it. Send it straight to your secret manager or to an owner-only file outside any repository.

> **Warning:** Never put the credential in a chat, an agent prompt, git, a command argument, or Pi's environment. Anyone who has it can call Kei as that installation.

## If it leaks, or you need to replace it {#credential-leaked}

Replace a leaked credential right away. Rotation stops the old credential immediately, so the runtime is offline until it has the new one. Running `kei connect` again does not replace it: on a connected machine it keeps the saved credential.

The installation acts for the person who created its current credential. If someone else rotates it, the installation then acts for them, with their groups and policies.

### On your own machine

Find the installation ID with `kei bot status`, then write the new credential to `~/.config/kei.yaml` and restart the runtime service. This is the one step that still uses `kei setup`:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | kei setup --control-plane-url https://app.haikeilabs.com
kei runtime service uninstall
kei runtime service install
```

### On a deployed runtime

Pipe the new credential into your secret manager, then restart the runtime:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | <your secret manager's import command>
```

If the runtime can stay offline, `kei bot delete --installation <INSTALLATION_ID> --yes` removes the installation and its credential. The [`kei-credential-rotation` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-credential-rotation) has the full steps.

## Check it worked

Run `kei doctor`. The runtime service and heartbeat lines start with `PASS`. If they don't, see [Troubleshoot setup](/kei/get-started/troubleshooting).
