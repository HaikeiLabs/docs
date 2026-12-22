---
title: Connectors, explained
description: "What a Kei connector is, how it links an external service such as GitHub, Linear, or an MCP server, and how Kei checks each call."
type: reference
product: kei
nav_group: Connect data
nav_order: 5
---

# Connectors, explained

Kei lets you decide which business systems an agent can reach. Connector payloads and credentials stay in your environment; Kei holds the connector registration and the rules. See the [catalog](/kei/connectors/connector-catalog) for each connector's status.

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

## How connectors work

1. An admin creates a connector in the workspace and configures its credentials.
2. The connector registers its capabilities — the operations an agent can call.
3. An admin creates a policy that allows a group to use those capabilities.
4. When an agent makes a call, Kei checks whether a matching policy exists and returns allow or deny.
5. On allow, the agent performs the request using the connector's stored credential.

Credentials stay in your environment — your secret manager, an OAuth token issued to your user, or a service account key. Kei never stores secret material in plain text and never performs data operations itself.

## Parts of a connector {#parts-of-a-connector}

- Connector kinds: [native](/kei/connectors/native-connectors) {#connector-kinds}{#native-connectors}, [MCP](/kei/connectors/mcp-connectors) {#mcp-connectors}, and [generic HTTP APIs](/kei/connectors/http-api-connectors) {#httpapi-generic-rest-api}
- [Operation contracts](/kei/connectors/operation-contracts) {#operation-contracts}: the typed requests and responses, and [who writes](/kei/connectors/operation-contracts#who-writes) {#who-writes}
- [Names and labels](/kei/connectors/connector-names-and-labels) {#connector-identity-and-labels}: what a policy targets
- [Credentials](/kei/connectors/connector-credentials) {#credentials}: how each kind of credential is stored

## Learn more

- [Connector catalog](/kei/connectors/connector-catalog): every connector, its kind, and its status
- [Connector authentication](/kei/connectors/connector-auth): how each credential model works
- [Grant a connector](/kei/connectors/grant-a-connector): create a connector and grant access to a group
- [How Kei decides](/kei/reference/how-kei-decides): policy ordering and precedence
