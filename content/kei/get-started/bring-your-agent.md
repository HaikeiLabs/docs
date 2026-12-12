---
seo_title: "Connect your coding agent to Kei"
title: Connect your coding agent
description: "Pick your coding agent and connect it to Kei. Each quickstart ends with one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 2
---

# Connect your coding agent

Kei checks the tool calls your [coding agent](/kei/reference/glossary#harness) makes. Allow `kubectl get`. Never allow `git push --force`. Pick the agent you use:

- [Claude Code](/quickstart/claude-code)
- [Codex](/quickstart/codex)
- [OpenCode](/quickstart/opencode)
- [Pi](/quickstart/pi), in an OpenShell sandbox
- [Open WebUI](/quickstart/open-webui)
- [Cursor](/quickstart/cursor), skills only

Building your own agent? Start with [Agentware](/agentware/build/overview).

## Before you start

- [Install the kei CLI](/kei/get-started/install-the-cli) on the machine that runs your agent.
- An organization owner or admin approves `kei login`. If you are not one, ask one.
- One machine needs one setup, even if you use several coding agents on it.

## Connect this machine {#connect}

The Claude Code, Codex and OpenCode quickstarts connect the machine with two commands:

```sh
kei login
kei connect claude-code --workspace Default
```

`kei login` opens your browser to approve the sign-in. `kei connect` creates the runtime installation for this machine, saves its credential, checks the runtime, installs the runtime service and syncs your coding agent's settings. For another agent, replace `claude-code` with `codex`, `opencode`, `cursor` or `pi`.

### What setup does not do

[Installing skills](/skills/) alone does not connect an agent. For what changes in each agent's settings, see [Set up your coding agent](/kei/connect-your-harness/harness-setup).

## Check it worked

`kei connect` ends with a line such as `Connected claude-code to Kei.` Then run:

```sh
kei doctor
```

The runtime service, heartbeat, hook and policy bundle lines should start with `PASS`. Stuck? See [Troubleshoot setup](/kei/get-started/troubleshooting).

## Test an allow and a deny {#prove-access}

The quickstarts use shell commands. To test a tool or a connector, you need one call your group's policy allows and one it does not.

1. Ask the agent for the allowed call, such as `Read the list of open issues from the <connector-name> connector.` It runs.
2. Ask for the other call, such as `Search the web for "Kei documentation".` The agent reports the deny.
3. Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com). Check the actor, operation, resource and decision of both records. They hold redacted metadata, not credentials or payloads.

You never export or type the runtime credential for this.

### Check a decision without making the call

`kei policy test` is read-only:

```sh
kei policy test --as group:Engineering --workspace <workspace-name> tool:web_search
```

## If the deny doesn't happen

- **The agent asks instead of refusing.** The deny is missing from its settings. Run `kei harness sync --check`. A policy that does not apply to the person this machine runs as is skipped. See [Skipped-deny behavior](/kei/reference/harness-rendering#skipped-deny-behavior).
- **OpenCode has no new rules.** Kei writes rules to `~/.config/opencode/opencode.json`, not to a project-level `opencode.json` or an `opencode.jsonc`. If one of those is your only OpenCode config, create the global file with `{}` in it and run `kei harness sync` again.
### A call gets the wrong decision

- **You are not sure the policy matches.** Run `kei policy test --as autogroup:member --workspace Default "shell:git push --force"`. `Decision: no_match` means the target or the workspace is wrong.
- **Every command is denied.** The policy bundle may have expired. `kei doctor` shows its state.
- **A call is denied that should run.** Check the selected workspace, the person's groups and the policy.
- **Nothing shows up in Audit Logs.** Records upload through the runtime service. Run `kei runtime service status`.

## The runtime credential {#runtime-credential}

`kei connect` saves a credential for this machine in `~/.config/kei.yaml` without showing it. It says which installation is calling, not what it may do. If it leaks, or you run several agents, see [Keep the runtime credential safe](/kei/runtime/runtime-credential).

> **Warning:** Never put the credential in a chat, an agent prompt, git or a command argument.

## Next steps

- Roll it out: [Roll out Kei to your company](/guides/roll-out-kei/).
- Give a team its own rules: [Set policies by group](/kei/policies/groups-and-autogroups).
- Grant one person access that ends: [Time-bound access](/kei/policies/time-bound-access).
- See where a decision is made: [How it works](/kei/reference/how-it-works).
