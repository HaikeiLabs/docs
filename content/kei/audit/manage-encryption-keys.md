---
title: Manage audit encryption keys
description: "Review, disable and rotate the keys that encrypt Kei audit arguments, and see what Kei escrow does."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 62
nav_parent: kei/audit/encryption
---

# Manage audit encryption keys

These are steps 2 and 3 of [Audit tool-argument encryption](/kei/audit/encryption).

## Review or disable a key

Open **Settings → Audit encryption** to register a public key, review active and disabled keys, or disable an active key. The browser checks that a key starts with `age1`; the catalog validates that it parses as an age X25519 recipient. Never paste a private identity into the console. See [Read the audit log](/kei/audit/logs) for record fields and retention.

The console uses `GET` and `POST /api/v1/organizations/{org}/audit-encryption-keys` to list and register keys, `GET /api/v1/organizations/{org}/audit-encryption-keys/{id}` to read a key, and `POST /api/v1/organizations/{org}/audit-encryption-keys/{id}:disable` to disable one. Escrow uses `GET` and `PATCH /api/v1/organizations/{org}/settings`. The runtime retrieves recipient public keys from `GET /api/v1/runtime/audit-encryption-recipients` using its installation token.

## Rotate a key

Create and register the replacement key before disabling the old key. Records are encrypted to all active recipients when they are written, so records written during the overlap can name both keys. After the old key is disabled, new records use the remaining active key recipients. Records written before rotation stay encrypted to their original key ids; decrypt them with the corresponding old private key. Disabling a key does not re-encrypt past records, so keep the old private identity protected for as long as those records need to remain readable.

## Kei escrow

Escrow is off by default and can only be enabled while at least one active customer key exists. When enabled, Kei adds its escrow recipient alongside customer recipients; the private key is held by Kei in KMS-wrapped form. Escrow decryption is a later capability and is not available from the console.
