---
title: Capability targets
description: "How a capability: target matches a connector capability, and how capability names are built."
type: reference
product: kei
nav_group: Reference
nav_order: 61
nav_parent: kei/reference/tools-and-capabilities
---

# Capability targets

Part of [Tools and capabilities](/kei/reference/tools-and-capabilities).

A `capability:<name>` target matches a specific capability exposed by a connector. Capabilities represent discrete actions a connector supports. Connectors are behind a feature flag and may not be on for your organization.

| Pattern | Example | Matches |
| ------- | ------- | ------- |
| `capability:<name>` | `capability:pull_request.read` | The exact capability name `pull_request.read` |

Matching is **exact** — no wildcards. `capability:pull_request.read` does not match `capability:pull_request.write`.

## Connector capability naming

Connector capabilities follow a `<resource>.<operation>` naming convention:

| Connector | Example capabilities |
| --------- | ------------------- |
| GitHub | `pull_request.read`, `pull_request.write`, `issue.read`, `issue.write` |
| Google Drive | `file.read`, `file.write`, `folder.list` |
| Linear | `issue.read`, `issue.write`, `project.read` |

The exact capability set depends on the connector version. See the connector documentation for the full list.

## Best practices

- Use `capability:` targets for coarse access control at the connector-operation level.
- Use `tool:` targets for fine-grained control over specific registered operations.
- When a connector exposes read and write capabilities, consider allowing read and denying write as separate policies to give users read-only access.
- Test your tool and capability policies with `kei policy test` before syncing to coding agents.
