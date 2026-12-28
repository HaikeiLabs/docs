---
title: How policies take effect
description: "What a Kei policy can control, how it reaches your agents, and what happens to a call that no policy matches."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 21
nav_parent: kei/policies/policies-explained
---

# How policies take effect

This page follows a policy from [Policies, explained](/kei/policies/policies-explained) to the call it decides.

## What policies can control

| Destination kind | Examples |
| ---------------- | -------- |
| Shell commands | `git push`, `npm install`, `docker compose up` |
| Skills | `wiki`, `linear` |
| File paths | `/repo/src/**`, `/etc/config` |
| Tool calls | `read_file`, `list_issues` |
| Connector capabilities | `pull_request.read`, `file.write` |

## How policies work

1. An admin or owner creates a policy in the console or with the kei CLI.
2. Kei sends the policy to each runtime installation in a policy bundle ([how bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime)).
3. When an agent makes a call, the matching policies decide it. A deny wins; otherwise an allow lets it run.

Claude Code, Codex and OpenCode receive the policy as native permission settings and make their own decision from them. `kei-proxy authorize` checks calls from agents built with the SDK (Agentware) and connector calls against the policy bundle and returns a decision. Connector data does not pass through it.

## What happens when no policy matches

- **Claude Code, Codex or OpenCode:** the agent uses its own permission mode, usually **ask**.
- **SDK (Agentware) or connector:** the call is **denied** (fail closed).
