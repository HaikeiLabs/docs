---
title: Grant query.run to a group
description: "Create and test the Kei policy that lets a group run read-only queries through a database connector."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 64
---

# Grant query.run to a group

This is step 5 of [Set up a database connector](/kei/connectors/database-connectors).

A connector does nothing until a policy allows a group to use it. Policy sources are groups (`group:<name>`, or `autogroup:member` and `autogroup:admin`), never individual email addresses.

```bash
kei policy create \
  --workspace my-workspace \
  --group analysts \
  --allow "connector:analytics-ro"
```

The connector's only capability is `query.run`, so allowing the connector allows read queries and nothing else. To keep some people out, add a deny. Any matching deny wins over every allow:

```bash
kei policy create \
  --workspace my-workspace \
  --group contractors \
  --deny "connector:analytics-ro"
```

Check the decision before an agent depends on it:

```bash
kei policy test "connector:analytics-ro" --workspace my-workspace --as group:analysts
```

If the agent runs SQL from its own tool, also [grant the database to that tool](/kei/connectors/grant-a-database-to-an-agent-tool).
