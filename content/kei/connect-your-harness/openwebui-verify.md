---
title: Verify the Open WebUI deployment
description: "Step 8 of the Open WebUI setup: check the boot log, the tool export, the policy bundle, and the models from inside the container."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 110
nav_parent: kei/connect-your-harness/openwebui
---

# Verify the Open WebUI deployment

This is step 8 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). Get a shell in the running container (`docker exec -it <container> bash`, `kubectl exec -it <pod> -- bash`, or `az containerapp exec ... --command bash`). Never print `KEI_RUNTIME_TOKEN`; the commands below use it in place.

1. **The boot log** shows the sync:

```
kei-seed: tool sync: registered 2 tool(s) with Kei at /api/v1/runtime/tools (added=2, removed=0, unchanged=0, updated=0)
```

followed by `kei-seed: Kei functions seeded (...)`.

2. **The export** lists your tools under the names you'll write policies for:

```bash
python -m kei_openwebui.boot --export-manifest
```

3. **The bundle** holds them, about a minute after boot:

```bash
"$KEI_PROXY_PATH" policy show
```

`tool_count` includes your tools. `state`, `policy_revision` and `last_success` show the bundle is current.

4. **The models** the agent's profile gives the Pipe:

```bash
printf 'header = "Authorization: Bearer %s"\n' "$KEI_RUNTIME_TOKEN" | \
  curl --config - -sS --unix-socket "$KEI_RUNTIME_SOCKET_PATH" http://localhost/v1/models; echo

Next: [test an allowed and a denied call](/kei/connect-your-harness/openwebui-test-calls).
