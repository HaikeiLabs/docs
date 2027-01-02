---
title: Policies a desktop agent receives
description: "Which Kei policies are written into Claude Code, Codex and OpenCode, and what happens when one is skipped."
type: reference
product: kei
nav_group: How Kei works
nav_order: 62
nav_parent: kei/reference/harness-rendering
---

# Policies a desktop agent receives

Part of [How policies render into coding agents](/kei/reference/harness-rendering). It covers Claude Code, Codex and OpenCode.

## Which policies render

Only `shell:`, `skill:`, and `path:` policies with a matching source render into desktop coding agent native settings. Codex takes only `shell:`, and Claude Code takes `path:` denies but [not `path:` allows](/kei/policies/block-file-paths#limits).

- A `*` source renders for every coding agent.
- A `harness:<kind>` source renders for the named coding agent kind.
- A `group:<name>` source renders when it matches one of the bundle subject's groups.
- An `autogroup:member` or `autogroup:admin` source resolves at runtime and renders when the subject's role matches.
- Policies written before the group-only rule with a `user:<id>`, `email:<address>`, or `org:<role>` source render only when they match the bundle subject. New policies name a group instead.

When a source does not match, its policy is **skipped**: it is not written into the coding agent's settings.

## Skipped-deny behavior

- **A skipped allow** is simply not written. Denies that match the person are still written.
- **A skipped deny** is not written, but any allow it overlaps is left out too. The coding agent then asks before it runs the call instead of running it silently.

This holds even when the deny names someone else. For example, a `user:alice` deny for `shell:git push --force` is written only on Alice's machine. On Bob's machine that deny is skipped, so an allow for `shell:git` that would cover the push is left out too, and Bob's coding agent asks before any `git` command. An allow the deny does not overlap, such as `shell:npm test`, is written as usual. See [When a deny is skipped](/kei/policies/when-a-deny-is-skipped).
