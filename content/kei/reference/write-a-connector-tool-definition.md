---
title: Write a custom connector tool definition
description: "Step 1 of the custom connector example: write a kei.tool-definition/v1 file with a permission, parameters, and HTTP transport metadata."
type: read-and-use
product: kei
nav_group: Reference
nav_order: 1020
---

# Write a custom connector tool definition

This is step 1 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware): a connector for a fictional `statuspage.io`-style API. Create `schemas/statuspage.tool-definition.v1.json`:

```json title="schemas/statuspage.tool-definition.v1.json"
[
  {
    "schema": "kei.tool-definition/v1", "name": "statuspage.list_incidents",
    "description": "List current incidents from the governed Statuspage",
    "parameters": [
      { "name": "page_id", "description": "ID of the Statuspage page", "type": "string", "required": true },
      { "name": "page", "description": "Page number (starts at 1)", "type": "integer", "required": false, "default": 1 },
      { "name": "per_page", "description": "Incidents per page", "type": "integer", "required": false, "default": 25 }
    ],
    "permission": "statuspage.read", "category": "statuspage",
    "service": "statuspage", "version": "1.0.0",
    "tags": ["incidents-read", "governed-connector"],
    "binding": {
      "connector_id": "conn_statuspage_1",
      "transport": {
        "method": "GET",
        "url_template": "https://api.statuspage.io/v1/pages/{page_id}/incidents",
        "auth": { "placement": "header", "name": "Authorization", "scheme": "OAuth" },
        "args": {
          "page_id": { "in": "path" },
          "page": { "in": "query", "name": "page" },
          "per_page": { "in": "query", "name": "per_page" }
        }
      }
    }
  }
]
```

The template declares a permission gate (`statuspage.read`) that the policy bundle checks, an HTTP GET to `https://api.statuspage.io/v1/pages/{page_id}/incidents`, two query parameters (`page`, `per_page`) mapped from tool arguments, and an auth placement: the agent injects the credential into the `Authorization: OAuth <token>` header after the allow. The template holds only the placement metadata, never the credential value. Next: [validate the template](/kei/reference/validate-a-connector-template).
