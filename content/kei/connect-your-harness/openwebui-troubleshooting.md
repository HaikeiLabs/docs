---
title: Troubleshoot Open WebUI with Kei
description: "Symptoms, causes, and fixes for the openwebui-kei container: boot failures, tool sync errors, unlinked users, denials, and missing models."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 112
nav_parent: kei/connect-your-harness/openwebui
---

# Troubleshoot Open WebUI with Kei

These are the common problems with [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui).

**Reference table:** Symptom, cause and fix for each problem {#problems}

| Symptom | Cause | Fix |
| --- | --- | --- |
| A tool call is refused `tool is not registered in the policy bundle` (`tool_not_registered`) | Kei hasn't got the tool: the definition or implementation is missing, a tool sync failed, or the bundle hasn't refreshed yet | Check the boot log for `tool sync: registered N tool(s)`, compare the registered names with the refused name, wait one bundle poll and check `policy show`. A permit doesn't help until the tool is registered. See [release.md](https://github.com/HaikeiLabs/kei-openwebui/blob/main/docs/release.md#troubleshooting-tool-is-not-registered-in-the-policy-bundle) |
| The container won't start because the configured tool file is invalid or cannot be loaded | The file is missing, unreadable, invalid, empty or names an unavailable implementation or method | Correct the manifest and restart; the loader fails closed before Open WebUI serves |
| The container won't start: `tool sync with Kei failed: PUT /api/v1/runtime/tools failed after 5 attempt(s): HTTP 401 ...` | The runtime token is wrong, or was rotated | Put the current credential in the secret manager and restart |
| The same, with `HTTP 404` | `KEI_RUNTIME_CONTROL_PLANE_URL` is wrong (for example it ends in `/api/v1`), or the control plane doesn't serve the tool sync route | Use the base URL with no path. If it is right, ask Haikei |
| The same, with `HTTP 409` | A tool name is already registered in the workspace by an admin or another installation | Rename the tool, or remove the other registration in the console |
| The same, with a network error | Egress | Set `KEI_PROXY_EGRESS_PROXY`, or add the control plane host to `KEI_PROXY_NO_PROXY` if it is public |
| The container won't start: `KEI_RUNTIME_STATE_DIR (...) is not a writable directory` | The container runs as a UID other than 10001 | Run as 10001:10001 and give mounted volumes that owner |
| The container won't start: `WEBUI_SECRET_KEY is not set` | No Open WebUI secret key | Set `WEBUI_SECRET_KEY` from the secret manager |
| The container won't start: `kei-proxy runtime bootstrap failed` | The token or control plane URL is wrong, the installation was deleted, or egress is blocked | Check the token and URL; `kei bot status --installation <id>` |
| A user is told their account isn't linked (`Refused (identity.unlinked)`) | Their Open WebUI user isn't linked to a Kei user | They open the claim link Open WebUI showed them and sign in to Kei. With no link, an admin checks `kei users remote-identities list <user>` |
| The audit shows a user's calls as the installation's owner, marked **via installation**, and they're denied | The call had no session user: the Open WebUI user is unlinked, so the row falls back to the installation subject (who set up the runtime) | Link the user (claim link). Their next calls show under their own Kei user |
| A call is denied although a permit exists | The user isn't in the permit's group, the permit isn't bound to the chat agent, or the bundle hasn't refreshed | Check the user's groups and the permit's agent; wait one poll and check `policy_revision` with `policy show` |
| No models in Open WebUI's model list | `kei-proxy` isn't ready, the agent has no model profile, or nobody holds a `model:invoke` permit | `kei model-profiles assignment --workspace <ws> --agent <id>`; add a `model:invoke` permit; check `/v1/models` ([Verify](/kei/connect-your-harness/openwebui-verify), check 4) |
| A chat turn fails with `Kei governance is unavailable, so this request was not sent` | The `kei_guard` filter found `kei-proxy` not ready | Check the container log for `kei-proxy` errors; the container exits if `kei-proxy` dies |
| The boot log warns `tool sync: <toolkit>.<method> is left out of the manifest: ...` | No declaration is matched to that `Tools` method. Either Kei really doesn't check it, or its tool name doesn't follow `<prefix>.<method>` and names no `method` | From v0.1.3, set the declaration's `method` to the method that runs it. Before v0.1.3, the warning is diagnostic only if the registered count is right and each method sends its declared name; otherwise declare the tool or rename it after its method |
