---
title: Runtime and data terms
description: "What runtime, runtime credential, workspace, connector and inference adapter mean in the Kei docs."
type: reference
product: kei
nav_group: Reference
nav_order: 82
nav_parent: kei/reference/glossary
---

# Runtime and data terms

Part of [Kei terms](/kei/reference/glossary).

## Runtime

The installed Kei binary in your environment. The runtime ID is the same as the installation ID: a stable UUID for that deployment. One runtime can run many configured agents. The process run ID changes when kei-proxy restarts and is not the runtime ID. See [Tenant-side runtime](/kei/runtime/tenant-runtime) and [Sovereignty posture](/kei/reference/sovereignty-posture).

## Runtime credential

The token that identifies one runtime installation to Kei, like an ID badge. It is not a signing key, a provider login, or a permission. See [What the runtime credential is](/kei/runtime/runtime-credential#runtime-credential).

## Workspace

A boundary for a team's connectors, users, groups, policies, and setup activity.

## Connector

A data source or service an agent reads from or writes to, such as GitHub or Linear. Kei decides each call and releases the credential; the data never passes through `kei-proxy`. Connectors live inside a workspace boundary. Connectors are behind a feature flag and may not be on for your organization.

## Inference adapter

A component that normalizes model-provider calls while the agent retains control of its loop, tool execution, and policy decisions.
