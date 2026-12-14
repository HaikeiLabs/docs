---
title: Agentware languages and status | Agentware
description: "The Agentware SDKs for TypeScript, Python, Go, and Rust, with a status matrix: what each language ships, and what it does not yet have."
type: reference
product: agentware
nav_order: 7
nav_group: Reference
---

Agentware ships one version across four languages, and each language is at a different point on the way to a complete SDK.

| Language | Package | Published | Agent loop | Model backend | Kei integration | Status |
|---|---|---|---|---|---|---|
| TypeScript | `@haikeilabs/agentware` (npm) | Yes | Yes | Any OpenAI-compatible endpoint | Yes (`KeiProxyEvaluator`, socket client) | Full SDK |
| Python | `haikeilabs-agentware` (PyPI, import `haikeilabs.agentware`) | Yes | No | Any OpenAI-compatible endpoint (`OpenAIBackend`) | Yes (`kei/` agent surface, `KeiProxyEvaluator`) | Middleware-first: policy, audit, delegation; you bring the loop |
| Go | `github.com/haikeilabs/agentware/go` | Yes | Yes (`InferenceExecutor`) | Any OpenAI-compatible endpoint | Yes (`kei/` module, `KeiProxyEvaluator`) | Full SDK |
| Rust | `agentware-kei` (Cargo workspace) | No | No | Any OpenAI-compatible endpoint (`ServerBackend`) | Scaffold mirroring `go/kei` | In progress: Kei integration and model backend, not published |

## Find your language or provider

- SDKs: [TypeScript](/agentware/reference/typescript-and-python-sdks#typescript) {#typescript}, [Python](/agentware/reference/typescript-and-python-sdks#python) {#python}, [Go](/agentware/reference/go-and-rust-sdks#go) {#go}, and [Rust](/agentware/reference/go-and-rust-sdks#rust) {#rust}
- Model providers: [OpenAI-compatible endpoints](/agentware/reference/openai-compatible-endpoints) {#model-providers}{#openai-compatible-endpoints} and [native Anthropic Messages](/agentware/reference/anthropic-messages) {#native-anthropic-messages}
- Versions: the Agentware, kei-proxy and kei-cli [versions that work together](/agentware/build/overview#compatible-versions) {#versions}
