---
title: Connect Google Drive
description: "The OAuth scopes the Google Drive and Docs connector asks for, and how Kei policies limit what an agent may write."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 15
---

# Connect Google Drive

Google Drive and Docs is a built-in connector. To add it to a workspace, see [Connect a data source](/kei/connectors/connectors).

## Scopes {#scopes}

The Google Drive & Docs connector asks for these OAuth scopes:

- `https://www.googleapis.com/auth/drive`
- `https://www.googleapis.com/auth/documents`
- `openid` and `email`

Connections made before this scope change keep the old read-only grant. Reconnect Google Drive in the console to grant the new scopes.

Each user connects their own Google Drive account. Kei does not store the user's access token in plain text, and the CLI never prints it.

## Who writes {#who-writes}

Kei never writes to Drive. The agent performs a Drive write with the user's token, after `kei-proxy authorize` allows the call and the user confirms the change. The broad scopes do not decide what an agent may do: Kei policy does. Grant each agent only the Drive capabilities it needs, such as `drive.search`, `docs.read`, `drive.doc.create` or `drive.doc.update`.

Claude Code and Codex can call the Drive REST API with the user's token after confirming the intended change. Pydantic agents use `drive_create_doc` and `drive_update_doc`; the agent presents the preview and asks the user to confirm before committing the write.
