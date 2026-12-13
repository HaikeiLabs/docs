---
title: Test a connector
description: "Check that a Kei connector can authenticate and reach its service with kei connectors test."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 34
---

# Test a connector

This is step 3 of [Grant a connector](/kei/connectors/grant-a-connector): check the connection before you write a policy.

Verify the connector is reachable and credentials are valid:

```bash
kei connectors test <slug> --workspace my-workspace
```

If the test fails, check the connector configuration, credential reference, and network reachability. A passing test means the connector can authenticate and reach the service.

## Best practices

- Start with a broad `connector:<slug>` allow for the team that owns the service, then add capability-specific policies for finer control.
- Use `--no-default-access` on creation if you prefer to grant access explicitly rather than relying on the default admin policy.
- Test the connector with `kei connectors test` before creating policies, so you know credential issues are separate from policy issues.
- For MCP connectors, use `mcp:<slug>` to grant access to the whole server or `mcp:<slug>.<tool>` for individual tools.

Next: [Allow or deny a connector](/kei/connectors/allow-or-deny-a-connector).
