---
title: SSO reuse and OAuth
description: "How a Kei connector reuses SSO identity, and how tier 1 and tier 2 OAuth connectors keep their tokens."
type: reference
product: kei
nav_group: Connect data
nav_order: 100
---

# SSO reuse and OAuth

These are two of the models in [Connector authentication](/kei/connectors/connector-auth).

## SSO reuse

`sso_reuse` reuses the invoking user's existing SSO identity. The connector stores no provider-specific registration: the call runs as the person who is already signed in to the agent, and the identity comes from that session. It is the model for local bring-your-own agents such as Claude Code, which use SSO identity and no secret store, and it is one of the options for GitHub.

## OAuth

OAuth has two tiers.

- **Tier 1** is a hard-coded SSO app: one registration held by Haikei, shared by every organization that uses the connector. Gmail uses tier 1.
- **Tier 2** is a per-organization registration the customer brings. Linear uses tier 2, and Power BI uses an Entra on-behalf-of flow that is moving to token exchange.

In both tiers the user (or one shared organization account) completes the provider's consent screen through Kei, and the resulting tokens stay in the runtime's session memory — encrypted at rest, never printed by the CLI, never written to your agent. The token is released at call time over the runtime's owner-only Unix socket, so it exists only for the session it serves. The agent makes the provider call with it.

A connector can be **per user** — each user connects their own account — or **shared**, where one account serves every user of the connector. The catalog records the account model per connector.

OAuth scope handling follows the operation contract: each operation records the scopes it needs, and an agent requests only those scopes.
