---
title: Build the provider call and sync the manifest
description: "How Agentware builds the provider request after an allow, and how it syncs the tool manifest to Kei over HTTPS or the runtime socket."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 81
nav_parent: kei/reference/agentware-connector-engine
---

# Build the provider call and sync the manifest

This is the second half of [the Agentware connector engine](/kei/reference/agentware-connector-engine), in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

3. **Builds the provider call after an allow** — `calltemplate.BuildRequest`
   takes a validated template and the tool call arguments (as the LLM
   provided them) and returns a `ProviderRequest` with placeholders filled,
   query parameters set, headers populated, and the body constructed with any
   required encoding. The credential is **never** included — it is injected
   by the agent after the allow decision:

   ```go
   req, err := calltemplate.BuildRequest(tpl, args)
   // req.Method, req.URL, req.Headers, req.Body are ready.
   // The agent adds the credential header from the released token.
   ```

4. **Syncs the tool manifest** — `toolsync.Sync` sends the tool manifest to
   the Kei control plane (`PUT /api/v1/runtime/tools`). It retries with
   exponential backoff and fails closed if registration fails:

   ```go
   import "github.com/haikeilabs/agentware/go/kei/toolsync"

   cfg, _ := toolsync.ConfigFromEnv(nil) // reads KEI_RUNTIME_* variables
   result, err := toolsync.Sync(ctx, manifest, cfg, true)
   ```

   The `SocketRegistrar` does the same over a local runtime socket
   (`POST /v1/tools:register`).

Agentware ships in **Go**, **Python**, and **TypeScript**. Each language
provides a `KeiProxyEvaluator` over `kei-proxy authorize`. The language
guides are at [Build your first agent](/agentware/build/overview).
