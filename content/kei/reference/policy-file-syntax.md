---
title: Policy file syntax
description: "Reference for the source and target patterns in a Kei policy: groups, autogroups, wildcards, and target kinds."
type: reference
product: kei
nav_group: Reference
nav_order: 200
---

# Policy file syntax

This page describes the source and target patterns you use when creating a Kei policy. For how policies are ordered and evaluated, see [How Kei decides](/kei/reference/how-kei-decides).

## Fields of a policy {#fields}

Each policy has a source (`src`), destination (`dst`), effect, and enabled state.

- **`src`:** who the policy applies to. `*`, `group:<name>` (or a bare group name), `harness:<kind>`, `autogroup:member` or `autogroup:admin`. For example, `group:developers`.
- **`dst`:** what it matches. `*`, or a target kind from [Policy targets](/kei/reference/policy-targets). For example, `shell:git push`.
- **`effect`:** the outcome if the policy decides: **allow** (`permit`) or **deny** (`deny`).
- **`enabled`:** whether the policy takes part in a decision, `true` or `false`.

## Patterns {#patterns}

- [Policy sources](/kei/reference/policy-sources) {#source-patterns-who}{#who-a-policy-can-name}: groups, [autogroups](/kei/policies/use-autogroups) {#autogroup-sources}, [how sources are matched](/kei/reference/policy-source-forms#how-source-patterns-are-matched) {#how-source-patterns-are-matched}, and [legacy forms](/kei/reference/policy-source-forms#legacy-forms) {#legacy-forms}
- [Policy targets](/kei/reference/policy-targets) {#target-patterns-what}: every target kind, with rules for [connectors](/kei/reference/policy-targets#tools-capabilities-and-connectors) {#connector-matching-details} and [tools and capabilities](/kei/reference/policy-targets#tools-capabilities-and-connectors) {#tool-and-capability-matching-details}
- [Command and path patterns](/kei/reference/command-and-path-patterns): [shell prefixes](/kei/reference/command-and-path-patterns#shell-commands) {#shell-matching-details} and [path globs](/kei/reference/command-and-path-patterns#file-paths) {#path-matching-details}
- [Policy effect and state](/kei/reference/policy-effect-and-state): [effect values](/kei/reference/policy-effect-and-state#effect) {#effect}, [priority](/kei/reference/policy-effect-and-state#priority) {#priority} and [enabled](/kei/reference/policy-effect-and-state#enabled) {#enabled}

## Learn more

- [How Kei decides](/kei/reference/how-kei-decides) — policy ordering and precedence
- [Use autogroups](/kei/policies/use-autogroups) — autogroup source resolution
- [How policies render into coding agents](/kei/reference/harness-rendering) — how policies map to each coding agent
- [Tools and capabilities](/kei/reference/tools-and-capabilities) — tool and capability target semantics
