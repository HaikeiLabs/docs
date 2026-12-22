---
title: Keep the runtime credential safe
description: "What the Kei runtime credential is, when each agent needs its own, where to store it, and how to replace one that leaks."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 4
---

# Keep the runtime credential safe

On your own machine, `kei connect` creates the runtime credential and saves it for you. Read this page when you run several agents, deploy a runtime, or need to replace a credential.

## What the runtime credential is {#runtime-credential}

The runtime credential is a token that tells Kei which runtime installation is calling. Think of it as an ID badge: it says who the runtime is, not what it may do. The CLI and console also call it the runtime token or runtime installation token, and `kei-proxy` reads it from `KEI_RUNTIME_TOKEN`.

It is not a signing key, a Google login, or a provider password. It is also not your `kei login` session, which the CLI keeps in your operating system's keychain.

## Store it safely {#store-the-credential}

For the shared setup there is nothing to store: `kei connect` writes the credential to `~/.config/kei.yaml`, readable only by you, and never shows it.

For a separate credential, create the installation in the console under **Agents → Add Agent**. Kei shows the credential once, with the control-plane URL next to it. Send it straight to your secret manager or to an owner-only file outside any repository.

> **Warning:** Never put the credential in a chat, an agent prompt, git, a command argument, or Pi's environment. Anyone who has it can call Kei as that installation.

## Choose or replace a credential

- [One credential, or one per agent](/kei/runtime/share-or-separate-credentials) {#shared-or-separate}: [which one to choose](/kei/runtime/share-or-separate-credentials#which-one-to-choose) {#which-one-to-choose} and [which programs read it](/kei/runtime/share-or-separate-credentials#which-programs-read-it) {#which-programs-read-it}
- [What else protects a service](/kei/runtime/what-protects-a-service) {#what-else-protects-a-service}: provider approval and policy rules
- [Replace the runtime credential](/kei/runtime/replace-the-runtime-credential) {#credential-leaked} right away if it leaks: [on your own machine](/kei/runtime/replace-the-runtime-credential#on-your-own-machine) {#on-your-own-machine} or [on a deployed runtime](/kei/runtime/replace-the-runtime-credential#on-a-deployed-runtime) {#on-a-deployed-runtime}, then [check it worked](/kei/runtime/replace-the-runtime-credential#check-it-worked) {#check-it-worked}
