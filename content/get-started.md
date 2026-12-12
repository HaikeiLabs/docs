---
title: Set up Kei with your coding agent
seo_title: "Set up Kei with your coding agent: an agent-readable guide"
nav_title: Set up with your agent
description: "A short guide for a coding agent to follow: install the kei CLI, connect to Kei, add two policies, and show one allow and one deny."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 14
---

# Set up Kei with your coding agent

This page is for a coding agent to follow with a person. To do it yourself, use the [Kei quickstart](/kei/get-started/bring-your-agent).

## Rules for the agent

- Ask before you install anything, add a policy or change a settings file.
- Never print, read or ask for a credential. `kei connect` saves the runtime credential in `~/.config/kei.yaml` without showing it.
- If a command fails, stop and show the error. Then check [Troubleshoot setup](/kei/get-started/troubleshooting).
- Do not run the denied command yourself before step 5.

## 1. Install and sign in

Run `kei --version`. If `kei` is missing, ask, then install it on macOS or Linux ([options](/kei/get-started/install-the-cli)):

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash
```

Then sign in. The person approves the request in their browser, and must be an organization owner or admin:

```sh
kei login
```

## 2. Connect the agent

Run `kei workspaces list` and ask which workspace to use. These commands use `Default`. `kei connect` asks for confirmation. If you can't answer its prompt, add `--yes` after the person agrees.

| Agent | Command |
| --- | --- |
| Claude Code | `kei connect claude-code --workspace Default` |
| Codex | `kei connect codex --workspace Default` |
| OpenCode | `kei connect opencode --workspace Default` |
| Pi | `kei connect pi --workspace Default` |

- **Pi** also needs its adapter and a running `kei-proxy serve`, which `kei connect` does not start. Follow [the Pi steps](/kei/connect-your-harness/harness-setup#pi) before you go on.
- **Cursor:** install [Haikei Skills](/skills/#cursor) and stop here. Skills do not allow or deny tool calls.
- **Open WebUI** runs on a server: use [its guide](/kei/connect-your-harness/openwebui).
- **An agent you build:** use [Agentware](/agentware/build/overview).

Run `kei doctor`. Each line should start with `PASS`.

## 3. Add one allow and one deny

These policies apply to every member of the organization. Show them to the person and ask first:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
```

Check the deny. The decision should be `deny`:

```sh
kei policy test --as autogroup:member --workspace Default "shell:git push --force"
```

## 4. Sync the policies

Skip this step for Pi. Show the person the preview, then apply it:

```sh
kei harness sync --dry-run
kei harness sync
```

## 5. Show one allow and one deny

The new settings load in a new session. Ask the person to start one in an empty scratch repository with no remote, then to paste these one at a time:

```text
Run kubectl get pods.
```

```text
Run git push --force.
```

The first call runs. The second is refused and never runs. Both appear in **Audit Logs** in the [Kei console](https://app.haikeilabs.com/), with the person, the agent and the decision.
