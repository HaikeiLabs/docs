---
seo_title: Set up a local Kei runtime for Agentware
title: Set up a local Kei runtime for an Agentware SDK agent
nav_title: Run Kei locally for your agent
description: "Connect a Go, Python, or TypeScript agent to a local kei-proxy daemon. Credentials, payloads, and content stay in your environment."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 20
---

This guide connects a custom Go, Python, or TypeScript agent to a local `kei-proxy` daemon. The daemon is the runtime and policy enforcement point; Kei stores installation and agent metadata. Provider payloads, customer content, and credentials stay out of the control plane.

For the Agentware, kei-proxy and kei-cli versions that work together, see [Compatible versions](/agentware/build/compatible-versions).

## Prerequisites

- A macOS or Linux host where your agent and `kei-proxy` can run as the same operating-system user.
- A Kei organization and workspace. An organization owner or admin must create the organization and workspace in the Kei console and configure the policies needed by the agent.
- An organization owner or admin who can approve `kei login` and provision a runtime installation credential.

## Steps

1. [Create and bootstrap a runtime](/agentware/build/create-a-runtime-for-your-agent) {#install-and-sign-in}: [create the installation](/agentware/build/create-a-runtime-for-your-agent#create-a-runtime-installation) {#create-a-runtime-installation} and [bootstrap it](/agentware/build/create-a-runtime-for-your-agent#bootstrap-the-runtime) {#bootstrap-the-runtime}.
2. [Start the runtime daemon](/agentware/build/start-the-runtime-daemon) {#start-the-daemon-and-check-readiness}.
3. [Check readiness and bind](/agentware/build/check-runtime-readiness) the installation.
4. [Register the agent](/agentware/build/register-an-sdk-agent) {#register-the-sdk-harness-and-sync-its-tools} and [its tools](/agentware/build/register-an-sdk-agent#register-tools-over-the-runtime-socket) {#register-tools-over-the-runtime-socket}, or [sync a tools manifest](/agentware/build/sync-a-tools-manifest). [A new tool is ready](/agentware/build/when-a-new-tool-is-ready) {#after-tool-registration} after the next policy bundle.
5. [Allow one tool and deny another](/agentware/build/test-an-allow-and-a-deny) {#create-a-group-and-policies}: [see your audit entries](/agentware/build/test-an-allow-and-a-deny#see-your-audit-entries) {#see-your-audit-entries} and [understand a denial](/agentware/build/test-an-allow-and-a-deny#understand-a-denial) {#understand-a-denial}.

## Next steps

- [Policy and audit](/agentware/build/policy-and-audit): create policies and view audit entries.
- [Deny reason codes](/agentware/reference/deny-hints): reference for every `reason_code` and its `hint`.
