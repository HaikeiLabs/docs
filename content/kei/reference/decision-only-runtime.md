---
title: The decision-only runtime
description: "What kei-proxy does for a tool call: authorize, release the credential, and audit. It never runs the provider call or stores provider data."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 82
nav_parent: kei/reference/agentware-connector-engine
---

# The decision-only runtime

This is the runtime layer of [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

The `kei-proxy` binary (kei-connector-runtime) implements ADR-039: it is a
**decision-only enforcement point**. It:

- **Authorizes** tool calls via `kei-proxy authorize` — evaluating the local
  policy bundle against the caller identity, requested tool, action, and
  resource. Returns allow or deny with a `reason_code` and optional `hint`.
- **Releases credentials** — for OAuth connectors the catalog sends
  the access token to the runtime (in memory, for one call). For
  secret-backed connectors the runtime resolves the credential from the
  configured secret manager. The credential is released to the agent only
  after an allow.
- **Audits** — emits redacted audit records (digests only, no payloads, no
  credentials) to the `KEI_PROXY_AUDIT` JSONL file for collection and upload.

The runtime **never** executes a provider call, stores provider data, or
routes MCP calls (the runtime no longer routes `/mcp`). Provider execution is the
agent's responsibility — Agentware's `BuildRequest` helps the agent build
the call, but the runtime itself only decides.

Next: [the authorize flow](/kei/reference/connector-authorize-flow).
