---
title: Why Agentware wraps kei-connector-contracts
description: "Why a custom connector author needs only the Agentware dependency, and never imports kei-connector-contracts directly."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 21
nav_parent: kei/reference/contracts-vs-agentware
---

# Why Agentware wraps kei-connector-contracts

This is part of the SDK layer in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), with [the Agentware connector engine](/kei/reference/agentware-connector-engine).

## Why not import contracts directly?

Agentware re-exports the contracts types so that a custom connector author
needs **only the Agentware dependency**. The Agentware API must not expose
contracts types as required imports — nothing generic may mention a specific
connector. An agent that uses Agentware never adds
`github.com/HaikeiLabs/kei-connector-contracts` to its `go.mod`. The type
aliases are transparent: `calltemplate.Template` is literally
`contracts.Template`, but the import path stays `agentware`.
