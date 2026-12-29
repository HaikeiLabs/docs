---
title: How policy bundles reach a runtime
description: "How Kei builds a policy bundle for one runtime installation, how the runtime gets it, and why a newer field can be missing."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 80
---

# How policy bundles reach a runtime

A policy bundle is the file of rules, tools, groups, and identities that Kei builds for one runtime installation. The runtime reads the bundle to decide what an agent may do. This page explains how the bundle gets to the runtime. A newer field can be missing from the bundle you receive: see [Missing policy bundle fields](/kei/reference/missing-policy-bundle-fields) {#why-some-fields-are-missing}, with a [planned example](/kei/reference/planned-agent-kind-registry) {#example-the-harness-kind-registry-planned}.

## What a bundle is and who uses it

A bundle is plain JSON. The catalog builds it from your workspace's policies, groups, tools, and connectors, and addresses it to one installation. It is not signed or encrypted; the runtime trusts it because it arrives over an authenticated HTTPS response.

Two things read it:

- **`kei-proxy`** uses the bundle as its local policy decision point. It decides protected calls from the bundle without calling the catalog for each one.
- **Coding agent adapters** and `kei harness sync` use the bundle to write native permission settings for Claude Code, Codex, and OpenCode. See [Govern coding agent commands](/kei/policies/govern-harness-commands).

## How it is delivered

The runtime fetches its bundle from Kei over HTTPS about once a minute and keeps a copy, so it keeps deciding between fetches. A bundle is valid for 12 hours. For the endpoint, the refresh times and what happens when a refresh fails, see [Policy bundle delivery](/kei/reference/policy-bundle-delivery).

## Related pages

- [Policies, explained](/kei/policies/policies-explained)
- [How Kei decides](/kei/reference/how-kei-decides)
- [Set up your coding agent](/kei/connect-your-harness/harness-setup)
