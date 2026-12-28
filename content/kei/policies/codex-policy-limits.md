---
title: What Codex enforces
description: "Which Kei policies Codex rules can enforce, by policy source and destination."
type: reference
product: kei
nav_group: Write policies
nav_order: 63
nav_parent: kei/policies/govern-harness-commands
---

# What Codex enforces

Codex enforces only some of the policies in [Govern coding agent commands](/kei/policies/govern-harness-commands).

Codex rules enforce only `shell:` destinations. Codex rules do not encode group membership: a group-sourced shell policy is rendered only when that group matches the subject in the policy bundle. A group-sourced policy that does not match the bundle subject is not rendered into Codex rules.

| Coding agent | Policy source | Enforced in native coding agent rules? |
| --- | --- | --- |
| Codex | `*` or `harness:codex` with a `shell:` destination | Yes, after `kei harness sync` |
| Codex | `group:<name>` with a `shell:` destination | Only when the named group matches the bundle subject; group membership is not encoded in the rule |
| Codex | `autogroup:member` or `autogroup:admin` with a `shell:` destination | Only when the subject's role matches the autogroup |
| Codex | Any source with a `skill:` or `path:` destination | No; Codex renders only `shell:` policies |
