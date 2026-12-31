---
seo_title: "Connect Pi to Kei in a sandbox: quickstart"
title: Connect Pi to Kei in a sandbox
description: "Run Pi in an OpenShell sandbox with the Pi agent template, add two Kei policies, and finish with one allowed and one denied call."
type: read-and-use
product: kei
nav_title: Pi in a sandbox
nav_group: Get started
nav_order: 24
nav_parent: kei/get-started/bring-your-agent
---

The [Pi agent template](https://github.com/HaikeiLabs/pi-agent-template) runs Pi in an OpenShell sandbox and checks its tool calls with Kei. You finish with one allowed call and one denied call in your audit log.

You need `openshell`, `podman` and `jq`, an OpenShell gateway, and a Kei workspace with a [model profile](/kei/runtime/model-profiles) that uses auth type `none`. An owner or admin has to approve the Kei sign-in.

**First, create your account.** Sign in to the [Kei console](https://app.haikeilabs.com) and name your organization. You are its owner, with a workspace called `Default`. Joining a team? Ask an owner for an invite.

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli).

## 2. Create the sandbox

```sh
git clone https://github.com/HaikeiLabs/pi-agent-template my-agent
cd my-agent
./setup.sh
```

The script signs you in to Kei, builds the image and creates the sandbox.

> **Note:** The sandbox starts `kei-proxy serve` for you. Without the sandbox, [connect Pi yourself](/kei/connect-your-harness/connect-pi). `kei connect pi` does not start `kei-proxy serve`: [start it by hand](/agentware/build/start-the-runtime-daemon).

Next: [Add two policies](/quickstart/pi-first-policies#3-add-two-policies) {#3-add-two-policies}, then [run one allowed and one denied call](/quickstart/pi-first-policies#4-run-one-allowed-and-one-denied-call) {#4-run-one-allowed-and-one-denied-call}.
