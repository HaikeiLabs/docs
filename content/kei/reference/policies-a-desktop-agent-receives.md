---
title: Policies a desktop agent receives
description: "Which Kei policies are written into Claude Code, Codex and OpenCode, and what happens when one is skipped."
type: reference
product: kei
nav_group: Reference
nav_order: 802
---

# Policies a desktop agent receives

Part of [How policies render into coding agents](/kei/reference/harness-rendering). It covers Claude Code, Codex and OpenCode.

## Which policies render

Only `shell:`, `skill:`, and `path:` policies with a matching source render into desktop coding agent native settings.

- A `*` source renders for every coding agent.
- A `harness:<kind>` source renders for the named coding agent kind.
- A `group:<name>` source renders when it matches one of the bundle subject's groups.
- An `autogroup:member` or `autogroup:admin` source resolves at runtime and renders when the subject's role matches.
- Policies written before the group-only rule with a `user:<id>`, `email:<address>`, or `org:<role>` source render only when they match the bundle subject. New policies name a group instead.

When a source does not match, its policy is **skipped** — it does not render into the coding agent at all. This means a skipped deny never becomes an allow, and a lower-precedence allow it would have overlapped is withheld, causing the coding agent to use its native ask.

## Skipped-deny behavior

A policy whose source does not match the bundle subject is skipped entirely. This is important for deny policies:

- **If a deny policy is skipped** because its source does not match, the deny never renders. This is correct — the deny should not apply to that subject.
- **If an allow policy is skipped** because its source does not match, a deny whose source matches may still render, as long as it does not overlap the skipped allow.

For example, a `user:alice` deny for `shell:git push --force` only renders when Alice is the bundle subject. Bob never sees that deny, so he can push if another allow covers him.
