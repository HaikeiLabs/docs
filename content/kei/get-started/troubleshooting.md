---
title: Troubleshoot setup
description: "Fix the most common problems in Kei setup. Each entry gives the symptom, the cause, and the fix."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 12
---

# Troubleshoot setup

This page lists the most common issues encountered during the Kei setup journey. Each entry shows the symptom, the root cause, and the fix. Entries are in alphabetical order by symptom.

If your issue is not listed here, try the [runtime container troubleshooting](/kei/runtime/troubleshooting), [CLI sign-in troubleshooting](/kei/reference/cli#sign-in-troubleshooting), or ask in the [Haikei Discord community](https://discord.gg/g6QaTYWXDa).

## A setup step does not tick

**Symptom:** In the console setup wizard, a step shows no checkmark after you complete it.

**Cause:** Each step checks a specific condition on the control plane. The wizard checks conditions in order and may not update until you complete the prerequisite step. The machine must be connected to the runtime before the agent appears.

**Fix:** Complete the steps in the listed order — [connect the machine](/kei/get-started/connect-this-machine) first, then the agent and group steps. Refresh the page after each step.

---

## `kei harness list` is empty after sync {#harness-list-is-empty-after-sync}

**Symptom:** After running `kei harness sync`, `kei harness list` shows no entries.

**Cause:** Desktop coding agents (Claude Code, Codex, OpenCode) are sessions of the runtime installation and are configured by `kei harness sync`. They do not need `kei harness add` and are not listed by `kei harness list`. Only agents you built with the SDK appear there.

**Fix:** For desktop coding agents, confirm the hooks are installed:

```sh
kei doctor
```

Look for `PASS  harness <kind>: Kei hook installed` in the output. Register an agent you built yourself explicitly:

```sh
kei harness add --kind custom --installation <installation-id> --agent <agent-id>
```

---

## Hooks are not active after running `kei harness sync`

**Symptom:** The agent's audit or permission hooks do not fire, or a restarted coding agent uses the old configuration.

**Cause:** `kei harness sync` installs the hook files, but the running agent session loaded its configuration before the sync completed. The agent does not reload hooks mid-session.

**Fix:** Restart the coding agent session after `kei harness sync` completes:

```sh
kei harness sync
# Then close and restart your agent session
```

When the agent starts again, it picks up the new hooks.

---

## `install.sh` fails with "Permission denied" writing to `/usr/local/bin`

**Symptom:** The installer exits with a permission error:

```text
mkdir: /usr/local/bin: Permission denied
```

**Cause:** The installer tries `/usr/local/bin` first. That folder does not exist on this Mac, and creating it needs administrator rights.

**Fix:** Install to a folder you own. [Install the kei CLI](/kei/get-started/install-the-cli) has the command.

---

## `kei runtime --help` shows "unknown command"

**Symptom:** Running `kei runtime --help` prints an error:

```text
unknown runtime command "--help"
```

**Cause:** The `runtime` subcommand does not accept `--help` directly. This is by design — `runtime` is a command group that delegates to its subcommands (`bootstrap`, `heartbeat`, `service`).

**Fix:** Use the top-level help to see runtime subcommands:

```sh
kei help runtime
```

For help on a specific runtime subcommand, use:

```sh
kei runtime bootstrap --help
kei runtime heartbeat --help
kei runtime service --help
```

---

## `kei runtime bootstrap` fails: "read config: open ~/.config/kei.yaml"

**Symptom:** Bootstrap exits with a file-not-found error:

```text
read config: open /Users/<user>/.config/kei.yaml: no such file or directory
```

**Cause:** This machine is not connected to Kei yet, so the config file does not exist.

**Fix:** Connect it. `kei connect` creates the installation, writes the config file and runs bootstrap for you:

```sh
kei login
kei connect claude-code --workspace <workspace-name>
```

---

## You are asked for a runtime token and do not know where to find it {#kei-setup-prompts-runtime-installation-token-and-you-do-not-know-where-to-find-it}

**Symptom:** A prompt asks for a `Runtime installation token:` and you do not have one.

**Cause:** You are following the older manual setup. With `kei connect` you never see or type the runtime token.

**Fix:** Stop the prompt with Ctrl+C, then run `kei login` and `kei connect` as above. For a server or container, create the installation in the console under **Agents → Add Agent**, which shows the credential once, and put it in your secret manager. See [What the runtime credential is](/kei/get-started/connect-this-machine#runtime-credential).

> **Warning:** Never paste a runtime token into a chat prompt, source control, or command argument that appears in shell history.

---

## "No group grant reaches this agent yet"

**Symptom:** In the console setup wizard, step 5 ("Give a group access") shows this message and does not tick.

```text
No group grant reaches this agent yet
```

**Cause:** The workspace has no enabled allow policy whose subject is a group that **you** (the agent's user) are a member of. The policy must use group membership, not an individual agent ID.

**Fix:** Open **Policies** in the console and create or edit an allow policy whose **Subject** is set to a group that **you** belong to. For example, if you are in `Engineering`, set the subject to `group:Engineering`. Make sure the policy is enabled.

Check your group membership:

```sh
kei groups list --workspace <workspace-name>
```

---

## Opening the control-plane URL in a browser shows 404

**Symptom:** Navigating to the control-plane URL (for example, `https://runtime.haikeilabs.com`) in a browser returns `404 Not Found` or you land on a page that does not look like a web app.

**Cause:** The control-plane URL is an API endpoint, not a web application. It serves API requests from the `kei-proxy` runtime. The web console is at a different URL (`https://app.haikeilabs.com` or the URL your organization uses).

**Fix:** This is expected behavior. The control-plane URL is the API base URL that `kei-proxy` communicates with. Use the web console URL — `https://app.haikeilabs.com` — in your browser for the admin interface.

If you meant to open the console and see a 404, verify you are using the correct URL for your organization.

---

## Policies page shows "Something went wrong" after changing the subject to "Agent"

**Symptom:** In the console Policies page, setting the policy subject to `Agent` and saving produces a "Something went wrong" error message.

**Cause:** The console could not evaluate a policy whose subject was an individual agent ID. This was fixed in a deployment on 2026-10-20.

**Fix:** Refresh the console page. If you still see the error, use groups as the policy subject instead of `Agent`. Create or select a group, add the agent's user to it, and set the policy subject to that group.

```sh
# Create a group for the agent's users
kei groups create --name "My Agent Users" --workspace <workspace-name>

# Confirm the group exists
kei groups list --workspace <workspace-name> --json
```

If the problem persists after refreshing, report it in the [Haikei Discord community](https://discord.gg/g6QaTYWXDa).

---

## Sessions do not appear in the console

**Symptom:** The machine is connected, but no sessions show up in the console. `kei doctor` reports a `WARN` for the heartbeat check with `no heartbeat time recorded`.

**Cause:** Active sessions need a working heartbeat and hooks — the `PASS` lines in `kei doctor`. The runtime heartbeat did not reach the control plane. Typical causes seen in the logs: the runtime identity request returned `401` because the installation credential is not accepted, or `kei runtime heartbeat` is refused because another `kei-proxy` process owns the runtime state directory (`kei-proxy serve` already reports heartbeats, so run only that one). The audit collector can also log `flush returned status 400` and keep a growing spool.

**Fix:** Run `kei doctor` and `kei runtime service status`:

```sh
kei doctor
kei runtime service status
```

Check the `kei-runtime.log` and `kei-proxy-serve.log` files in your Logs directory for the heartbeat error, and make sure only one process owns the runtime state directory. If the log shows `401`, sign in again and check the installation:

```sh
kei login
kei bot status --installation <installation-id>
```

Restart the coding agent session after fixing. Sessions appear once `kei doctor` reports `PASS` for the heartbeat and hook checks.

---

## Sign-in on a phone fails with invalid OAuth state

**Symptom:** Signing in on a phone fails with an `invalid OAuth state` error.

**Cause:** The sign-in began in one browser context and the callback returned in another, so the state cookie was missing. This happens when the provider app takes over the flow, in an in-app browser or private mode, when cross-site tracking prevention blocks the cookie, or when the page is reloaded or opened in a second tab.

**Fix:** Close all Haikei tabs, then use one normal tab in the phone's default browser. Open the sign-in page, finish the provider screens in that same tab without going back or reloading, and decline the provider app prompt if one appears. Then open the CLI activation link in the same tab.

For a remote machine, use `--no-browser`, which prints a URL and a code to open on any device and approve:

```sh
kei login --no-browser
```

If sign-in keeps failing after this, submit a bug report:

```sh
kei feedback --description "Sign-in on a phone fails with invalid OAuth state"
```

Descriptions only — do not attach transcripts unless asked.
