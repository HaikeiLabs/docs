---
title: The Go providers package
description: "The providers package in kei-connector-contracts: typed Go clients for protected connectors, which an agent can use instead of a template."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 84
nav_parent: kei/reference/agentware-connector-engine
---

# The Go providers package

This page describes one of two ways to call a provider, from [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

The `providers` package in `kei-connector-contracts` is a **stable,
agent-consumable Go library** of protected connector clients (ADR-036
section 9.2). It is **kept, not retired** — the owner confirmed this on
2026-10-24. The runtime no longer runs the executors that imported it, but the
package itself and its two `kei` CLI users stay.

## What the providers package is

Each provider constructor takes a `CredentialResolver` and an `*http.Client`
and returns a client bound to the provider's fixed base endpoint. The client
resolves no credential on its own and never imports `kei-connector-runtime`:

```go
import "github.com/HaikeiLabs/kei-connector-contracts/providers"

client, _ := providers.New(contract.ProviderGitHub)
result, err := client.Invoke(ctx, meta, inv, payload)
```

The `providers.Client` interface is the provider-neutral seam. Every
connector — GitHub, Linear, Google Drive, Gmail, Discord, Grafana, Notion,
Tito, CRM, `http_api`, `skills_repo` — implements it.

Next: [providers or templates](/kei/reference/providers-or-templates).
