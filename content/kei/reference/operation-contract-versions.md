---
title: Operation ids and contract versions
description: "How operation ids work as policy targets, and how operation contracts change within a version and across versions."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 64
nav_parent: kei/reference/kei-connector-contracts
---

# Operation ids and contract versions

This is part of the specification in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after [operation contracts](/kei/reference/operation-contracts).

Operation ids are policy targets under the existing dot-segment matching:
`connector:github.*` matches `github.issues.get`, and `connector:github.contents.*`
matches only the contents operations. No policy schema change is needed.

Contracts are additive within a version and `buf breaking` enforces it; a
breaking change takes a v2. Runtime unmarshal discards unknown fields so a
provider can add a key without breaking a release, while a strict drift check
uses the same synthetic fixtures to catch a payload that no longer fits the
declared shape. Fixtures are synthetic or sanitized only — never customer data
and never a credential value.
