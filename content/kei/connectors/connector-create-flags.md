---
title: Connector create flags
description: "The main flags of kei connectors create: provider, template, credential reference and HTTP API limits."
type: make-and-maintain
product: kei
validated: 2026-10-22
validated_with: kei v0.2.10
nav_group: Connect data
nav_order: 31
---

# Connector create flags

The main flags of `kei connectors create`, used in step 1 of [Grant a connector](/kei/connectors/grant-a-connector). Run `kei connectors create --help` for the list your kei release accepts.

| Flag | Purpose |
| ---- | ------- |
| `--name` | Connector name (letters, digits, and `. _ : / -`). Becomes the default display name and slug. |
| `--provider` | Built-in provider: `gmail`, `google_drive`, `linear`, `github`, `tito`, `skills_repo`, `crm`, or `http_api` |
| `--template` | Catalog template ID for an MCP server connector |
| `--label` | Display label for a template-based connector |
| `--credential-ref` | Reference to the credential in your secret manager (for `http_api` and skills\_repo) |
| `--base-url` | HTTPS base URL for `http_api` connectors |
| `--methods` | Allowed HTTP methods for `http_api` (GET, HEAD, POST, PATCH) |
| `--paths` | Allowed path patterns for `http_api` (a trailing `*` matches a prefix) |
| `--no-default-access` | Skip the default admin allow policy |
