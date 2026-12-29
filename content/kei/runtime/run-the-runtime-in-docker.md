---
title: Run the runtime in Docker
description: "Install kei-proxy in a Discord bot container, give it its credential, and keep it running beside the bot."
type: read-and-use
product: kei
nav_group: Runtime
nav_order: 41
nav_parent: kei/runtime/tenant-runtime
---

# Run the runtime in Docker

This page installs the [Tenant-side connector runtime](/kei/runtime/tenant-runtime) for a Discord bot in Docker.

Keep the connector runtime in the Discord bot's container and host. Protected tool calls invoke the runtime locally as a subprocess; they do not use a network listener, so do not expose a port or place the runtime in a separate sidecar container.

Run the command on [Install the kei CLI](/kei/get-started/install-the-cli) in the image build. As root it installs `kei` and `kei-proxy` to `/usr/local/bin`; `--proxy-only` installs just the runtime. Check it in the image:

```sh
kei-proxy help
```

An organization administrator creates a runtime installation in the web app or with the supported administrator CLI. Put the runtime credential in the container platform's secret store and inject it as `KEI_RUNTIME_TOKEN`; configure the fixed control-plane URL `https://app.haikeilabs.com`. The runtime reports its version from the binary build, so do not set `KEI_RUNTIME_VERSION`. Agent, organization, workspace, and installation identity are supplied through the authenticated runtime identity handshake. The installation ID is a non-secret identifier, not the credential.

Before the bot accepts work, run `kei-proxy runtime bootstrap`. Keep `kei-proxy runtime heartbeat --interval 1m` running under the container's process supervisor alongside the bot. The bot's Agentware middleware invokes the runtime for protected tool calls. Keep provider credentials in the container's protected secret store; never bake secrets into the image or pass them as arguments.

For how the runtime credential works, see [What the runtime credential is](/kei/runtime/runtime-credential#runtime-credential). If bootstrap fails inside the container, see [Troubleshoot setup](/kei/get-started/troubleshooting).

If your connector secrets live in your own AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager, see [Read connector secrets from your secret manager](/kei/runtime/secret-manager).

For Open WebUI, the published `openwebui-kei` image already runs the connector runtime in its own container: see [Open WebUI with Kei](/kei/connect-your-harness/openwebui).

Next: [check that policies are enforced](/kei/runtime/check-policy-enforcement).
