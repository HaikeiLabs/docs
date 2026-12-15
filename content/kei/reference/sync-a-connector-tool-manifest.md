---
title: Sync the custom connector tool manifest
description: "Step 3, continued: build the kei.tool-manifest/v4 document and sync it to Kei, failing closed if registration fails."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1024
---

# Sync the custom connector tool manifest

This finishes step 3 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after you [add the plan](/kei/reference/add-a-connector-tool-plan). Build the manifest and sync it in the same function.

> **Warning:** `replace` removes every tool this runtime installation registered that is not in the manifest. To keep them, use `toolspec.SyncModeMerge`.

```go
// Build the kei.tool-manifest/v4 document.
manifest, err := toolspec.MarshalManifestV4(specs, toolspec.SyncModeReplace)
if err != nil {
    panic(err)
}

// Sync to Kei (reads KEI_RUNTIME_CONTROL_PLANE_URL and KEI_RUNTIME_TOKEN
// from the environment).
cfg, err := toolsync.ConfigFromEnv(nil)
if err != nil {
    panic(err)
}

result, err := toolsync.Sync(context.Background(), manifest, cfg, true)
if err != nil {
    // Retries with exponential backoff; if it still fails the agent
    // must refuse to serve (fail closed).
    panic(err)
}
fmt.Printf("Registered %d tools with Kei\n", result.ToolCount)
```

The sync sends a `PUT /api/v1/runtime/tools` with the
[`kei.tool-manifest/v4`](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md)
document. A network failure or non-2xx answer is retried up to 5 times with
exponential backoff. If all attempts fail, the agent must refuse to serve.

Next: [build the provider call](/kei/reference/build-a-provider-call).
