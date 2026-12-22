---
title: Connect a data source
description: "Set up a connector in the Kei console: connect an account, review and approve its tools, and make it ready for agents."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 0
---

# Connect a data source

A connector links your workspace to one data source. Add it, connect an account, approve its tools, then let a group use it.

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

## Add, connect, and grant access {#add-connect-and-grant-access}

1. [Add a connector in the console](/kei/connectors/add-a-connector-in-the-console).
2. [Connect an account to it](/kei/connectors/connect-a-connector-account). Each user can also [connect their own](/kei/connectors/connect-a-connector-account#per-user-connection) {#per-user-connection}.
3. [Review and approve its tools](/kei/connectors/approve-connector-tools).
4. [Grant access in the console](/kei/connectors/grant-access-in-the-console).

The setup rail links to each step so you can return to review or adjust access later. The Grant access step is complete when an applicable policy exists. For broader workspace onboarding, start with [Sign in to Kei](/kei/get-started/sign-in). To set up or test the workspace a connector lives in, see [Set up a workspace](/kei/workspaces).

To do the same from the terminal, see [Grant a connector](/kei/connectors/grant-a-connector). For Postgres, Supabase, MySQL or SQL Server, see [Set up a database connector](/kei/connectors/database-connectors).

## Set up a provider {#set-up-a-provider}

- [Linear](/kei/connectors/connect-linear) {#linear}: register the OAuth app and connect the shared account.
- [Google Drive and Docs](/kei/connectors/connect-google-drive) {#google-drive-setup}: the scopes Kei asks for, and [who writes to Drive](/kei/connectors/connect-google-drive#who-writes) {#who-writes}.
- [Your own Google Cloud project](/kei/connectors/google-cloud-for-drive) {#set-up-drive-for-your-own-account}: turn on the Drive and Docs APIs and create the OAuth client.
- [Drive from local tools](/kei/connectors/google-drive-local-tools): use your own desktop client, and [fix quota project errors](/kei/connectors/google-drive-local-tools#quota-project-and-403-errors) {#quota-project-and-403-errors}.
- [Find a shared drive ID](/kei/connectors/find-a-shared-drive-id) {#find-a-google-shared-drive-id}: read it from the drive's URL.
- [Custom MCP server](/kei/connectors/mcp-connectors#custom-mcp-server-fields) {#custom-mcp-servers}: the slug, transport and issuer fields.
- [Credential store scope](/kei/connectors/set-a-shared-credential#credential-store-scope) {#credential-store-scope}: the organization default and workspace overrides.
