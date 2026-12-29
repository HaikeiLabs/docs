---
title: Fix console setup
description: "Fix a setup step that does not tick, a missing group grant, an error on the Policies page, and a control-plane URL that shows 404."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 14
nav_parent: kei/get-started/troubleshooting
---

# Fix console setup

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). These problems show up in the [Kei console](https://app.haikeilabs.com) while you set up an agent.

## A setup step does not tick {#step-does-not-tick}

Each step checks a condition on the control plane, in order. The machine must be [connected](/kei/get-started/bring-your-agent) before the agent appears. Finish the steps in the listed order and refresh the page after each one.

## "No group grant reaches this agent yet" {#no-group-grant}

Step 5 ("Give a group access") needs an enabled allow policy whose subject is a group that **you**, the agent's user, belong to. An individual agent ID does not count. Check your groups with `kei groups list --workspace <workspace-name>`.

Then open **Policies** and create or edit an allow policy. If you are in `Engineering`, set its **Subject** to `group:Engineering`, and make sure the policy is enabled.

## "Something went wrong" when a policy's subject is "Agent" {#something-went-wrong}

The console could not evaluate a policy whose subject was an individual agent ID. This was fixed on 2026-10-20, so refresh the page first. If you still see the error, add the agent's user to a group and use the group as the subject:

```sh
kei groups create --name "My Agent Users" --workspace <workspace-name>
```

## The control-plane URL shows 404 in a browser {#control-plane-404}

This is expected. The control-plane URL, such as `https://runtime.haikeilabs.com`, is an API that `kei-proxy` calls, not a web app. Open the console at `https://app.haikeilabs.com`, or the URL your organization uses.
