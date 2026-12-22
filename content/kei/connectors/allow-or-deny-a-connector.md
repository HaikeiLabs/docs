---
title: Allow or deny a connector
description: "Create Kei policies that let a group use a connector, limit it to some capabilities, or deny it."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 35
---

# Allow or deny a connector

This is step 4 of [Grant a connector](/kei/connectors/grant-a-connector).

Create a policy that allows a group to use the connector's capabilities. A connector binding only wires the connector into a workspace; access to it comes from a policy:

```bash
kei policy create \
  --group developers \
  --allow "connector:crm" \
  --workspace my-workspace
```

To restrict access to specific capabilities:

```bash
# Allow only read operations on the crm connector
kei policy create \
  --group developers \
  --allow "capability:http.get" \
  --workspace my-workspace
```

The capability name for an `http_api` connector is derived from the HTTP method: `http.get`, `http.head`, `http.post`, and `http.patch`. To see a connector's registered capabilities, use `kei connectors get <slug> --json`.

To deny access for a specific group:

```bash
kei policy create \
  --group contractors \
  --deny "connector:crm" \
  --workspace my-workspace
```

When several policies match, any matching deny wins over every allow. See [How Kei decides](/kei/reference/how-kei-decides).
