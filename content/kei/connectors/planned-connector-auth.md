---
title: Planned credential models
description: "Credential models Kei is building: token exchange, service-principal keys and SAML."
type: reference
product: kei
nav_group: Connect data
nav_order: 102
---

# Planned credential models

These models in [Connector authentication](/kei/connectors/connector-auth) are planned. You cannot use them yet.

## Token exchange

Planned — `kei_token_exchange`. For enterprise setups where a long-lived credential should not reach the agent at all, Kei will exchange the stored credential for a short-lived token scoped to the call. The agent receives only that short-lived token, which expires quickly and is valid only for the session it was issued for. The long-lived credential stays in the runtime.

## Service-principal keys

Planned — `service_principal_key`. For providers that authenticate with a service principal or service account — Snowflake is the first planned connector — the key lives in the installation's configured secret store, and the connector references it the same way a secret reference works. The key-pair JWT is minted agent-side, and the key is never pasted into the console or written to an agent config file.

## SAML

Planned — `saml`. SAML is an identity method, not a connector credential: it is how your people sign in to Kei through your enterprise identity provider. SAML sign-in decides who a user is in Kei; it does not authenticate a connector to an external service. Connector credentials still use one of the models in [Connector authentication](/kei/connectors/connector-auth).
