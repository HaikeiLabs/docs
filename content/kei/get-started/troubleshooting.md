---
title: Troubleshoot setup
description: "Fix the most common problems in Kei setup, on your machine or in a runtime container. Find your symptom, its cause, and the fix."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 13
---

# Troubleshoot setup

Start with `kei doctor`. Then find the symptom you see:

- [Install and sign in](#install-and-sign-in): the installer, `kei login`, and the runtime token
- [Sync and hooks](#sync-and-hooks): `kei harness sync` and `kei harness list`
- [Console setup](#console-setup): the setup wizard, groups, and policies
- [Runtime and sessions](#runtime-and-sessions): heartbeats, missing sessions, and model readiness
- [Runtime container](#runtime-container): a `kei-proxy` container that does not start

For other problems, see [CLI sign-in errors](/kei/reference/cli#sign-in-troubleshooting), [connector secrets that stay pending](/kei/runtime/secret-manager#troubleshooting), or [Why was this denied?](/kei/policies/why-was-this-denied) For how policies sync to each agent and the current limits, see [How command policies apply](/kei/connect-your-harness/harness-setup#run-your-own-harness-with-kei-permissions). You can also ask in the [Haikei Discord community](https://discord.gg/g6QaTYWXDa), or [report a bug from your terminal](/kei/connect-your-harness/harness-setup#report-a-bug-from-your-harness).

## Install and sign in

### The installer stops with "Permission denied" {#install-sh-fails-with-permission-denied-writing-to-usr-local-bin}

```text
mkdir: /usr/local/bin: Permission denied
```

The installer tries `/usr/local/bin` first. That folder does not exist on this Mac, and creating it needs administrator rights. Install to a folder you own: [Install the kei CLI](/kei/get-started/install-the-cli) has the command.

### `kei runtime bootstrap` cannot open `kei.yaml` {#kei-runtime-bootstrap-fails-read-config-open-config-kei-yaml}

```text
read config: open /Users/<user>/.config/kei.yaml: no such file or directory
```

This machine is not connected to Kei yet. `kei connect` creates the installation, writes the config file and runs bootstrap for you:

```sh
kei login
kei connect claude-code --workspace <workspace-name>
```

### You are asked for a runtime token {#kei-setup-prompts-runtime-installation-token-and-you-do-not-know-where-to-find-it}

A prompt asks for a `Runtime installation token:` because you are following the older manual setup. Stop it with Ctrl+C, then run `kei login` and `kei connect`, which never show you the token.

For a server or container, create the installation in the console under **Agents → Add Agent**. It shows the credential once; put it in your secret manager. See [Keep the runtime credential safe](/kei/runtime/runtime-credential).

> **Warning:** Never paste a runtime token into a chat prompt, source control, or a command argument that appears in shell history.

### Sign-in on a phone fails with "invalid OAuth state" {#sign-in-on-a-phone-fails-with-invalid-oauth-state}

The sign-in left one browser context and came back in another, so the state cookie was missing. A provider app, in-app browser, private mode, tracking prevention, reload or second tab can cause it.

1. Close all Haikei tabs, then open the sign-in page in one normal tab of the phone's default browser.
2. Finish the provider screens in that tab without going back or reloading. Decline the provider app prompt if one appears.
3. Open the CLI activation link in the same tab.

### Sign-in still fails

On a remote machine, `kei login --no-browser` prints a URL and a code to approve on any device. If sign-in keeps failing, report it without a transcript:

```sh
kei feedback --description "Sign-in on a phone fails with invalid OAuth state"
```

### The control-plane URL shows 404 in a browser {#opening-the-control-plane-url-in-a-browser-shows-404}

This is expected. The control-plane URL, such as `https://runtime.haikeilabs.com`, is an API that `kei-proxy` calls, not a web app. Open the console at `https://app.haikeilabs.com`, or the URL your organization uses.

## Sync and hooks

### `kei harness list` is empty after a sync {#harness-list-is-empty-after-sync}

This is expected for Claude Code, Codex and OpenCode. They are sessions of the runtime installation, and `kei harness sync` configures them. Run `kei doctor` and look for `PASS  harness <kind>: Kei hook installed`.

Only agents you built with the SDK appear in the list. Register one yourself:

```sh
kei harness add --kind custom --installation <installation-id> --agent <agent-id>
```

### Hooks are not active after `kei harness sync` {#hooks-are-not-active-after-running-kei-harness-sync}

The sync installs the hook files, but a running agent session keeps the configuration it started with. Close the session and start a new one after the sync.

## Console setup

### A setup step does not tick

Each step checks a condition on the control plane, in order. The machine must be [connected](/kei/get-started/bring-your-agent) before the agent appears. Finish the steps in the listed order and refresh the page after each one.

### "No group grant reaches this agent yet" {#no-group-grant-reaches-this-agent-yet}

Step 5 ("Give a group access") needs an enabled allow policy whose subject is a group that **you**, the agent's user, belong to. An individual agent ID does not count. Check your groups:

```sh
kei groups list --workspace <workspace-name>
```

Then open **Policies** and create or edit an allow policy. If you are in `Engineering`, set its **Subject** to `group:Engineering`, and make sure the policy is enabled.

### "Something went wrong" when a policy's subject is "Agent" {#policies-page-shows-something-went-wrong-after-changing-the-subject-to-agent}

The console could not evaluate a policy whose subject was an individual agent ID. This was fixed on 2026-10-20, so refresh the page first. If you still see the error, add the agent's user to a group and use the group as the subject:

```sh
kei groups create --name "My Agent Users" --workspace <workspace-name>
```

## Runtime and sessions

### Sessions do not appear in the console

The machine is connected, but `kei doctor` reports `WARN` for the heartbeat with `no heartbeat time recorded`. Active sessions need a working heartbeat and hooks.

```sh
kei doctor
kei runtime service status
```

### Read the runtime logs

Read `kei-runtime.log` and `kei-proxy-serve.log` in your Logs directory:

- **`401`:** the installation credential is not accepted. Run `kei login`, then `kei bot status --installation <installation-id>`.
- **`kei runtime heartbeat` is refused:** another `kei-proxy` process owns the runtime state directory. Run only one. `kei-proxy serve` already reports heartbeats.
- **`flush returned status 400`:** the audit collector could not upload its records, and its spool keeps growing.

Restart the coding agent session afterward. Sessions appear once the heartbeat and hook checks show `PASS`.

### An installation is not connected {#runtime-heartbeat-and-audit-health}

The **Runtime heartbeat and audit health** panel shows one state for each installation:

| State | What it means | What to do |
| --- | --- | --- |
| **Connected** | The runtime sent a heartbeat recently | Nothing |
| **Unknown** | The runtime stopped sending heartbeats, for example because its container stopped | Restart it and confirm that `kei-proxy runtime heartbeat` is running. On a workstation, see [Keep your runtime online](/kei/connect-your-harness/harness-setup#keep-your-runtime-online) |
| **Never seen** | No heartbeat has arrived yet | Finish `kei-proxy runtime bootstrap` on the host |
| **Suspended** | The installation is disabled or revoked | |

### Health tiles show "Unavailable"

The fleet freshness, active-installation, and aggregator-lag tiles show **Unavailable** because those metrics are not yet published. **Runtime liveness metrics are unavailable** means the request for the panel itself failed.

### An agent or its model is not ready {#agent-and-model-readiness}

**Agent and model: N ready** counts agents that have finished initialization and have their default policies. Only ready agents can authorize calls or resolve a model profile. If one is not counted, reconcile it and confirm it has an active [model profile](/kei/runtime/model-profiles). The profile reaches the runtime through `kei-proxy`; the agent does not hold provider keys.

After the first heartbeat, the runtime also checks the model profile against its provider. A connected runtime can still have an unreachable provider, a rejected credential, a rate limit, or an unexpected response. The Connect step shows the result. If it is not ready, check the provider credential in your secret store and the installation logs.

## Runtime container

For the normal installation steps, see [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

### "Certificate signed by unknown authority" {#tls-certificate-signed-by-unknown-authority}

`kei-proxy runtime bootstrap` fails, so the agent or server that should start after it never starts:

```text
tls: failed to verify certificate: x509: certificate signed by unknown authority
```

### Install the CA bundle

`node:22-slim` and other Debian `*-slim` images do not include `ca-certificates`, and `kei-proxy` checks server certificates against the system CA bundle. Install it in the **final** stage of the Dockerfile, where `kei-proxy` runs. An earlier build stage does not help:

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
```

`kei-proxy` 0.1.10 and later falls back to built-in root certificates. Install the package anyway: custom or enterprise CAs, such as a TLS-inspecting proxy's, are only trusted through the system store.

### Check the container fix {#verify}

1. Rebuild the image and check that the CA bundle is in it. The command prints the file path:

   ```sh
   docker run --rm --entrypoint ls <image> /etc/ssl/certs/ca-certificates.crt
   ```

2. Start the container. Bootstrap should finish without the `x509` error.
3. In the console, open **Agents**, then **Installations** for the agent. The installation should show status `active` and a recent heartbeat.
