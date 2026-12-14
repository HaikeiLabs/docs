---
title: Tenant-side connector runtime
description: "Deploy the Kei connector runtime beside a service, bot, or Agentware agent. Credentials, payloads, and results stay in your environment."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 5
---
# Tenant-side connector runtime

Use the deployed-runtime instructions here for a service, bot, or SDK (Agentware) integration; for your own machine, run `kei connect` as in [Connect your coding agent](/kei/get-started/bring-your-agent). The connector runtime is the local policy decision point for protected tool and data access: it decides, and the agent or its tool makes the call. It runs in your environment alongside your Kei-enabled agent integration. Agentware SDK middleware sends it the authenticated invoking identity and requested tool, action, resource, and applicable context. The runtime checks those attributes against the active workspace policy before any connector operation.

Provider credentials, request payloads, and results stay in your tenant environment. After an allow, the agent or its tool calls the data source directly, so data never passes through `kei-proxy`. A denied or invalid request stops before that call. Only the decision and redacted audit metadata return to the control plane.

The model is resolved from the active model profile assigned to the runtime's default agent. The `kei-proxy` model-profile flow delivers the profile to the runtime, including its endpoint, default model, and provider key. Agents do not store provider keys.

## Set up the runtime

1. [Run the runtime in Docker](/kei/runtime/run-the-runtime-in-docker) {#install-for-a-discord-bot-in-docker} beside a Discord bot.
2. [Check that policies are enforced](/kei/runtime/check-policy-enforcement) {#verify-policy-enforcement} before you enable a workflow. A [disabled `kei-proxy`](/kei/runtime/check-policy-enforcement#disabling-kei-proxy-denies-every-tool-call-kei-would-check) {#disabling-kei-proxy-denies-every-tool-call-kei-would-check} denies every call Kei would check.
3. If the installation has no credential, [create the missing credential](/kei/runtime/create-a-missing-credential) {#recovery-from-failed-credential-creation}. The same page explains [heartbeats and offline status](/kei/runtime/create-a-missing-credential#heartbeats-and-offline-status) {#heartbeats-and-offline-status}.

## Set up a coding agent on your own machine {#install-with-curl-for-a-local-coding-harness}

For Claude Code, Codex, OpenCode, Cursor or Pi you don't deploy anything: [Install the kei CLI](/kei/get-started/install-the-cli), then run `kei connect`. See [Set up your coding agent](/kei/connect-your-harness/harness-setup).

## How it works

- [How Kei checks a connector call](/kei/runtime/how-kei-checks-a-connector-call) {#how-kei-checks-a-connector-call}, from the agent's request to the decision
- [Protected and local tool calls](/kei/runtime/protected-and-local-tool-calls) {#protected-vs-local-tool-calls}: which calls Kei checks
