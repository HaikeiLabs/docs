---
title: Sync a tools manifest with the CLI
description: "The alternative to socket registration: keep a kei.tool-manifest/v4 tools.json file and sync it with the kei CLI."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 25
nav_parent: agentware/build/runtime-setup
---

This is the alternative to [socket registration](/agentware/build/register-an-sdk-agent#register-tools-over-the-runtime-socket) in step 4 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup).

As an alternative, keep a `tools.json` manifest in the [`kei.tool-manifest/v4` format](https://github.com/HaikeiLabs/agentware/blob/main/docs/tool-manifest-versions.md) and sync it with the CLI. This needs `kei` 0.8.0 or later.

> **Warning:** By default, a sync replaces. Every tool this runtime installation registered that is not in the file is removed. To keep them, set `"sync_mode": "merge"` in the file.

```sh
kei harness sync --harness custom --manifest tools.json
```

The manifest is tool metadata, not a credential store or permission grant. The proxy and Kei policy determine whether a call is allowed. Keep credentials and customer payloads out of it.

Next: [when a new tool is ready](/agentware/build/when-a-new-tool-is-ready).
