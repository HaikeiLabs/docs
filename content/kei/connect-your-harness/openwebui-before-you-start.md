---
title: Before you set up Open WebUI with Kei
description: "What you need before you deploy the openwebui-kei image, and how Kei and the container connect."
type: read-and-use
product: kei
nav_group: Roll out to your organization
nav_order: 101
nav_parent: kei/connect-your-harness/openwebui
---

# Before you set up Open WebUI with Kei

Check these before you start [Set up Open WebUI with Kei](/kei/connect-your-harness/openwebui). The examples use a neutral customer, Acme, with a tool pack `acme_orders`. Replace the names, IDs and registry with your own.

## Before you start

- A Kei organization and workspace, and an owner or admin who can run `kei login`.
- The `kei` CLI. `kei directory-sync` needs a release newer than kei-cli v0.1.29.
- A secret manager your container platform can read (Azure Key Vault, AWS Secrets Manager, GCP Secret Manager, a Kubernetes Secret).
- A container platform that runs `linux/amd64` images and lets you set the container user.
- An OpenAI-compatible model endpoint for the model profile.

## How the pieces connect

```
Kei (control plane)                       your platform
┌─────────────────────────────┐           ┌──────────────── openwebui-kei container ───────────────┐
│ runtime installation        │◄─ token ──┤ kei-proxy: bootstrap, serve, heartbeat                  │
│   platform openwebui        │           │ boot: tool sync (PUT /api/v1/runtime/tools), seeding    │
│ agent + model profile       │── bundle ►│ Open WebUI + Kei Pipe + kei_guard + your tool pack      │
│ policies, users, groups     │◄─ audit ──┤                                                         │
└─────────────────────────────┘           └─────────────────────────────────────────────────────────┘
```

Next: [create the agent and the installation](/kei/connect-your-harness/openwebui-installation).
