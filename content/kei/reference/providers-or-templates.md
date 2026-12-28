---
title: Providers or templates
description: "When to use the Go providers package from kei-connector-contracts and when to describe a provider call as a tool call template."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 85
nav_parent: kei/reference/agentware-connector-engine
---

# Providers or templates

This page compares the [Go providers package](/kei/reference/go-providers-package) with a tool call template, from [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## When to use providers versus a template

| Use case | Recommended approach |
|----------|---------------------|
| Your agent is written in **Go** and needs a full typed client with structured results and typed errors | Use `providers` directly. Import `github.com/HaikeiLabs/kei-connector-contracts/providers`. |
| Your agent needs to describe a provider call as **HTTP transport metadata** (method, URL template, auth placement, args mapping) | Use a **tool call template**. The same file registers the tool and drives the call. Works in Go, Python, TypeScript. |
| You are writing a **custom connector** for a REST API that has no built-in provider client | Write a **tool call template**. No Go client code needed. |
| You need a **language other than Go** | Templates work everywhere. `providers` is Go-only. |
| You need **fine-grained redaction** or **capability-specific result shaping** that the built-in provider clients handle | Use `providers` — the redaction is built into each client. For a template, the agent does the redaction. |

Both approaches are valid. Templates are **additive** — they do not deprecate
or replace `providers`. The Agentware template engine (`BuildRequest`) is an
alternative path that does not require a Go client per provider.

## How templates and providers relate

For a provider that already has a `providers` client (like Linear), a template
describes the same operation as HTTP metadata. The template says "send a POST
to `https://api.linear.app/graphql` with these body fields"; the `providers`
package says "call `linear.New(...)` then `client.Invoke(...)`". Both hit the
same API — one through a generic HTTP builder, the other through a typed Go
client. An agent can use either, or both for different operations.
