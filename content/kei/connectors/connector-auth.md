---
title: Connector authentication
description: "How Kei authenticates connectors: SSO reuse, OAuth tiers, secret references, token exchange, service principals, and SAML, and where each credential lives."
type: reference
product: kei
nav_group: Connect data
nav_order: 6
---

# Connector authentication

An agent can act as itself or as the person using it. When it acts for a person, Kei applies that person's permissions to supported actions and the audit log records whose authority was used.

A connector's credential decides which account a call runs as. Kei keeps the credential out of your agent: it decides whether a call is allowed, and only on allow does it release the credential for that session. Authentication and authorization are separate questions — the credential model selects the account, while Kei policies decide whether the call is permitted at all.

## Credential models {#credential-models}

- [SSO reuse](/kei/connectors/connector-sso-and-oauth#sso-reuse) {#sso-reuse} (`sso_reuse`): the call runs as the person already signed in to the agent
- [OAuth](/kei/connectors/connector-sso-and-oauth#oauth) {#oauth} (`oauth`, tier 1 and tier 2): a user, or one shared account, consents to the provider
- [Secret references](/kei/connectors/connector-secret-references) {#secret-references} (`secret_ref`): the connector points to a secret in your backend
- Planned: [token exchange](/kei/connectors/planned-connector-auth#token-exchange) {#token-exchange}, [service-principal keys](/kei/connectors/planned-connector-auth#service-principal-keys) {#service-principal-keys}, and [SAML](/kei/connectors/planned-connector-auth#saml) {#saml}

## Compare the models {#compare-the-models}

- [Where each credential lives](/kei/connectors/where-connector-credentials-live) {#where-each-credential-lives}, who acts with it, and how it is released
- [Which connectors use which model](/kei/connectors/auth-model-by-connector) {#which-connectors-use-which-model}, and the account model of each

For which connectors are available today, see the [Connector catalog](/kei/connectors/connector-catalog). For how Kei checks each call, see [Connectors, explained](/kei/connectors/connectors-explained).
