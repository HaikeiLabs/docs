---
title: Go and Rust SDKs
description: "What the Agentware Go module and Rust workspace ship, how to install the Go module, and what is not published yet."
type: reference
product: agentware
nav_group: Reference
nav_order: 22
nav_parent: agentware/reference/languages
---

Part of [Agentware languages and status](/agentware/reference/languages), which compares all four languages.

## Go

```sh
go get github.com/haikeilabs/agentware/go
```

The Go SDK is the reference implementation: middleware, framework adapters, model clients, and the `kei/` module that defines the third-party agent contract. Its [first agent example](https://github.com/HaikeiLabs/agentware/tree/main/examples/go/first-agent) runs the loop against any OpenAI-compatible endpoint.

Build guide: [Go](/agentware/build/go).

## Rust

The Rust workspace mirrors the Kei integration modules in `go/kei` and ships an OpenAI-compatible model backend (`ServerBackend`), toolformat for every model family, and an evals module. It replays the shared JSON contracts and is not published yet.

See the [rust folder in the Agentware repo](https://github.com/HaikeiLabs/agentware/tree/main/rust) for the current state and how to run the `governed_call` example against `kei-proxy serve`.
