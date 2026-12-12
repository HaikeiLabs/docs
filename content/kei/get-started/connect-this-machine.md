---
title: Connect this machine
description: "Connect the machine that runs your agent with kei connect, and keep its runtime credential safe."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 3
---

# Connect this machine

One command connects the machine that runs your agent. An organization owner or admin runs it, after [Install the kei CLI](/kei/get-started/install-the-cli):

```sh
kei login
kei connect claude-code --workspace Default
```

`kei login` opens your browser to approve the sign-in. `kei connect` creates the runtime installation for this machine, saves its credential in `~/.config/kei.yaml` without printing it, checks the runtime, installs the runtime service and syncs your coding agent's settings. For another agent, replace `claude-code` with `codex`, `opencode`, `cursor` or `pi`. If you are not an owner or admin, ask one to approve `kei login`.

## What the runtime credential is {#runtime-credential}

The runtime credential is a token that tells Kei which runtime installation is calling. Think of it as an ID badge: it says who the runtime is, not what it may do. The CLI and console also call it the runtime token or runtime installation token, and `kei-proxy` reads it from `KEI_RUNTIME_TOKEN`.

It is not a signing key, a Google login, or a provider password. It is also not your `kei login` session, which the CLI keeps in your operating system's keychain.

The runtime credential is one of three separate parts that protect a service such as Gmail:

| Part | What it answers | Who creates it | Where it is held |
| ---- | --------------- | -------------- | ---------------- |
| Provider approval | May Kei reach this account? | The account's owner, on the provider's consent page | Kei's identity service. `kei-proxy` keeps a released provider token in memory only |
| Runtime credential | Which installation is calling? | An organization owner or admin | `kei-proxy`, from an owner-only file or your secret manager |
| Policy rule | May this person's agent use this tool? | An organization owner or admin | Kei, which sends the rules to the runtime |

None of them replaces another. A valid runtime credential with no matching policy rule gets no connector data.

### One credential for the machine, or one per agent {#shared-or-separate}

| | Shared | Separate |
| - | ------ | -------- |
| Setup | `kei connect` saves one credential in `~/.config/kei.yaml` | Each agent has its own installation, credential, and `kei-proxy` |
| Kei sees | One installation for everything on the machine | One installation per agent |
| Rotating or revoking | Affects everything that uses it | Affects one agent |
| Choose it when | One person runs their own tools on their own machine | Agents need separate audit records or revocation, run unattended, or run in their own container or host |

Start with the shared credential on your own workstation.

Agentware's [`pi-sdk-runtime` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) needs the runtime credential too. It reads the one `kei connect` saved in `~/.config/kei.yaml` and keeps it in its own process memory. The [Pi adapter](/kei/connect-your-harness/harness-setup#pi) works differently: by default Pi calls `kei-proxy` over a local socket and never holds the credential.

### Store it safely {#store-the-credential}

For the shared setup there is nothing to store: `kei connect` writes the credential to `~/.config/kei.yaml`, readable only by you, and never shows it.

For a separate credential, create the installation in the console under **Agents → Add Agent**. Kei shows the credential once, with the control-plane URL next to it. Send it straight to your secret manager or to an owner-only file outside any repository.

> **Warning:** Never put the credential in a chat, an agent prompt, git, a command argument, or Pi's environment. Anyone who has it can call Kei as that installation.

### If it leaks, or you need to replace it {#credential-leaked}

Replace a leaked credential right away. Rotation stops the old credential immediately, so the runtime is offline until it has the new one. Running `kei connect` again does not replace it: on a connected machine it keeps the saved credential.

On your own machine, find the installation ID with `kei bot status`, then write the new credential to `~/.config/kei.yaml` and restart the runtime service. This is the one step that still uses `kei setup`:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | kei setup --control-plane-url https://app.haikeilabs.com
kei runtime service uninstall
kei runtime service install
```

For a deployed runtime, pipe the new credential into your secret manager instead, then restart the runtime:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | <your secret manager's import command>
```

The installation acts for the person who created its current credential. If someone else rotates it, the installation then acts for them, with their groups and policies. If the runtime can stay offline, `kei bot delete --installation <INSTALLATION_ID> --yes` removes the installation and its credential. The [`kei-credential-rotation` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-credential-rotation) has the full steps.

## Check it worked

`kei connect` ends with `Connected claude-code to Kei.` Run `kei doctor`: the runtime service and heartbeat lines start with `PASS`. If they don't, see [runtime troubleshooting](/kei/runtime/troubleshooting).

Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).
