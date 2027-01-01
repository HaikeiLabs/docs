---
title: Set up Kei with your coding agent
seo_title: "Set up Kei with your coding agent"
nav_title: Let your agent set it up
description: "A short guide for a coding agent to follow: install the kei CLI, connect to Kei, add two policies, and show one allow and one deny."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 40
---

# Set up Kei with your coding agent

This page is for a coding agent to follow with a person. To do it yourself, [pick a quickstart](/kei/get-started/bring-your-agent).

## Rules for the agent

- Ask before you install anything, add a policy or change a settings file.
- Never print, read or ask for a credential. `kei connect` saves the runtime credential in `~/.config/kei.yaml` without showing it.
- If a command fails, stop and show the error. Then check [Troubleshoot setup](/kei/get-started/troubleshooting).

## 1. Create an account, install and sign in {#1-install-and-sign-in}

No Kei account? The person signs in to the [Kei console](https://app.haikeilabs.com) and names an organization they then own, with a workspace called `Default`. In a team, an owner invites them.

Run `kei --version`. If `kei` is missing, ask, then install it on macOS or Linux ([options](/kei/get-started/install-the-cli)):

```sh
curl -fsSL https://haikeilabs.com/install.sh | bash
```

Then run `kei login`. An organization owner or admin approves it in their browser.

## 2. Connect the agent

Run `kei workspaces list` and ask which workspace to use. These commands use `Default`. Run `kei connect claude-code --workspace Default`, or replace `claude-code` with `codex`, `opencode` or `pi`. It asks for confirmation. If you can't answer its prompt, add `--yes` after the person agrees.

- **Codex:** ask the person to open a new session, run `/hooks` and approve the Kei hooks. Kei does not approve them, and they do not run until then. [Check it worked](/kei/get-started/fix-sync-and-hooks#approve-codex-hooks).
- **Pi** also needs its adapter and a running `kei-proxy serve`. Follow [the Pi steps](/kei/connect-your-harness/connect-pi) first.
- **Open WebUI** has [its own quickstart](/quickstart/open-webui). For an agent you build, use [Agentware](/agentware/build/overview).

Run `kei doctor`: each line should start with `PASS`. Then read https://docs.haikeilabs.com/kei/get-started/add-policies-with-your-agent.md and follow it: [add two policies](/kei/get-started/add-policies-with-your-agent#3-add-one-allow-and-one-deny) {#3-add-one-allow-and-one-deny}, [sync them](/kei/get-started/add-policies-with-your-agent#4-sync-the-policies) {#4-sync-the-policies}, and [show both calls](/kei/get-started/add-policies-with-your-agent#5-show-one-allow-and-one-deny) {#5-show-one-allow-and-one-deny}.
