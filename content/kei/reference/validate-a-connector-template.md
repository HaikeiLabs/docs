---
title: Validate a custom connector template
description: "Step 2 of the custom connector example: validate the tool call template with the Agentware Go SDK, which reports every problem at once."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 42
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Validate a custom connector template

This is step 2 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware). With the Agentware Go SDK:

```go
package main

import (
    "fmt"
    "os"

    "github.com/haikeilabs/agentware/go/kei/calltemplate"
)

func main() {
    data, err := os.ReadFile("schemas/statuspage.tool-definition.v1.json")
    if err != nil {
        fmt.Fprintf(os.Stderr, "error reading file: %v\n", err)
        os.Exit(1)
    }

    tpls, err := calltemplate.Parse(data)
    if err != nil {
        // Every problem is reported in one joined error.
        fmt.Fprintf(os.Stderr, "validation failed:\n%v\n", err)
        os.Exit(1)
    }

    fmt.Printf("Validated %d templates:\n", len(tpls))
    for _, t := range tpls {
        fmt.Printf("  - %s (%s)\n", t.Name, t.Description)
    }
}
```

Output:

```
Validated 1 templates:
  - statuspage.list_incidents (List current incidents from the protected Statuspage)
```

Next: [register the tool with Kei](/kei/reference/register-a-connector-tool).
