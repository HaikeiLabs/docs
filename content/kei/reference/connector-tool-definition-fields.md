---
seo_title: "Connector tool definition fields"
title: What the custom connector tool definition declares
description: "Step 1, continued: what the custom connector tool definition declares, from its permission gate to its auth placement."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 41
nav_parent: kei/reference/write-a-connector-tool-definition
---

# What the custom connector tool definition declares

This continues step 1 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after you [write the tool definition](/kei/reference/write-a-connector-tool-definition).

The template declares:

- A permission gate (`statuspage.read`) that the policy bundle checks
- An HTTP GET to `https://api.statuspage.io/v1/pages/{page_id}/incidents`
- Two query parameters (`page`, `per_page`) mapped from tool arguments
- An auth placement — the agent injects the credential into the
  `Authorization: OAuth <token>` header after the allow. The template
  holds only the placement metadata, never the credential value.

Next: [validate the template](/kei/reference/validate-a-connector-template).
