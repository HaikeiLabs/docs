---
title: Register a custom connector tool with Kei
description: "Step 3 of the custom connector example: convert the validated template to a ToolSpec before you add its plan and sync it."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1022
---

# Register a custom connector tool with Kei

This is step 3 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). Convert the validated template to a `ToolSpec`, add a plan, and sync it. The
tool uses a connector, so it must have a `plan`: it tells Kei which connector
operation each call is. For the registration, the agent ID and the
`connector_id` in the template must be the UUIDs Kei gave them. This code needs
Agentware 0.21.0 or later.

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
```

Next: [add the plan](/kei/reference/add-a-connector-tool-plan).
