---
title: Custom connector example layout
description: "The directory layout of the custom connector example, and the single Agentware dependency in its go.mod."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 48
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Custom connector example layout

This is the layout of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after [the startup flow](/kei/reference/connector-startup-flow).

## Complete example directory structure

```
my-agent/
├── schemas/
│   ├── statuspage.tool-definition.v1.json   # custom connector
│   └── ...                                   # other connectors
├── main.go                                   # startup and serve
├── go.mod
└── go.sum
```

The `go.mod` depends only on Agentware:

```
require github.com/haikeilabs/agentware/go v0.21.0
```

No direct dependency on `kei-connector-contracts` is needed — Agentware wraps
it transparently.
