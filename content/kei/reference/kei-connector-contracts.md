---
seo_title: "Kei connector contracts specification"
title: kei-connector-contracts, the platform specification
description: "What kei-connector-contracts contains: tool definition schemas, the call template validator, capabilities, providers, and conformance tests."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 60
---

# kei-connector-contracts, the platform specification

This is the specification layer of [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

The contracts repository (`kei-connector-contracts`) is the authoritative
definition of **what a protected tool call looks like**. It contains:

- **JSON Schemas** for tool definitions
  (`schemas/tool-definition.v1.schema.json`) and the stricter tool-call
  template profile (`schemas/tool-call-template.v1.schema.json`).
- **Shipped tool definitions** for every built-in connector
  (`schemas/*.tool-definition.v1.json`) — Linear, GitHub, Google Drive,
  Notion, Discord, Grafana, `http_api`, and more.
- **The `calltemplate` package** — a Go validator that reads a template file
  and returns every problem in one joined error. It checks for valid names,
  closed parameter schemas, correct transport metadata, and — critically —
  that no secret value or placeholder-impersonating credential has been
  embedded in the template.
- **The `schemas` package** — embeds all shipped schemas and tool definitions
  in an `embed.FS` so agents can load them without filesystem paths:

  ```go
  import "github.com/HaikeiLabs/kei-connector-contracts/schemas"

  data, _ := schemas.FS.ReadFile("github.tool-definition.v1.json")
  templates, err := calltemplate.Parse(data)
  ```

- **Capability declarations** — every connector operation maps to a named
  capability such as `issue.read`, `pull_request.write`, or `file.search`.
  The `contract` package defines the capability structure and the
  `ValidateCall` gate.
- **The `providers` package** — a stable, agent-consumable Go library of
  connector clients (see [The Go providers package](/kei/reference/go-providers-package)).
- **Conformance tests** — `calltemplate/calltemplate_test.go` and
  `conformance/tool_call_templates_test.go` pin the schemas, permissions,
  and transport fields against the hand-written definitions they replace.
