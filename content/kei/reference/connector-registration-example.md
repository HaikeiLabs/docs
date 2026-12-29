---
title: Custom connector registration example
description: "Step 3, the complete code: convert the template to a ToolSpec, add its plan, build the kei.tool-manifest/v4 document, and sync it."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 44
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Custom connector registration example

This is the code for step 3 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware): [register the tool with Kei](/kei/reference/register-a-connector-tool).

```go
import (
    "context"
    "fmt"

    "github.com/haikeilabs/agentware/go/kei/calltemplate"
    "github.com/haikeilabs/agentware/go/kei/toolsync"
    "github.com/haikeilabs/agentware/go/toolspec"
)

// Convert templates to tool specifications for one-shot registration.
specs, err := calltemplate.ToToolSpecs(tpls, agentID)
if err != nil {
    // Missing name, permission, or connector_id is a startup error.
    panic(err)
}

// The plan: one operation that needs the statuspage.read capability.
specs[0].Plan = map[string]any{
    "args_schema": map[string]any{
        "type": "object",
        "properties": map[string]any{
            "page_id":  map[string]any{"type": "string"},
            "page":     map[string]any{"type": "integer"},
            "per_page": map[string]any{"type": "integer"},
        },
        "required":             []any{"page_id"},
        "additionalProperties": false,
    },
    "context_schema": map[string]any{
        "type": "object", "properties": map[string]any{}, "additionalProperties": false,
    },
    "operations": []any{map[string]any{
        "id":                         "list-incidents",
        "capability":                 "statuspage.read",
        "provider_resource_template": "incidents",
        "provider_input":             map[string]any{},
    }},
}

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
