---
title: Tool call templates
description: "The tool call template profile: the rules every kei.tool-definition/v1 entry must meet before an agent can register it."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 61
nav_parent: kei/reference/kei-connector-contracts
---

# Tool call templates

This is part of the specification in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## Tool call template profile

A **tool call template** is a `kei.tool-definition/v1` entry read under the
stricter `tool-call-template.v1.schema.json` profile. Every template must:

1. Carry a tool schema in `parameters` — either a list of named parameters or
   a JSON Schema object with `type: object`, `additionalProperties: false`,
   and every `required` name present in `properties`.
2. Have a `permission`, `description`, a unique `name`, and no unknown fields.
3. If `binding.transport` is present: a valid HTTP method, a `url_template`,
   valid `auth.placement`, and every `{placeholder}` in the URL template
   covered by an `args` entry with `in: path`.
4. Contain **no secret** — no token-shaped values, no literal `Bearer`/`Basic`
   credential, no `user:pass@` in a URL, no secret-named key holding a literal
   value.

The Go validator (`calltemplate.Parse` or `calltemplate.LoadFile`) enforces
all of this plus the secret checks that JSON Schema cannot express.

Next: [how an agent imports and uses templates](/kei/reference/use-tool-call-templates).
