---
title: Use Google Drive from local tools
description: "Create your own desktop OAuth client for gcloud, scripts and coding agents, and fix Google Drive quota project errors."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 17
---

# Use Google Drive from local tools

This page continues [Set up Google Cloud for Drive](/kei/connectors/google-cloud-for-drive), part of [Connect a data source](/kei/connectors/connectors).

## Create a desktop client {#create-a-desktop-client}

For local tools (gcloud, scripts, Claude Code or Codex on your machine), create your own **Desktop app** client under **Credentials → Create client → Desktop app** and download its JSON file. gcloud's built-in client is blocked from the full `drive` scope ("access blocked" when it requests the scope), so local tools must use your own client:

```sh
gcloud auth application-default login \
  --client-id-file=<path-to-client.json> \
  --scopes=https://www.googleapis.com/auth/drive,https://www.googleapis.com/auth/cloud-platform
```

The client JSON file holds a client secret. Keep it outside every repository and never commit it.

## Quota project and 403 errors {#quota-project-and-403-errors}

User OAuth credentials need a quota project. Configure `GOOGLE_QUOTA_PROJECT` for the agent or the runtime, or send it on each request with the `x-goog-user-project` header. If Drive returns a 403 requiring a quota project or reports `SERVICE_DISABLED`, set the quota project and enable the Drive API in that project:

```sh
gcloud auth application-default set-quota-project <project-with-Drive-API>
```

When making API calls, include `x-goog-user-project: <project-id>`.
