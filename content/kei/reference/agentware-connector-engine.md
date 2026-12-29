---
title: The Agentware connector engine
description: "How Agentware loads and validates tool call templates and turns them into tool registrations, without a contracts dependency."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 80
---

# The Agentware connector engine

This is the SDK layer of [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

The [Agentware SDK](https://github.com/HaikeiLabs/agentware) wraps
kei-connector-contracts so that agents import only Agentware types and
never depend on contracts directly. It provides the generic engine that:

1. **Validates and loads tool call templates** — `calltemplate.Parse`,
   `LoadFile`, and `ParseFS` are thin wrappers over the contracts package.
   The public API exposes only Agentware types (`calltemplate.Template`,
   `calltemplate.Binding`, etc.):

   ```go
   import "github.com/haikeilabs/agentware/go/kei/calltemplate"

   tpls, err := calltemplate.Parse(data)
   // or from an fs.FS:
   tpls, err := calltemplate.ParseFS(schemas.FS, "linear.tool-definition.v1.json")
   ```

2. **Converts templates to tool registrations in one sync** —
   `calltemplate.ToToolSpecs` converts validated templates to
   `[]toolspec.ToolSpec`, ready for one-shot manifest registration through
   `toolsync.Sync` or `SocketRegistrar.Send`. Each template becomes a
   connector-bound tool with the required capabilities derived from its
   `permission` field:

   ```go
   specs, err := calltemplate.ToToolSpecs(tpls, "my-agent-id")
   // specs is []toolspec.ToolSpec. Set a Plan on each spec, then build the
   // manifest with toolspec.MarshalManifestV4 and send it with toolsync.Sync.
   ```

Then it [builds the provider call and syncs the manifest](/kei/reference/agentware-build-and-sync), and [wraps contracts so you never import them](/kei/reference/why-agentware-wraps-contracts).
