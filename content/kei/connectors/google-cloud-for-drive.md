---
title: Set up Google Cloud for Drive
description: "Set up Drive and Docs access in your own Google Cloud project: APIs, scopes, audience and the OAuth client for Kei."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 16
---

# Set up Google Cloud for Drive

Use these steps when you set up Drive and Docs access in your own Google Cloud project. They are part of [Connect a data source](/kei/connectors/connectors).

1. Create or select a GCP project.
2. Enable the Drive API and the Docs API for that project:

   ```sh
   gcloud services enable drive.googleapis.com docs.googleapis.com --project <project-id>
   ```

3. Open **Google Auth Platform → Data Access** and add the `https://www.googleapis.com/auth/drive` and `https://www.googleapis.com/auth/documents` scopes to the consent screen.
4. Choose the **Audience**:
   - **Internal** works immediately for accounts in your Google Workspace domain.
   - **External** with these restricted scopes needs Google app verification and a CASA security assessment before users outside your domain can consent.
5. For the Kei connector, create a **Web application** OAuth client and add Kei's redirect URI. Put the client ID and client secret in the connected secret manager. Never paste either value into the console UI or commit it to a repository.
6. Set the quota project (see [Quota project and 403 errors](/kei/connectors/google-drive-local-tools#quota-project-and-403-errors)).
7. Connect Google Drive in the Kei console, or reconnect it if you connected before the scope change.

To use Drive from gcloud, scripts, Claude Code or Codex on your machine, also [create a desktop client](/kei/connectors/google-drive-local-tools).
