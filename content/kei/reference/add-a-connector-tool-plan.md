---
title: Add the plan to a custom connector tool
description: "Step 3, continued: give the custom connector tool its plan, which tells Kei which connector operation and capability each call is."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1023
---

# Add the plan to a custom connector tool

This continues step 3 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after you [convert the template](/kei/reference/register-a-connector-tool). In the same function, set the plan on the spec:

```go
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
```

Next: [sync the manifest](/kei/reference/sync-a-connector-tool-manifest).
