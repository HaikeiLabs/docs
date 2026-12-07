---
title: Connect a harness to an agent
description: "Connect Claude Code, Codex, OpenCode, Pi, Open WebUI, or an Agentware agent to Kei, and install Haikei Skills in your coding agent."
type: read-and-use
product: kei
nav_group: Make and maintain
nav_order: 1
---
# Connect a harness to an agent

Choose the agent or harness you already use, then follow the setup prompt above to connect it to Kei. Kei supports Claude Code, Codex, OpenCode, Pi, Open WebUI, and SDK (Agentware) integrations. This onboarding flow configures an existing harness and can help install the public Haikei Skills. Installing skills and integrating an agent through the SDK are separate tasks.

For the full browser sequence, including workspace, connector, and policy setup, see [Getting Started: Web Onboarding](/kei/get-started/sign-in). For SDK (Agentware) integrations, see [Build on the Agentware SDK](https://github.com/HaikeiLabs/agentware/tree/main/docs/getting-started).

Installing skills provides coding-agent guidance; it does not deploy a harness. For a local workstation/headless workflow, use `kei setup` and `kei runtime bootstrap` in [CLI authentication and runtime setup](/kei/get-started/connect-this-machine). For a deployed service or SDK (Agentware) integration, configure the customer-owned runtime and secret store using [Tenant-side runtime](/kei/runtime/tenant-runtime).

Use the integration documented for your harness to route tool operations through your tenant-side connector runtime. SDK (Agentware) integrations use `KeiProxyEvaluator`; Pi uses the `kei-lime-pi` extension and local runtime socket; Open WebUI uses its own image and tool packs. The runtime evaluates policy and performs the connector operations Kei allows in your environment. See [how the connector runtime enforces policy](/kei/runtime/tenant-runtime). Keep provider credentials and customer data in your tenant environment.

Create and connect agents from **Agents → Add Agent**. The wizard names the agent, assigns an active workspace model profile, creates its runtime installation, and reveals the installation credential once. Use the Connect step for workstation or deployed-service instructions. After setup, manage installation credentials, status, and logs from **Agents → Runtime installations**. The production control-plane URL is `https://app.haikeilabs.com`.

For the getting-started overview, see [Connect your harness](/kei/get-started/sign-in#5-connect-your-harness). For workstation commands, see [CLI authentication and runtime setup](/kei/get-started/connect-this-machine). For a deployed service, see [Tenant-side runtime](/kei/runtime/tenant-runtime). If the installation does not receive a heartbeat, follow [runtime heartbeat troubleshooting](/kei/runtime/troubleshooting#runtime-heartbeat-and-audit-health).

## Set up your harness

Creating a runtime installation with `kei bot init` requires an organization owner or admin. If you do not have that role, ask an admin to create the installation in **Agents → Add Agent**. Each machine has one runtime installation, and each desktop harness (Claude Code, Codex, or OpenCode, interactive or headless) runs as a session of that installation. There is no per-harness setup in the console.

For Claude Code, Codex, and OpenCode, run the installer in a terminal on the machine where that harness is installed. The script installs the Haikei Skills and syncs the current policy bundle. `kei harness sync` detects these desktop harnesses; they do not need `kei harness add`. Pi uses a separate extension package and setup flow below. Do not paste a runtime credential into a harness config.

After upgrading `kei-cli` to 0.1.17, run `kei runtime service install` again so the service restarts on the new `kei-proxy`. Then run `kei harness sync`. Harness tool calls will appear in Audit Logs with the harness kind and session.

### When to use `kei harness add`

Each machine has one runtime installation. Claude Code, Codex, and OpenCode are sessions of that installation; `kei harness sync` detects and configures them, so they do not need registration. `kei harness add` is only for an SDK (Agentware) integration (kind `custom`) that you want listed on an installation.

Do not use `kei harness add` for Claude Code, Codex, or OpenCode on your workstation. Preview what sync will change, then apply it with `kei-cli` 0.1.17 or later:

```sh
kei harness sync --dry-run                 # review changes for every harness detected locally
kei harness sync                           # apply
kei harness sync --harness claude_code     # or sync just one harness
```

Do not add a second editor on the same machine or create another installation for it. It becomes another session automatically.

Use `kei harness add` for an SDK (Agentware) integration running on this installation:

```sh
kei harness add --kind custom                         # kei-cli 0.1.18+: use ~/.config/kei.yaml and the default agent
kei harness add --kind custom --agent <AGENT_UUID>    # attach to a specific agent assigned to the installation
kei harness list --installation <INSTALLATION_UUID>
```

On `kei-cli` 0.1.17 and earlier, specify the installation and agent explicitly:

```sh
kei harness add --installation <INSTALLATION_UUID> --kind custom --agent <AGENT_UUID>
```

With `kei-cli` 0.1.18 or later, the installation is resolved from the runtime config and the agent defaults to the installation's default agent, which you can set with `kei bot agents add --default`. The SDK harness authorizes each protected call with `kei-proxy authorize` through Agentware's `KeiProxyEvaluator`. Calls that match no policy are denied.

If `kei harness add` reports `ALREADY_EXISTS`, that agent already has a harness on the installation. For a desktop harness, use `kei harness sync`; for another SDK (Agentware) integration, pass `--agent` with a different agent assigned to the installation. If it reports `no default agent found`, set one or pass `--agent`:

```sh
kei bot agents add --installation <INSTALLATION_UUID> --agent <AGENT_UUID> --default
```

For how Kei policies affect command permissions, what remains under your harness's control, and how to diagnose a bad sync, see [Run your own harness with Kei permissions](#harness-permissions).

See [How it works](/kei/reference/how-it-works) for how Kei distributes policies to your chosen harness and records audit events.

### Claude Code

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash -s -- -d ~/.local/bin
```

The installer installs `kei` in `~/.local/bin`. Then run [`setup-claude-code.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/setup-claude-code.sh). To check the result, run [`verify.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/verify.sh).

Expected CLI output includes `Logged in to Kei for organization …`, a bootstrap JSON response with `"status":"active"` and `"binding_status":"verified"`, and sync exit code `0`.

![Runtime installation active with verified binding in Agents → Runtime installations](/assets/images/harness-setup/runtime-installation-active.png)

### Codex

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash -s -- -d ~/.local/bin
```

The installer installs `kei` in `~/.local/bin`. Then run [`setup-codex.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/setup-codex.sh). To check the result, run [`verify.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/verify.sh).

Expected CLI output includes `Logged in to Kei for organization …`, a bootstrap JSON response with `"status":"active"` and `"binding_status":"verified"`, and sync exit code `0`.

### OpenCode

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash -s -- -d ~/.local/bin
```

The installer installs `kei` in `~/.local/bin`. Then run [`setup-opencode.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/setup-opencode.sh). To check the result, run [`verify.sh`](https://github.com/HaikeiLabs/skills/blob/main/skills/kei-harness-setup/scripts/verify.sh).

Expected CLI output includes `Logged in to Kei for organization …`, a bootstrap JSON response with `"status":"active"` and `"binding_status":"verified"`, and sync exit code `0`.

![Diagnostics showing a recent heartbeat, active and synced policy bundle, and configured runtime credential](/assets/images/harness-setup/diagnostics-healthy.png)

### Pi

Install the skills and the Pi adapter on the same machine as the `kei-proxy` runtime:

```sh
pi install git:github.com/HaikeiLabs/skills

( set -e
  version=0.1.4
  dir="$HOME/.local/share/kei-lime-pi/$version"
  file="haikeilabs-kei-lime-pi-$version.tgz"
  url="https://kei-cli-releases.s3.us-east-1.amazonaws.com/kei-lime-pi/$version"
  mkdir -p "$dir"
  cd "$dir"
  curl -fsSLO "$url/$file"
  curl -fsSLO "$url/$file.sha256"
  shasum -a 256 -c "$file.sha256"
  tar -xzf "$file" --strip-components=1
  pi install "$dir" )

pi list
```

The adapter is a release download, and the commands check its checksum before installing it. Pi loads the adapter from that folder, so keep the folder.

Use `pi install -l` for either package to keep it in the current project's `.pi/settings.json`; otherwise Pi installs it in user settings. For the adapter, run `pi install -l "$HOME/.local/share/kei-lime-pi/<VERSION>"` from the project folder instead of the last command in the parentheses. Restart Pi or run `/reload`. Review extensions before installing: they execute with the user's full system permissions.

Pair Pi with a local runtime using [CLI authentication and runtime setup](/kei/get-started/connect-this-machine). The unmatched behavior requires `kei-proxy` 0.3.7 or later with the owner-only Unix socket enabled. To update the adapter, run `pi remove "$HOME/.local/share/kei-lime-pi/<OLD_VERSION>"`, then run the install commands with the new version; `pi update` does not update it. Pi calls the local runtime through that socket.

The adapter gates Pi's built-in `read`, `write`, `edit`, and `bash` calls. Kei permits and denies are enforced. When no Kei policy matches a built-in call, the extension defers to Pi's own native decision, the same way Claude Code, Codex, and OpenCode fall back to their own permissions. Explicit denies, unsupported shell syntax, and unreachable or malformed runtime responses still block. The adapter has no tool that calls Kei connectors; to use one, see [Use a per-user connector from Pi](#pi-connector). It does not currently implement `web_search` or `search_wiki` in Pi. For those tools, a Pi-side executor and matching runtime registration are required. See the public [`kei-pi-setup` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-pi-setup) for Pi-specific troubleshooting and verification.

#### Use a per-user connector from Pi {#pi-connector}

With a per-user connector, such as Gmail, each person approves access to their own account. Pi reaches it through a command-line tool that you write with [Agentware](/agentware/getting-started/overview) and that Pi runs with `bash`. The tool asks `kei-proxy` for a decision and the provider credential. Pi gets only the tool's output.

You need the organization owner or admin role, `kei-proxy` on the machine that runs Pi, and a tool with a [tool manifest](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-v3.md). These steps give the agent its own installation; see [One credential for the machine, or one per agent](/kei/get-started/connect-this-machine#shared-or-separate).

The same person must do steps 1 and 2. The installation acts for whoever created its current credential, and it can use only that person's connected account.

1. Sign in, then create the connector and connect your account, as described in [OAuth connectors (per-user)](/kei/connectors/grant-a-connector#oauth-per-user):

   ```sh
   kei login
   kei connectors create --provider gmail --name <CONNECTOR_NAME> --account-model per_user --workspace <WORKSPACE>
   kei connectors connect <CONNECTOR_ID> --workspace <WORKSPACE>
   ```

2. Create the installation, then write its credential straight into an owner-only file outside any repository:

   ```sh
   kei bot init --platform cli --name <INSTALLATION_NAME> --agent <AGENT_ID> --workspace <WORKSPACE>

   ( umask 077
     mkdir -p "$HOME/.config/kei-agents/<AGENT_NAME>"
     { printf 'KEI_RUNTIME_TOKEN='
       kei bot credential --installation <INSTALLATION_ID> --workspace <WORKSPACE>
     } > "$HOME/.config/kei-agents/<AGENT_NAME>/proxy.env" )
   ```

3. Register the tool and start `kei-proxy`. The parentheses keep the credential out of the shell you start Pi from:

   ```sh
   ( dir="$HOME/.config/kei-agents/<AGENT_NAME>"
     set -a
     . "$dir/proxy.env"
     KEI_RUNTIME_CONTROL_PLANE_URL=<CONTROL_PLANE_URL>
     KEI_RUNTIME_SOCKET_PATH="$dir/kei.sock"
     KEI_RUNTIME_STATE_DIR="$dir/state"
     KEI_PROXY_LISTEN_ADDR=127.0.0.1:<FREE_PORT>
     KEI_CREDENTIAL_RELEASE=identity
     set +a
     KEI_TOOL_MANIFEST=<PATH_TO_TOOL_MANIFEST> kei-proxy runtime bootstrap &&
       exec kei-proxy serve )
   ```

   Read the bootstrap output. It can succeed even when the tool was not registered; a line that starts with `runtime bootstrap: tool manifest:` or `runtime bootstrap: tool sync:` means registration failed. `KEI_CREDENTIAL_RELEASE=identity` lets `kei-proxy` hand connector credentials to tools. The separate socket, state directory, and port keep this `kei-proxy` apart from any other on the machine.

4. In another terminal, start Pi with the same socket path and without the credential:

   ```sh
   KEI_RUNTIME_SOCKET_PATH="$HOME/.config/kei-agents/<AGENT_NAME>/kei.sock" pi
   ```

5. Give yourself access to the tool. Create a group, add the person who did steps 1 and 2, and permit the tool by name. Name the connector too:

   ```sh
   kei groups create --name <GROUP_NAME> --workspace <WORKSPACE>
   kei users resolve --email <YOUR_EMAIL>
   kei groups members add <GROUP_ID> <USER_ID> --workspace <WORKSPACE>
   kei policy create --workspace <WORKSPACE> --group <GROUP_NAME> --allow tool:<TOOL_NAME> --connector <CONNECTOR_ID>
   ```

   `groups members add` takes the group ID that `groups create` prints and the user ID that `users resolve` prints. `<TOOL_NAME>` is the tool's `name` in the manifest. Without the connector, the tool call is allowed but gets no credential; see [Name the connector when you grant a harness tool](/kei/connectors/grant-a-connector#name-the-connector-when-you-grant-a-harness-tool).

Connecting the account and registering the tool grant no access. Only the policy in step 5 does.

### If you see Not ready

Open **Agents → Runtime installations → Diagnostics** and read the policy bundle reason. Use that reason to follow [runtime troubleshooting](/kei/runtime/troubleshooting). A policy bundle must be active and synced before protected calls can proceed.

![Diagnostics showing a not-ready policy bundle and the reason](/assets/images/harness-setup/policy-bundle-not-ready.png)

For connector calls and SDK (Agentware) integrations, requests without a matching policy or connector binding are denied; Claude Code, Codex, OpenCode, and Pi built-in tools fall back to their own permissions when no policy matches (see [Run your own harness with Kei permissions](#harness-permissions)). Explicit denies and unsupported Pi calls remain blocked. Open WebUI uses its own integration. Review decisions using redacted audit metadata; credentials, payloads, and results must not appear in logs.

## Keep your runtime online

The Kei runtime service sends heartbeats continuously after you log in. On macOS it runs as the `com.haikeilabs.kei-runtime` LaunchAgent; on Linux it runs as a `systemd --user` unit. The service uses the `RUNTIME` token in `~/.config/kei.yaml`. It does not use your `kei login` CLI token. Because the service runs independently of your harness, it keeps the runtime installation connected even when no harness is running.

Manage the service from a terminal with:

```sh
kei runtime service install
kei runtime service status
kei runtime service uninstall
```

On macOS, service logs are at `~/Library/Logs/kei-runtime.log`.

Installation connectivity and agent activity describe different things. The installation is **Connected**, **Unknown**, or **Never seen** according to its heartbeats. Each harness agent's **Last Activity** is updated by its most recent tool call through the harness hook and audit pipeline. A connected installation can therefore have no recent agent activity.

If an installation is **Unknown**, the service is not running or its heartbeat is stale. Check it with `kei runtime service status`. A **pending** installation has not sent its first heartbeat yet; pending is a runtime status, not an approval step.

![Agents page showing one connected runtime installation and its recent heartbeat](/assets/images/runtime-heartbeat/agents-connected.png)

![Agents page showing the same installation as unknown with a stale heartbeat](/assets/images/runtime-heartbeat/agents-unknown.png)

![Agent card showing Last Activity from a recent harness tool call](/assets/images/runtime-heartbeat/agent-last-activity.png)

![Diagnostics showing Runtime heartbeat connected](/assets/images/runtime-heartbeat/diagnostics-connected.png)

## Run your own harness with Kei permissions

Read [How Kei decides](/kei/reference/how-kei-decides) for policy weights, matching rules, and worked examples.

For Claude Code, Codex, and OpenCode, Kei can write command policies into each harness's native permission settings. The harness makes its own **native decision** (allow, deny, or ask) from those settings. `kei-proxy` does not decide these prebuilt harness command calls.

### How it works

Kei policies can match shell commands (`shell:`), skills (`skill:`), or paths (`path:`). Prebuilt harness rendering resolves workspace-wide and harness-level sources (`*`, `harness:*`, `harness:<kind>`, and `harness:<id>`) plus agent-level sources. `group:`, `user:`, `email:`, and `org:` sources are not rendered into Claude Code, Codex, or OpenCode settings; runtime authorization evaluates identity-based sources for protected connector and custom-harness calls. Kei compiles matching policies into the versioned runtime policy bundle. For how the bundle reaches the runtime, see [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime). Run `kei harness sync` to apply the bundle's matched permits and denies to the registered harness:

- **Claude Code:** `~/.claude/settings.json`, in `permissions.allow` and `permissions.deny`.
- **Codex:** `~/.codex/rules/kei.rules`; deny policies render as `prefix_rule(..., decision="forbidden")`. Only `shell:` command policies are enforceable in Codex; `skill:`, `path:`, and tool policies are not rendered.
- **OpenCode:** the `permission` block in `opencode.json`, resolved from the `OPENCODE_CONFIG` environment variable, falling back to `XDG_CONFIG_HOME` (default `~/.config/opencode/`).

Kei also installs `PreToolUse` and `PostToolUse` hooks for reporting tool calls to the audit pipeline. The hooks always exit with code `0`; they only report and never decide or block a call. The harness's native permission settings determine the native decision.

When no Kei policy matches a command in one of these prebuilt harnesses, the harness makes its own native decision from your existing entries and permission mode, which is usually **ask**.

Pi has no native permission file. Its extension asks the local runtime about each built-in call over the owner-only Unix socket; only an unmatched call defers to Pi's own decision.

SDK (Agentware) integrations do not have these native permission files. Their protected calls are evaluated by `kei-proxy`; a call with no matching policy is denied. Connector calls also go through `kei-proxy` and fail closed when no policy matches.

### Use Kei as the only permission source

Preview changes before writing them:

```sh
kei harness sync --dry-run
```

To make Kei the only source of command permissions, remove your own allow and deny entries from the harness settings, and keep its permission mode at the default **ask**. Kei only edits the entries it manages. For Claude Code, Kei keeps a backup at `~/.claude/settings.json.kei-backup-<timestamp>`.

Run `kei harness sync` manually after each policy change. There is no automatic re-sync today. The runtime reuses the current bundle while policies and harnesses are unchanged (up to 6 hours); after a change, run `kei harness sync` again. `kei-proxy policy show` shows the bundle version and state.

### Known limitations (as of 2026-10-07)

- Sync is still manual. Run `kei harness sync` after each policy change.
- With `kei-cli` 0.1.17 or later, plain `kei harness sync` never adds an OpenCode catch-all permission. It edits an existing OpenCode config; if none exists, it installs only the audit plugin. It also does not write an empty Codex rules file.

## Report a bug from your harness

You can send a bug report directly from your terminal — no need to leave your harness to fill out a form.

> **Report through the Kei console** — The **Report a bug** button in the console header (or sidebar on mobile) sends to the same endpoint.
>
> <img src="/assets/images/report-bug/console-report-bug-dialog.png"
>      alt="Report a bug dialog in the Kei console with a description entered and a screenshot attached"
>      style="border: 1px solid #d0d7de; border-radius: 8px; margin: 12px 0;">

### Prerequisites

`kei` CLI version 0.1.20 or later. Run `kei version` to check. Upgrade with `kei upgrade` or re-run the [installer](/kei/get-started/sign-in#install).

### Send a report

#### Claude Code

```bash
kei feedback --export claude --description "<what went wrong>"
```

Optionally attach a specific session:

```bash
kei feedback --export claude --session <session-id> --description "<what went wrong>"
```

#### Codex

```bash
kei feedback --export codex --description "<what went wrong>"
```

#### OpenCode

```bash
kei feedback --export opencode --description "<what went wrong>"
```

You can also attach a transcript file directly:

```bash
kei feedback --session /path/to/transcript.log --description "<what went wrong>"
```

### What happens

1. Kei finds the transcript for your current working directory (or uses the session or file you specified).
2. Secrets — API tokens, passwords, private keys — are redacted before anything leaves your machine.
3. You see a preview with redaction counts (never the content) and are asked to confirm.

    <img src="/assets/images/report-bug/cli-feedback-preview.png"
         alt="CLI preview of kei feedback --export claude showing the description, evidence file, redaction counts, and the submission confirmation"
         style="border: 1px solid #d0d7de; border-radius: 8px; margin: 12px 0;">
4. Answering `no` cancels the report and nothing is sent.
5. If a Kei runtime token is found in the transcript, the CLI warns about the leak: rotate the credential and tell our team where it came from.

> **Claude Code in the Claude Desktop app** — Works the same way. Plain Claude Desktop (the chat UI) sessions are not yet supported.