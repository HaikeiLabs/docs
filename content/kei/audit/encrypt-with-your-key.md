---
title: Encrypt tool arguments with your key
description: "Create an age key, register it with Kei so new audit arguments are encrypted to it, and decrypt a record locally."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 61
nav_parent: kei/audit/encryption
---

# Encrypt tool arguments with your key

This is step 1 of [Audit tool-argument encryption](/kei/audit/encryption).

Encryption is off until the organization has registered at least one active customer key. Generate an age identity locally with `kei audit keys create`. By default, the CLI writes the private identity to `~/.config/kei/audit-identity.txt` with file mode `0600`; it uploads only the public key and does not print the private key. Register the printed `age1…` public key in **Settings → Audit encryption** with a name you will recognize.

Kei encrypts each new call's arguments to every active recipient. Keep the private identity backed up and protected: a record encrypted to a key can only be decrypted with that private identity. Disable a key when it should receive no new records. Disabling is permanent; the key remains listed so older records can identify their recipient. Disabling the last active customer key turns encryption off for new records. Older records retain their recipient key ids.

Use `kei audit keys list` to inspect registered keys and `kei audit keys disable` to disable a key. Decrypt a record locally with `kei audit decrypt --record ID --identity PATH`; choose an output file with `--out FILE`. The CLI writes to stdout only when explicitly requested with `--stdout`. The private key and decrypted arguments remain under customer control.

Next: [Manage audit encryption keys](/kei/audit/manage-encryption-keys).
