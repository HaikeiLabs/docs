---
seo_title: Set up a local Kei runtime for Agentware
title: Set up a local Kei runtime for an Agentware SDK agent
nav_title: Run Kei locally for your agent
description: "Connect a Go, Python, or TypeScript agent to a local kei-proxy daemon. Credentials, payloads, and content stay in your environment."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 1
---

This guide connects a custom Go, Python, or TypeScript agent to a local `kei-proxy` daemon. The daemon is the runtime and policy enforcement point; Kei stores installation and agent metadata. Provider payloads, customer content, and credentials stay out of the control plane.

For the Agentware, kei-proxy and kei-cli versions that work together, see [Compatible versions](/agentware/build/overview#compatible-versions).

## Prerequisites

- A macOS or Linux host where your agent and `kei-proxy` can run as the same operating-system user.
- A Kei organization and workspace. An organization owner or admin must create the organization and workspace in the Kei console and configure the policies needed by the agent.
- An organization owner or admin who can approve `kei login` and provision a runtime installation credential.

## Install and sign in

[Install the kei CLI](/kei/get-started/install-the-cli), which also installs the `kei-proxy` runtime. Then sign in as an organization owner or admin, and approve the request in your browser:

```sh
kei login
```

The CLI stores its login credential in the operating system credential store. Do not copy it into a file, command argument, or your agent's environment.

`kei connect` sets up coding agents such as Claude Code and Codex. An agent you build runs the runtime itself, so it gets its own installation and credential in the next steps.

## Create a runtime installation

In the Kei console, open **Agents → Add Agent**. Name the agent, choose a model profile, and create the installation. The last step shows the runtime credential once: put it straight into your secret manager. Note the installation ID under **Setup diagnostics**; you need it below. Skip the workstation setup command on that page, which is for coding agents.

## Bootstrap the runtime

Have your secret manager supply `KEI_RUNTIME_TOKEN` (the credential) and `KEI_RUNTIME_CONTROL_PLANE_URL` (`https://app.haikeilabs.com`) to the runtime's environment. Then verify the credential and send the first heartbeat:

```sh
kei-proxy runtime bootstrap
```

## Start the daemon and check readiness

Choose a short, user-writable socket path and configure it in the environment of `kei-proxy` and the agent. macOS limits Unix socket paths to 104 bytes; keep the full path comfortably below that limit. The SDK reads `KEI_RUNTIME_SOCKET_PATH` from its process environment and otherwise uses `/run/kei-proxy/runtime.sock`.

For example, set the socket path in the shell that starts the daemon and agent:

```sh
export KEI_RUNTIME_SOCKET_PATH="$HOME/.kei/runtime.sock"
```

`kei-proxy serve` reads its settings only from the environment, not from `~/.config/kei.yaml`, so it needs `KEI_RUNTIME_TOKEN` and `KEI_RUNTIME_CONTROL_PLANE_URL` from your secret manager too. Never put the token in the command line, shell history, this guide, or agent source.

Start the daemon with the secret manager supplying those environment variables:

```sh
kei-proxy serve
```

`kei-proxy serve` keeps the runtime heartbeat running itself. Check readiness through the Unix socket from another terminal:

```sh
curl --unix-socket "$KEI_RUNTIME_SOCKET_PATH" http://localhost/readyz
```

`/readyz` returns success when the runtime has the required control-plane URL and runtime credential configured. Then confirm the control plane has received the first heartbeat:

```sh
kei bot status --installation INSTALLATION_ID
```

Verify that `last_heartbeat_at` is present, then bind the installation:

```sh
kei bot bind --installation INSTALLATION_ID
```

If installation or binding reports that organization, workspace, agent, or policy setup is missing, ask an organization owner or admin to resolve it in the Kei console.

## Register the SDK agent and sync its tools {#register-the-sdk-harness-and-sync-its-tools}

The agent type is **SDK (Agentware)**; its API kind is `custom`. Use the installation ID from the console. The CLI resolves the assigned agent for that installation; if there is no default agent, assign one with:

```sh
kei bot agents add --installation INSTALLATION_ID --agent AGENT_ID --default
```

Register the agent:

```sh
kei harness add --kind custom --installation INSTALLATION_ID
```

### Register tools over the runtime socket

From Agentware 0.11.0, you can register tools directly with `kei-proxy` over its Unix socket. Use `ToolSpec` with an explicit `harness_executor` route; the tool name must match the name your agent authorizes. The socket API is `POST /v1/tools:register`, available in `kei-proxy` v0.3.0 or later.

Agentware 0.21.0 or later sends a `kei.tool-manifest/v4` manifest and needs `kei-proxy` v0.17.0 or later. By default, it removes every tool this installation registered that is not in the list. [How to keep them with each SDK](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md#choose-merge-in-an-sdk).

See the language-specific setup pages for code examples:

- [Go: register tools](/agentware/build/go#register-tools-over-the-socket)
- [Python: register tools](/agentware/build/python#register-tools-over-the-socket)
- [TypeScript: register tools](/agentware/build/typescript#register-tools-over-the-socket)

As an alternative, keep a `tools.json` manifest in the [`kei.tool-manifest/v4` format](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md) and sync it with the CLI. This needs `kei` 0.8.0 or later.

> **Warning:** By default, a sync replaces. Every tool this runtime installation registered that is not in the file is removed. To keep them, set `"sync_mode": "merge"` in the file.

```sh
kei harness sync --harness custom --manifest tools.json
```

The manifest is tool metadata, not a credential store or permission grant. The proxy and Kei policy determine whether a call is allowed. Keep credentials and customer payloads out of it.

### After tool registration

A registered tool does not become authorizable immediately. The runtime's policy refresher polls the control plane for a new bundle (the catalog sends a `refresh.poll_interval_seconds` of 60; the runtime clamps it to 30–300 seconds, with jitter), and the tool is authorized only once the active bundle lists it. Until then, authorize calls for the tool are denied; against kei-proxy v0.3.0 or later with a v2 bundle, for example, with `reason_code: preflight_required`.

Session-based SDK flows open a session with `PUT /v1/session` for a `(source, external_id)` pair. If that pair is not a linked identity in the active bundle, the call is denied with `reason_code: subject_unlinked`. Once the person is linked to the installation, the identity reaches the runtime with the next bundle refresh.

## Create a group and policies

In the selected workspace in the Kei console, open **Groups** → **Create Group**, create a group for this run, then add the agent's user to that group. Open **Policies**, choose **New policy** (or **Create your first grant** when the workspace has no policies), and create two tool-call policies for the group:

1. Set **What** to **Tool call**, choose the group under **Who**, target the exact `echo` tool with **Allow** (permit effect), then create.
2. Create a second policy for the exact `delete_everything` tool with **Deny**.

If a tool is not in the picker, use its exact name without a `tool:` prefix. See [Write a policy](/kei/policies/create-policies) for the console workflow and policy fields.

## See your audit entries

In the Kei console, open **Audit Logs**. Find the records by the `echo` and `delete_everything` action names; each row shows its timestamp, user, agent, agent type, action, result (`permit` or `deny`), and policy. See [Read the audit log](/kei/audit/logs) for the recent activity view and recorded fields.

## Understand a denial

A policy denial is a normal authorization result. The response includes a deny decision and may include a `reason_code`, reason text, policy ID, or a hint. The SDK returns the denial to the caller; it does not authorize tool execution. Proceed to the tool handler only after an explicit allow. Connection and protocol errors are errors and fail closed.

For reason codes and next-step guidance, see the [Deny reason codes](/agentware/reference/deny-hints) reference. An organization owner or admin must create or adjust policies in the Kei console when a denial requires a policy change.

## Next steps

- [Policy and audit](/agentware/build/policy-and-audit) — create policies and view audit entries.
- [Deny reason codes](/agentware/reference/deny-hints) — reference for every `reason_code` and its `hint`.
