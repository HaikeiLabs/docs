---
title: Custom connector startup flow
description: "Step 5 of the custom connector example: the full startup flow, from pinned schemas through one registration to serving tool calls."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 47
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Custom connector startup flow

This is step 5 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## The full startup flow

```mermaid
flowchart LR
    A["Build time: pin contracts version<br/>copy schemas/ into image"] --> B
    B["Startup: read template files<br/>select entries by name"] --> C["calltemplate.Parse()<br/>validate every entry"]
    C -- "error" --> D["Fail loudly<br/>do not register partial set"]
    C -- "ok" --> E["calltemplate.ToToolSpecs()<br/>convert to ToolSpec"]
    E --> F["toolsync.Sync()<br/>register in ONE call"]
    F -- "error" --> D
    F -- "ok" --> G["Serve: accept tool calls"]
    G --> H["LLM calls tool → agent sends<br/>kei-proxy authorize"]
    H -- "deny" --> I["Return deny to LLM"]
    H -- "allow" --> J["(1) BuildRequest from template + args<br/>(2) Inject credential from runtime<br/>(3) Execute provider call<br/>(4) Return response to LLM"]
```

Then lay out [the example directory](/kei/reference/connector-example-layout).
