---
title: Run the Python example
description: "Run the minimal Python agent on your machine to see one allowed and one denied tool call, then point it at a live kei-proxy daemon."
type: read-and-use
product: agentware
nav_group: Get started
nav_order: 81
nav_parent: agentware/build/python
---

This is step 1 of [Set up a Python agent](/agentware/build/python). Start without Kei, then run the same agent against a real runtime.

## Run the allow and deny example

From the root of the [Agentware repository](https://github.com/haikeilabs/agentware), the minimal example starts the fake socket, makes one allowed and one denied request, and prints the result:

```sh
cd python
uv run python ../examples/python/minimal-harness/main.py --fake
```

Output:

```text
ALLOW tool=echo policy_id=fake-allow-echo
DENY tool=delete_everything reason_code=no_matching_policy hint=Add a policy for this target: kei policy create --group <group> --allow <target> --workspace <workspace>
```

Only proceed to the tool handler for an explicit allow. A socket or protocol failure fails closed.

## Try against a real kei-proxy

Point the socket path at a live `kei-proxy serve` daemon and drop `--fake`:

```sh
export KEI_RUNTIME_SOCKET_PATH=/run/kei-proxy/runtime.sock
export KEI_RUNTIME_TOKEN=<your runtime token>
uv run python ../examples/python/minimal-harness/main.py
```

For the complete working agent, see the [Python minimal agent example](https://github.com/haikeilabs/agentware/tree/main/examples/python/minimal-harness).
