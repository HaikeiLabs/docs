---
title: HTTP API connectors
description: "Use the http_api connector kind to let agents call a private or homegrown REST API, and the options that limit it."
type: reference
product: kei
nav_group: Connect data
nav_order: 81
---

# HTTP API connectors

This is the generic REST API kind from [Connectors, explained](/kei/connectors/connectors-explained).

The `http_api` kind is for any homegrown, private, or non-standard HTTP API. It wraps a REST endpoint with protected access: you configure a base URL, allowed HTTP methods, path patterns, and query parameters. Kei decides whether each call is allowed; on allow, the agent calls the API itself.

> **Feature flag.** Connectors are shipped behind a feature flag and are not generally available yet.

Use `http_api` when:

- Your organization has an internal CRM, billing, or inventory API.
- A vendor offers a REST API but no Kei connector template exists yet.
- You need to expose a read-only or write-only endpoint to agents.

Configuration options include:

| Field | What it controls |
| ----- | ---------------- |
| `--base-url` | The HTTPS base URL of the API |
| `--methods` | Allowed HTTP methods (`GET`, `HEAD`, `POST`, `PATCH`) |
| `--paths` | Allowed path patterns relative to the base URL (a trailing `*` matches a prefix) |
| `--query` | Allowlisted query parameter names |
| `--auth-header` | Header the agent sends the API key in (default `Authorization`) |
| `--auth-scheme` | Scheme before the key (default `Bearer` for Authorization) |
| `--credential-ref` | Reference to the API key in your secret manager |

On allow, `kei-proxy` releases the API key, and the agent sends it as an HTTP header on each request. The header name and value are redacted from audit logs.

To create one, see [Create a connector with the CLI](/kei/connectors/create-a-connector).
