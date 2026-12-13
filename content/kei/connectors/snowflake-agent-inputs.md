---
title: What the agent needs for Snowflake
description: "The account, user and private key an agent needs to mint a Snowflake JWT, and the request it sends."
type: reference
product: kei
nav_group: Connect data
nav_order: 74
---

# What the agent needs for Snowflake

This page continues [Create Snowflake access](/kei/connectors/create-snowflake-access), part of [Set up a database connector](/kei/connectors/database-connectors).

The Agentware Snowflake helper (`connectors/snowflake` in Go, `haikeilabs.agentware.connectors.snowflake` in Python, `snowflakeJwt` in TypeScript) mints the JWT from three inputs:

| Input | Example | Secret? |
| --- | --- | --- |
| Account identifier | `MYORG-MYACCOUNT` (organization form, with a hyphen) or an account locator such as `XY12345` | No |
| User | `KEI_SVC` | No |
| Private key | The unencrypted PKCS#8 or PKCS#1 PEM | Yes: keep it in your secret store |

The helper upper-cases the account and user and caps the token's lifetime at one hour. It makes no network calls. Pass the account as `ORG-ACCOUNT`, not `ORG.ACCOUNT`, and never as a `snowflakecomputing.com` host name.

How these inputs are laid out in the stored secret is set by the Snowflake connector template. This section will name the secret's fields when the template ships.

The agent then calls `POST https://<account>.snowflakecomputing.com/api/v2/statements` with `Authorization: Bearer <token>` and `X-Snowflake-Authorization-Token-Type: KEYPAIR_JWT`, with the warehouse and role in the request body, and returns a `RunQueryResponse` with the dialect `DIALECT_SNOWFLAKE`.
