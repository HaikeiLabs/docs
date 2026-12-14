---
title: Test an allow and a deny in Pi
description: "Add two Kei policies for Pi in the sandbox, then see one allowed and one denied call in your audit log."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 203
---

# Test an allow and a deny in Pi

<!-- TODO(confirm): which group covers the sandbox's Pi agent. This page uses autogroup:member; the template's docs/security.md says a group that holds the agent. -->

These are the last two steps of [Connect Pi to Kei](/quickstart/pi). The sandbox must exist first.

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
