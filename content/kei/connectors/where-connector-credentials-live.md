---
title: Where each credential lives
description: "For each Kei credential model: who acts with it, where the credential lives and how it is released."
type: reference
product: kei
nav_group: Connect data
nav_order: 103
---

# Where each credential lives

This table compares the models in [Connector authentication](/kei/connectors/connector-auth).

| Model | Who acts | Where the credential lives | Released how |
| ----- | -------- | -------------------------- | ------------ |
| `sso_reuse` | The invoking user | The existing SSO session | With the session |
| `oauth` (tier 1 or tier 2) | The connected user, or one shared organization account | Runtime session memory | Per session, over the owner-only Unix socket |
| `secret_ref` / `opaque_ref` | The connector's shared account | The installation's one configured secret backend (`KEI_SECRETS_BACKEND`) | Per session, after an allow |
| `kei_token_exchange` (planned) | The invoking user | Exchanged by the runtime; the agent sees only a short-lived token | Per call |
| `service_principal_key` (planned) | The service principal | The installation's configured secret backend | Per session, after an allow |
| `saml` (planned) | A person signing in to Kei | The identity provider session | Not a connector credential |
