---
title: Set a shared credential
description: "Point a Kei connector to a secret in your secret manager, or connect one shared OAuth account for the whole organization."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 33
---

# Set a shared credential

This is step 2 of [Grant a connector](/kei/connectors/grant-a-connector), for a connector where one credential serves every user.

## Secret references (http\_api, skills\_repo) {#secret-references}

Store the secret in your secret manager, then reference it when creating the connector. The runtime resolves the reference at call time.

```bash
# The credential reference is set at creation time:
kei connectors create \
  --name crm \
  --provider http_api \
  --base-url https://crm.example.com \
  --methods GET \
  --paths "/api/leads,/api/leads/*" \
  --credential-ref kei/prod/crm/api-key
```

## Shared OAuth {#shared-oauth}

Open the connector in the console and complete the organization-wide OAuth consent. Use **Data Connections → Connect OAuth** (or **Reconnect OAuth** if consent has expired).

## Credential store scope {#credential-store-scope}

The organization credential store is the default for its workspaces. A workspace override takes precedence for that workspace. Removing the override returns the workspace to the organization default; disabling an override does not remove it.

Next: [Test a connector](/kei/connectors/test-a-connector).
