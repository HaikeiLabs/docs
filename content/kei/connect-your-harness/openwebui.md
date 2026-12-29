---
title: Set up Open WebUI with Kei
description: "Run Open WebUI with the openwebui-kei image so Kei checks and audits every model call and protected tool call."
type: read-and-use
product: kei
nav_title: Deploy Open WebUI
nav_group: Roll out to your organization
nav_order: 100
---
# Set up Open WebUI with Kei

> Source of truth: [kei-openwebui docs/setup.md](https://github.com/HaikeiLabs/kei-openwebui/blob/main/docs/setup.md). This page is a copy; changes land there first. The kei-openwebui repository is private today, so its links open only for accounts Haikei has given access.

This guide takes you from nothing to an Open WebUI where every model call and every protected tool call is decided and audited by Kei. It uses the published `openwebui-kei` image. [Before you start](/kei/connect-your-harness/openwebui-before-you-start) {#before-you-start}, check what you need.

## Steps

On the Kei side, as an admin with the `kei` CLI or the Kei console:

1. [Create the agent and the installation](/kei/connect-your-harness/openwebui-installation) {#1-kei-side}{#11-the-agent-and-the-installation}, and [deliver the runtime credential](/kei/connect-your-harness/openwebui-installation#the-runtime-credential) {#12-the-runtime-credential}.
2. [Give the agent a model profile](/kei/connect-your-harness/openwebui-model-profile) {#13-the-model-profile}.
3. [Write the policies](/kei/connect-your-harness/openwebui-policies) {#14-policies}.
4. [Link your users](/kei/connect-your-harness/openwebui-link-users) {#15-linking-users}.

On your platform:

5. [Get the image](/kei/connect-your-harness/openwebui-image) {#2-the-image}{#21-pull-or-mirror-by-digest} and [run it as UID and GID 10001](/kei/connect-your-harness/openwebui-image#run-as-uid-and-gid-10001) {#22-run-as-uidgid-10001}.
6. [Set the environment](/kei/connect-your-harness/openwebui-environment) {#23-environment}.
7. [Provide the tools file](/kei/connect-your-harness/openwebui-tools-file) {#3-tool-implementations-and-definitions}; see [how the container loads tools](/kei/connect-your-harness/openwebui-tool-loading).
8. [Verify the deployment](/kei/connect-your-harness/openwebui-verify) {#4-verify}, then [test an allowed and a denied call](/kei/connect-your-harness/openwebui-test-calls).

## Related

[Troubleshoot Open WebUI with Kei](/kei/connect-your-harness/openwebui-troubleshooting) {#5-troubleshooting}. In kei-openwebui: [release.md](https://github.com/HaikeiLabs/kei-openwebui/blob/main/docs/release.md) (releases, `IMAGE_DIGEST.txt`, the tool-pack contract, registering tools by hand on v0.1.0), [design.md](https://github.com/HaikeiLabs/kei-openwebui/blob/main/docs/design.md) (the gate, agent sessions, the supervisor, known gaps) and [e2e.md](https://github.com/HaikeiLabs/kei-openwebui/blob/main/docs/e2e.md) (the end-to-end test setup). In HaikeiLabs/skills: `kei-openwebui`, `kei-cli`, `kei-runtime-setup`, `kei-credential-rotation`, `kei-directory-sync`.
