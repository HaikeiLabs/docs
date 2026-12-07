---
title: Connect this machine
description: "Install the kei CLI and the kei-proxy runtime on the machine that runs your agent, and deliver its runtime credential safely."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 2
---

# Connect this machine

Install the `kei` CLI and bundled `kei-proxy` runtime on the machine that will run your agent. An organization owner or admin must create a runtime installation and provide its credential through your approved secret store.

```sh
curl -fsSL https://haikeilabs.com/install.sh | sh -s -- -d "$HOME/.local/bin"
export PATH="$HOME/.local/bin:$PATH"
kei --version
```

Sign in to the CLI as an organization owner or admin, then configure and check the runtime:

```sh
kei login
kei setup
kei runtime bootstrap
```

`kei login` uses your administrator account. `kei setup` configures the runtime credential; do not put that credential in an agent prompt, source control, shell history, or command argument. If you are not an owner or admin, ask one to complete the installation setup.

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
| Setup | `kei setup` saves one credential in `~/.config/kei.yaml` | Each agent has its own installation, credential, and `kei-proxy` |
| Kei sees | One installation for everything on the machine | One installation per agent |
| Rotating or revoking | Affects everything that uses it | Affects one agent |
| Choose it when | One person runs their own tools on their own machine | Agents need separate audit records or revocation, run unattended, or run in their own container or host |

Start with the shared credential on your own workstation.

Agentware's [`pi-sdk-runtime` example](https://github.com/HaikeiLabs/agentware/tree/main/examples/typescript/pi-sdk-runtime) needs the runtime credential too. It reads the one `kei setup` saved in `~/.config/kei.yaml` and keeps it in its own process memory. The [Pi adapter](/kei/connect-your-harness/harness-setup#pi) works differently: by default Pi calls `kei-proxy` over a local socket and never holds the credential.

### Store it safely {#store-the-credential}

Kei shows the credential once. Send it straight to where the runtime reads it. The console shows the control-plane URL next to the credential. For the shared setup, pipe it into `kei setup`, which writes `~/.config/kei.yaml` readable only by you:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> \
  | kei setup --control-plane-url <CONTROL_PLANE_URL>
```

For a separate credential, pipe it into your secret manager or an owner-only file outside any repository.

> **Warning:** Never put the credential in a chat, an agent prompt, git, a command argument, or Pi's environment. Anyone who has it can call Kei as that installation.

### Keep it out of an OpenShell sandbox {#openshell}

If your agent runs in an [OpenShell](https://github.com/ai-openshell/openshell) sandbox, the real credential can stay outside it. You store the credential in an OpenShell provider. Inside the sandbox, `kei-proxy` has only a placeholder, a piece of text that stands for the credential and is useless to Kei.

```mermaid
flowchart LR
  subgraph S["Sandbox"]
    P["Pi and its tools<br/>no credential, no placeholder"] -->|"local socket"| K["kei-proxy<br/>placeholder only"]
  end
  subgraph O["OpenShell, outside the sandbox"]
    X["OpenShell proxy<br/>swaps in the real credential"]
    V["Provider<br/>real credential"] --> X
  end
  K -->|"request with placeholder"| X
  X -->|"allowed Kei endpoints only"| C["Kei"]
```

1. `kei-proxy` sends its request to Kei with the placeholder in the `Authorization` header.
2. OpenShell checks the request against the sandbox's network policy and the provider's list of endpoints. Only if both allow it does OpenShell replace the placeholder with the real credential.
3. Kei receives the real credential. The sandbox never does.

Two parts of this depend on your setup:

- **Start Pi without the placeholder.** OpenShell sets it in `KEI_RUNTIME_TOKEN`. Pass that variable to `kei-proxy` only, together with `KEI_RUNTIME_TOKEN_SOURCE=openshell`, and start Pi with a clean environment.
- **Let only `kei-proxy` reach Kei.** The swap depends on the endpoint, not on which program sends the request. The network policy must allow no other program in the sandbox to reach the Kei host.

#### What this does not protect

This setup stops the runtime credential from being copied out of the sandbox. It does not make the agent trustworthy:

- **A tricked agent can still use its access.** While the sandbox runs, an agent misled by an email or a web page can ask for anything its policy rules allow. Any process in the sandbox that runs as the same user as `kei-proxy` can ask too. Keep the rules narrow.
- **Tools still receive provider tokens.** A tool that is allowed to call an OAuth connector, such as Gmail, gets a short-lived provider token inside the sandbox. The provider's scopes limit what the token can do, and the network policy limits where the sandbox can send it. Request read-only scopes when reading is enough, and allow only the provider endpoints the tool needs.

### If it leaks {#credential-leaked}

Replace it right away. Rotation stops the old credential immediately, so the runtime is offline until it has the new one:

```sh
kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE> --rotate \
  | <your secret manager's import command>
```

Then restart the runtime with the new value. The installation acts for the person who created its current credential. If someone else rotates it, the installation then acts for them, with their groups and policies. If the runtime can stay offline, `kei bot delete --installation <INSTALLATION_ID> --yes` removes the installation and its credential. The [`kei-credential-rotation` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-credential-rotation) has the full steps.

## Check it worked

The bootstrap command completes successfully and the runtime installation shows a recent heartbeat in Kei. If it does not, see [runtime troubleshooting](/kei/runtime/troubleshooting).

Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).
