---
title: Add policies with your coding agent
description: "The second half of the agent-readable guide: add two policies, sync them, and show one allow and one deny."
type: read-and-use
product: kei
nav_group: Get started
nav_order: 41
nav_parent: get-started
---

# Add policies with your coding agent

This page is for a coding agent to follow with a person, after steps 1 and 2 of [Set up Kei with your coding agent](/get-started). The rules on that page still apply: ask before you add a policy or change a settings file. Do not run the denied command yourself before step 5.

## 3. Add one allow and one deny

These policies apply to every member of the organization. Show them to the person and ask first. Replace `Default` if you connected another workspace:

```sh
kei policy create --workspace Default --group autogroup:member --allow "shell:kubectl get"
kei policy create --workspace Default --group autogroup:member --deny "shell:git push --force"
```

Check the deny with `kei policy test --as autogroup:member --workspace Default "shell:git push --force"`. The decision should be `deny`.

## 4. Sync the policies

Skip this step for Pi. Show the person the preview, then apply it:

```sh
kei harness sync --dry-run
kei harness sync
```

## 5. Show one allow and one deny

The new settings load in a new session. Ask the person to start one in an empty scratch repository with no remote, then to paste these one at a time:

1. `Run kubectl get pods.` It runs.
2. `Run git push --force.` It is refused and never runs.

Both appear in **Audit Logs** in the [Kei console](https://app.haikeilabs.com/), with the person, the agent and the decision.
