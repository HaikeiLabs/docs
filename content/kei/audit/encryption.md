---
title: Audit tool-argument encryption
nav_title: Encrypt tool arguments
description: "Encrypt audit tool-call arguments with age and keys you hold. Kei stores no private key and never decrypts the arguments."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 30
---

# Audit tool-argument encryption

Audit-args encryption protects the content of the tool calls Kei checks with age encryption and customer-held X25519 keys. It is opt-in for each organization. Kei stores no customer private key, and the console never decrypts audit arguments.

## What is encrypted

Only the content of the call (tool/skill invocation arguments and payload: code body, script, prompt text passed to a skill) is encrypted. The tool/skill name, the decision (permit/deny/ask), the coding agent, agent and installation ids, timestamps, outcome/exit code, `args_digest`, and key ids are never encrypted; they stay plaintext and queryable.

The record list can therefore be searched by tool name and decision while argument content remains protected. The console displays whether each record is encrypted to one or more key ids or is digest-only. It does not display ciphertext or offer decryption.

## Digest-only records

When no active customer key exists, the runtime does not store arguments or payloads. The record carries an `args_digest` and `digest_key_id` only. The digest has the form `hmac-sha256:` followed by a hex HMAC-SHA-256 value over the canonical arguments JSON. It groups repeated calls and cannot be reversed. The digest key is per organization, held by Kei, and KMS-wrapped.

## Set it up {#set-it-up}

1. [Create and register your key](/kei/audit/encrypt-with-your-key) {#opt-in-with-a-customer-key}.
2. [Review, disable](/kei/audit/manage-encryption-keys) {#manage-keys} or [rotate keys](/kei/audit/manage-encryption-keys#rotate-a-key) {#rotate-a-key} when you need to.
3. Decide whether to turn on [Kei escrow](/kei/audit/manage-encryption-keys#kei-escrow) {#kei-escrow}. It is off by default.
