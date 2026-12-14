---
title: Find a Google shared drive ID
description: "Read a Google shared drive ID from its URL, and tell it apart from a folder ID or My Drive."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 18
---

# Find a Google shared drive ID

Use this when a Drive connector from [Connect a data source](/kei/connectors/connectors) asks for a Drive ID.

Open the shared drive under **Shared drives** in Google Drive. Its ID is the last segment of its URL. For example, `https://drive.google.com/drive/u/1/folders/0AExampleSharedDrive01` has the shared drive ID `0AExampleSharedDrive01`.

Shared drive IDs start with `0A`. Folder IDs inside a drive usually start with `1`; they identify folders and are not shared drive IDs.

The URL `https://drive.google.com/drive/u/0/my-drive` opens **My Drive**, which has no shared drive ID. Leave the Drive ID field blank to use My Drive and every shared drive the signed-in user can access.

The `/u/N/` segment identifies a Google account in the browser. At OAuth consent, choose the same account whose Drive URL you used.
