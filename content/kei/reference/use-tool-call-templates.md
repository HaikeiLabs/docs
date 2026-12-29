---
title: How an agent imports and uses templates
description: "How an agent pins a contracts version, loads and validates tool call templates at startup, registers them, and uses them after an allow."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 62
nav_parent: kei/reference/kei-connector-contracts
---

# How an agent imports and uses templates

This is part of the specification in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## How an agent imports and uses templates

An agent pins a contracts version into its image at build time (the same way
it pins `kei-proxy.version`). At startup it reads the template files it needs,
validates them, and either proceeds or aborts loudly. A template that fails
validation is a startup error — the agent must not register a partial set.

1. **Build time:** pin a contracts version (a git tag) in the image, for
   example a `kei-connector-contracts.version` file next to `kei-proxy.version`,
   and copy `schemas/` from that tag into the image.
2. **Startup:** for each function the agent runs, name the tools it needs.
   Read the matching `schemas/<connector>.tool-definition.v1.json` files and
   select entries by `name`. A missing name is a startup error.
3. **Validate:** call `calltemplate.Parse(data)` or
   `calltemplate.LoadFile(path)`. Every problem is reported in one joined
   error — fix all of them before proceeding.
4. **Register:** convert the validated templates to tool specifications and
   sync them to Kei in **one** registration. Any validation or sync error
   aborts startup loudly.
5. **After an allow:** look up the template by tool name, fill `url_template`
   placeholders and `args` from the tool arguments, apply any encoding
   (for example `base64`), then inject the credential that the runtime
   released at the `auth.placement` / `auth.name` / `auth.scheme` the
   template declares. The template itself never holds a credential.

The [tool call templates design](https://github.com/HaikeiLabs/kei-connector-contracts/blob/main/docs/tool-call-templates.md) has the full rationale.
