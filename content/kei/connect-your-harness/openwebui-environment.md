---
title: Set the Open WebUI container environment
description: "Step 6 of the Open WebUI setup: the environment variables the openwebui-kei container reads, and what the image sets for you."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 107
nav_parent: kei/connect-your-harness/openwebui
---

# Set the Open WebUI container environment

This is step 6 of [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui).

**Reference table:** Every environment variable the container reads {#environment-variables}

| Variable | Required | What it is |
| --- | --- | --- |
| `KEI_RUNTIME_TOKEN` | yes | The runtime credential, from your secret manager |
| `KEI_RUNTIME_CONTROL_PLANE_URL` | yes | The Kei control plane base URL |
| `WEBUI_SECRET_KEY` | yes | Open WebUI's secret key, from your secret manager. Without it the supervisor refuses to start. Replicas must share it |
| `KEI_OPENWEBUI_TOOLS_FILE` | no | Path inside the container to a `kei.tool-manifest/v4` YAML file. Needs v0.5.0 or later. Supply it during deployment and mount or inject it read-only |
| `KEI_PROXY_EGRESS_PROXY` | no | An HTTP proxy for `kei-proxy`'s calls to Kei, e.g. `http://localhost:1055`. Given to `kei-proxy` and the boot tool sync only, never to Open WebUI |
| `KEI_PROXY_NO_PROXY` | no | Hosts that bypass that proxy, e.g. `169.254.169.254`, plus the Kei control plane host if it is public |
| `KEI_PROXY_AUDIT` | recommended | `kei-proxy`'s audit spool path. Put it on a mounted volume, so a killed container doesn't lose unshipped records |
| `KEI_PROXY_HEARTBEAT_INTERVAL` | no | Heartbeat interval (default `1m`) |
| `KEI_PROXY_READY_TIMEOUT` | no | Seconds to wait for `kei-proxy`'s `/readyz` (default `60`) |

The image already sets `ENABLE_OPENAI_API=false`, `ENABLE_OLLAMA_API=false` and `ENABLE_DIRECT_CONNECTIONS=false`, so the Kei Pipe is the only model provider. Don't override them. Open WebUI's own settings (database, SSO, `WEBUI_URL`) are Open WebUI's; see its documentation.

On a fresh database there is no Open WebUI admin yet. The container starts, waits for the first admin to sign up, then installs the Kei functions. Until then nobody can chat, because there is no model provider.

Next: [provide the tools file](/kei/connect-your-harness/openwebui-tools-file).
