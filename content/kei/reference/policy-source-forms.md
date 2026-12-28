---
title: Source forms in commands and older policies
description: "How to name a policy source in kei policy create and kei policy test, and what to use instead of legacy forms."
type: reference
product: kei
nav_group: Reference
nav_order: 42
nav_parent: kei/reference/policy-file-syntax
---

# Source forms in commands and older policies

This page adds to [Policy sources](/kei/reference/policy-sources) in [Policy file syntax](/kei/reference/policy-file-syntax).

## How source patterns are matched

For `kei policy create` (standing rules), the `--group` flag accepts a group name or an `autogroup:` prefix. Users, agents, and service principals reach a standing rule through a custom group; a direct subject belongs in an access grant, by ID:

```
kei policy create --group developers --allow "shell:git"
kei policy create --group autogroup:member --allow "shell:git log"
```

For `kei policy test`, use `--as` to specify the subject:

```
kei policy test --as group:developers "shell:git push"
```

## Legacy forms

| Legacy source | Current equivalent |
| ------------- | ------------------ |
| `*` (bare wildcard) | `*` (same) |
| Bare group name | `group:<name>` |
| `email:<address>`, `user:<id>`, `agent:<id>`, `org:<role>` (for source) | Do not use on new policies; put the principal in a custom group and name `group:<name>` |

Existing policies with these forms keep working until they are migrated to groups. An `email:` form is matched against the email of the resolved user — never an email supplied by the caller.
