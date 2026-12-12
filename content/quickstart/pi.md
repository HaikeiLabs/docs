---
seo_title: "Connect Pi to Kei: quickstart"
title: Connect Pi to Kei
description: "Run Pi in an OpenShell sandbox with the Pi agent template, add two Kei policies, and finish with one allowed and one denied call."
type: read-and-use
product: kei
nav_group: Quickstarts
nav_order: 4
nav_title: Pi
---

<!-- TODO(confirm): which group covers the sandbox's Pi agent. This page uses autogroup:member; the template's docs/security.md says a group that holds the agent. -->

The [Pi agent template](https://github.com/HaikeiLabs/pi-agent-template) runs Pi in an OpenShell sandbox and checks its tool calls with Kei. You finish with one allowed call and one denied call in your audit log.

You need `openshell`, `podman` and `jq`, an OpenShell gateway, and a Kei workspace with a [model profile](/kei/runtime/model-profiles) that uses auth type `none`. An owner or admin has to approve the Kei sign-in.

## 1. Install the kei CLI

Run the one command on [Install the kei CLI](/kei/get-started/install-the-cli).

## 2. Create the sandbox

```sh
git clone https://github.com/HaikeiLabs/pi-agent-template my-agent
cd my-agent
./setup.sh
```

The script signs you in to Kei, builds the image, connects the sandbox and checks that Pi answers.

> **Note:** The sandbox starts `kei-proxy serve` for you. Without the sandbox, [connect Pi yourself](/kei/connect-your-harness/harness-setup#pi). `kei connect pi` does not start `kei-proxy serve`: [start it by hand](/agentware/build/runtime-setup#start-the-daemon-and-check-readiness).

## 3. Add two policies

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:ls"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
```

`autogroup:member` is everyone in your organization. Pi asks the Kei runtime about each call, so there are no settings to sync. Give the runtime a minute to pick up the change.

## 4. Run one allowed and one denied call

Start Pi, then ask for each call:

```sh
openshell sandbox exec pi-agent --tty -- start-pi
```

1. **Allowed:** `Run ls.` It runs.
2. **Denied:** `Run git push --force.` Kei blocks it.

Open **Audit Logs** in the [Kei console](https://app.haikeilabs.com) to see both calls. Pi runs calls that no policy names, so deny what you want stopped.

Next: [Roll out Kei to your company](/guides/roll-out-kei/).
