---
title: Try a Go agent without Kei
description: "Run a Go agent against the fake kei-proxy socket from the Agentware repository, with one allowed and one denied tool call."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 63
nav_parent: agentware/build/go
---

This is step 3 of [Set up a Go agent](/agentware/build/go). It runs the program from [Authorize a tool call in Go](/agentware/build/authorize-a-tool-in-go) against a fake socket, so you need no Kei account.

From the root of the [Agentware repository](https://github.com/haikeilabs/agentware), start the fake socket in one terminal:

```sh
python3 fixtures/kei/fake-kei-proxy-socket.py ./.runtime.sock --audit ./.runtime-audit.jsonl
```

In another terminal, run with `KEI_RUNTIME_SOCKET_PATH` pointing to that socket and `KEI_RUNTIME_TOKEN=offline-example-token`. The fake permits `echo` and denies `delete_everything`.

For the complete working agent layout, see the [Go minimal agent example](https://github.com/haikeilabs/agentware/tree/main/examples/go/minimal-harness).

Next: [connect the agent to a real Kei runtime](/agentware/build/runtime-setup).
