---
title: Set up your coding agent
description: "Connect Claude Code, Codex, OpenCode, Cursor or Pi to Kei with kei connect, keep the runtime online, and sync command policies."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 9
nav_title: Set up agent settings and sync
---
# Set up your coding agent

One command connects a coding agent on your machine to Kei: `kei connect`. It works for Claude Code, Codex, OpenCode, Cursor and Pi. Two setups are different:

- **Open WebUI** runs on a server from its own image. See [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui).
- **An agent you build** with Agentware sends its tool calls to the runtime itself. See [Set up a local Kei runtime](/agentware/build/runtime-setup), or [Tenant-side runtime](/kei/runtime/tenant-runtime) for a deployed service.

For the whole path, from install to one allowed and one denied call, follow the [Kei quickstart](/kei/get-started/bring-your-agent).

## Before you start

- [Install the kei CLI](/kei/get-started/install-the-cli).
- An organization owner or admin to approve `kei login`.
- The coding agent installed on the same machine, on macOS or Linux.

## Connect it {#set-up-your-harness}

```sh
kei login
kei connect claude-code --workspace Default
```

`kei connect` shows the organization and workspace, asks you to confirm, then:

1. creates the runtime installation for this machine and saves its credential in `~/.config/kei.yaml` without printing it;
2. checks the runtime and sends the first heartbeat;
3. installs the runtime service, so the runtime stays online;
4. syncs your policies into the coding agent's settings.

It ends with `Connected claude-code to Kei.` If it stops part-way, run it again: it keeps the saved credential and continues. Without `--workspace`, it uses your organization's default workspace.

Each machine has one runtime installation. To add a second coding agent, run `kei connect` again with its name; it joins the same installation. Check the result at any time:

```sh
kei doctor
```

### Claude Code

```sh
kei connect claude-code --workspace Default
```

Policies go into `~/.claude/settings.json`. Start a new Claude Code session afterward so it loads them.

![Runtime installation active with verified binding in Agents → Runtime installations](/assets/images/harness-setup/runtime-installation-active.png)

### Codex

```sh
kei connect codex --workspace Default
```

Policies go into `~/.codex/rules/kei.rules`. Start a new Codex session afterward so it loads them.

### OpenCode

```sh
kei connect opencode --workspace Default
```

Policies go into the `permission` block of your `opencode.json`. Start a new OpenCode session afterward so it loads them.

![Diagnostics showing a recent heartbeat, active and synced policy bundle, and configured runtime credential](/assets/images/harness-setup/diagnostics-healthy.png)

### Cursor

```sh
kei connect cursor --workspace Default
```

Policies go into the Cursor CLI's permission settings. If Cursor cannot enforce one of your policies, such as a `skill:` policy, the sync stops and writes nothing.

### Pi

Connect the machine first:

```sh
kei connect pi --workspace Default
```

Then install the skills and the Pi adapter on the same machine:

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

Pi asks the local runtime about each call over an owner-only Unix socket, so `kei-proxy serve` must be running on the machine. `kei connect` does not start it: see [Start the daemon](/agentware/build/runtime-setup#start-the-daemon-and-check-readiness). To update the adapter, run `pi remove "$HOME/.local/share/kei-lime-pi/<OLD_VERSION>"`, then run the install commands with the new version; `pi update` does not update it.

The adapter gates Pi's built-in `read`, `write`, `edit`, and `bash` calls. Kei permits and denies are enforced. When no Kei policy matches a built-in call, the extension defers to Pi's own native decision, the same way Claude Code, Codex, and OpenCode fall back to their own permissions. Explicit denies, unsupported shell syntax, and unreachable or malformed runtime responses still block. The adapter has no tool that calls Kei connectors. It does not currently implement `web_search` or `search_wiki` in Pi. For those tools, a Pi-side executor and matching runtime registration are required. See the public [`kei-pi-setup` skill](https://github.com/HaikeiLabs/skills/tree/main/skills/kei-pi-setup) for Pi-specific troubleshooting and verification.

### If you see Not ready

Open **Agents → Runtime installations → Diagnostics** and read the policy bundle reason. Use that reason to follow [runtime troubleshooting](/kei/get-started/troubleshooting). A policy bundle must be active and synced before protected calls can proceed.

![Diagnostics showing a not-ready policy bundle and the reason](/assets/images/harness-setup/policy-bundle-not-ready.png)

For connector calls and SDK (Agentware) integrations, requests without a matching policy or connector binding are denied; Claude Code, Codex, OpenCode, and Pi built-in tools fall back to their own permissions when no policy matches (see [How command policies apply](#run-your-own-harness-with-kei-permissions)). Explicit denies and unsupported Pi calls remain blocked. Open WebUI uses its own integration. Review decisions using redacted audit metadata; credentials, payloads, and results must not appear in logs.

## Register an agent you built {#when-to-use-kei-harness-add}

`kei harness add` is only for an agent built with the SDK (Agentware) that you want listed on an installation. Claude Code, Codex, OpenCode and Cursor don't need it, and `kei connect pi` runs it for you.

```sh
kei harness add --kind custom                         # this machine's installation and its default agent
kei harness add --kind custom --agent <AGENT_UUID>    # another agent assigned to the installation
kei harness list --installation <INSTALLATION_UUID>
```

The agent sends each protected call to `kei-proxy authorize` through Agentware's `KeiProxyEvaluator`. Calls that match no policy are denied.

If the command reports `ALREADY_EXISTS`, that agent is already registered on the installation; pass `--agent` with a different one. If it reports `no default agent found`, set one or pass `--agent`:

```sh
kei bot agents add --installation <INSTALLATION_UUID> --agent <AGENT_UUID> --default
```

## Keep your runtime online

`kei connect` installs the Kei runtime service, which sends heartbeats continuously after you log in. On macOS it runs as the `com.haikeilabs.kei-runtime` LaunchAgent; on Linux it runs as a `systemd --user` unit. The service uses the `RUNTIME` token in `~/.config/kei.yaml`. It does not use your `kei login` CLI token. Because the service runs independently of your coding agent, it keeps the runtime installation connected even when no coding agent is running.

Manage the service from a terminal with:

```sh
kei runtime service install
kei runtime service status
kei runtime service uninstall
```

On macOS, service logs are at `~/Library/Logs/kei-runtime.log`.

Installation connectivity and agent activity describe different things. The installation is **Connected**, **Unknown**, or **Never seen** according to its heartbeats. Each agent's **Last Activity** is updated by its most recent tool call through the coding agent hook and audit pipeline. A connected installation can therefore have no recent agent activity.

If an installation is **Unknown**, the service is not running or its heartbeat is stale. Check it with `kei runtime service status`. A **pending** installation has not sent its first heartbeat yet; pending is a runtime status, not an approval step.

![Agents page showing one connected runtime installation and its recent heartbeat](/assets/images/runtime-heartbeat/agents-connected.png)

![Agents page showing the same installation as unknown with a stale heartbeat](/assets/images/runtime-heartbeat/agents-unknown.png)

![Agent card showing Last Activity from a recent coding agent tool call](/assets/images/runtime-heartbeat/agent-last-activity.png)

![Diagnostics showing Runtime heartbeat connected](/assets/images/runtime-heartbeat/diagnostics-connected.png)

## How command policies apply {#run-your-own-harness-with-kei-permissions}

Read [How Kei decides](/kei/reference/how-kei-decides) for deny-overrides, matching rules, and worked examples.

For Claude Code, Codex, and OpenCode, Kei can write command policies into each coding agent's native permission settings. The coding agent makes its own **native decision** (allow, deny, or ask) from those settings. `kei-proxy` does not decide these prebuilt coding agent command calls.

### How it works

Kei policies can match shell commands (`shell:`), skills (`skill:`), or paths (`path:`). For these coding agents, Kei resolves workspace-wide and coding-agent sources (`*`, `harness:*`, `harness:<kind>`, and `harness:<id>`) plus agent-level sources. `group:`, `user:`, `email:`, and `org:` sources are not rendered into Claude Code, Codex, or OpenCode settings; runtime authorization evaluates identity-based sources for protected connector and custom-coding agent calls. Kei compiles matching policies into the versioned runtime policy bundle. For how the bundle reaches the runtime, see [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime). Run `kei harness sync` to apply the bundle's matched permits and denies to the registered coding agent:

- **Claude Code:** `~/.claude/settings.json`, in `permissions.allow` and `permissions.deny`.
- **Codex:** `~/.codex/rules/kei.rules`; deny policies render as `prefix_rule(..., decision="forbidden")`. Only `shell:` command policies are enforceable in Codex; `skill:`, `path:`, and tool policies are not rendered.
- **OpenCode:** the `permission` block in `opencode.json`, resolved from the `OPENCODE_CONFIG` environment variable, falling back to `XDG_CONFIG_HOME` (default `~/.config/opencode/`).

Kei also installs `PreToolUse` and `PostToolUse` hooks for reporting tool calls to the audit pipeline. The hooks always exit with code `0`; they only report and never decide or block a call. The coding agent's native permission settings determine the native decision.

When no Kei policy matches a command in one of these prebuilt coding agents, the coding agent makes its own native decision from your existing entries and permission mode, which is usually **ask**.

Pi has no native permission file. Its extension asks the local runtime about each built-in call over the owner-only Unix socket; only an unmatched call defers to Pi's own decision.

SDK (Agentware) integrations do not have these native permission files. Their protected calls are evaluated by `kei-proxy`; a call with no matching policy is denied. Connector calls also go through `kei-proxy` and fail closed when no policy matches.

### Use Kei as the only permission source

Preview changes before writing them:

```sh
kei harness sync --dry-run
```

To make Kei the only source of command permissions, remove your own allow and deny entries from the coding agent settings, and keep its permission mode at the default **ask**. Kei only edits the entries it manages. For Claude Code, Kei keeps a backup at `~/.claude/settings.json.kei-backup-<timestamp>`.

Run `kei harness sync` manually after each policy change. There is no automatic re-sync today. The runtime reuses the current bundle while policies and coding agents are unchanged (up to 6 hours); after a change, run `kei harness sync` again. `kei-proxy policy show` shows the bundle version and state.

### Known limitations (as of 2026-10-07)

- Sync is still manual. Run `kei harness sync` after each policy change.
- Plain `kei harness sync` never adds an OpenCode catch-all permission. It edits your global `opencode.json`, and creates it with the Kei permission block when you have no OpenCode config. It writes no rules to a project-level `opencode.json` or an `opencode.jsonc`. It also does not write an empty Codex rules file.

## Report a bug from your coding agent {#report-a-bug-from-your-harness}

You can send a bug report directly from your terminal — no need to leave your coding agent to fill out a form.

The **Report a bug** button in the Kei console header (or the sidebar on mobile) sends to the same place.

![Report a bug dialog in the Kei console with a description entered and a screenshot attached](/assets/images/report-bug/console-report-bug-dialog.png)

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

    ![CLI preview of kei feedback --export claude showing the description, evidence file, redaction counts, and the submission confirmation](/assets/images/report-bug/cli-feedback-preview.png)
4. Answering `no` cancels the report and nothing is sent.
5. If a Kei runtime token is found in the transcript, the CLI warns about the leak: rotate the credential and tell our team where it came from.

> **Claude Code in the Claude Desktop app** — Works the same way. Plain Claude Desktop (the chat UI) sessions are not yet supported.