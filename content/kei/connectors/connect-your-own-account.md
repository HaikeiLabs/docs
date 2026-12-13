---
title: Connect your own account
description: "Create a per-user connector with the kei CLI and connect your own account to it."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 32
---

# Connect your own account

This is step 2 of [Grant a connector](/kei/connectors/grant-a-connector), for an OAuth connector where each user connects their own account.

Each user signs in from their agent or with the kei CLI. Open the connector in the console, choose **Connect**, and complete the OAuth flow.

With the CLI, create the connector with `--account-model per_user`, then connect your own account:

```bash
kei connectors create --provider gmail --name my-gmail --account-model per_user --workspace my-workspace
kei connectors connect <CONNECTOR_ID> --workspace my-workspace
```

- **Use the connector ID.** `connect` accepts only the ID, although its help in kei v0.6.9 says `NAME`. `create` prints it as `Connector instance ID`, and `kei connectors list --workspace my-workspace` shows it later.
- **Without a terminal, add `--yes` to `create`.** A script or an agent cannot answer the confirmation, so the command exits without creating anything. Check the workspace and who gets access first: by default, everyone in the workspace may use the connector.
- **If `create` reports `credential store not ready`,** kei v0.6.9 is checking for a [credential store](/kei/runtime/secret-manager), even though Kei holds the OAuth tokens for this kind of connector.
- **Choose the right Google account.** Your browser may be signed in to several. Pick the account the agent should read. When the connection succeeds, the CLI prints the account's email address if the provider returned one; check it.
- **Google may say it hasn't verified the app.** Check that you opened the link that `kei connectors connect` printed and that the permissions match what you expect. If anything looks wrong, stop and ask your Kei administrator. Your Google Workspace administrator can also block the app.

Next: [Test a connector](/kei/connectors/test-a-connector).
