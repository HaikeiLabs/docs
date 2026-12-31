---
title: Provide the Open WebUI tools file
description: "Step 7 of the Open WebUI setup: give the container a kei.tool-manifest/v4 tools file at deployment, and how it is registered at boot."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 108
nav_parent: kei/connect-your-harness/openwebui
---

# Provide the Open WebUI tools file

This is step 7 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). To provide tool specs from a file, set `KEI_OPENWEBUI_TOOLS_FILE` to the file path inside the
container. Your deployment CI/CD can generate or retrieve the file during deployment and mount it
read-only, or use the platform's equivalent file injection. Keep it outside the image. The plugin
reads and registers it once at boot; changes take effect after restart.

> **Note:** The v4 tools file below needs `openwebui-kei` v0.5.0 or later. Earlier releases cannot read it.

> **Warning:** Each start replaces this installation's tools. A tool you registered before that is not in the file is removed from Kei.

Write the file in the [`kei.tool-manifest/v4` format](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md). For example:

```yaml title="tools.yaml"
schema: kei.tool-manifest/v4
sync_mode: replace
tools:
  - name: acme.orders.list_orders
    service: acme_orders
    source: orders_api
    operation_class: read
    description: List recent orders for the signed-in Acme account.
    route:
      harness_executor:
        executor: openwebui
        registration: acme.orders.list_orders
```

`sync_mode` is optional. The only value this image accepts is `replace`. Every tool here uses a
`harness_executor` route, so it has no `plan`.

Kei accepts only v4 manifests, and v0.5.0 and later of the image refuse v3 files. Change the file and the image in the same deployment. The format's v2 and v3 were sunset on 2026-12-11; see [how to move a file to v4](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-v3.md).

Next: [how the container loads tools](/kei/connect-your-harness/openwebui-tool-loading).
