---
title: What the audit log records
description: "The fields in a Kei audit record, what is redacted, and how encrypted and digest-only arguments appear."
type: reference
product: kei
nav_group: See what happened
nav_order: 21
nav_parent: kei/audit/logs
---

# What the audit log records

This page describes the records you see when you [read the audit log](/kei/audit/logs).

## Decision and administrative records

Decision records include the invoking subject, delegation span, tool name, resource identifiers, policy decision, and an arguments digest. Administrative events record actions and resource metadata. Agentware middleware and the tenant-side connector runtime redact records: raw credentials, provider request/response payloads, and customer documents must remain out of control-plane audit logs.

Runtime heartbeat is operational health metadata, separate from a protected tool-call decision. The audit-log aggregator derives runtime installation connectivity from heartbeat audit records. The **Runtime installations** card shows connected, unknown, never seen, or suspended state, and its **Logs** view reads lifecycle, connectivity, decision, and event records through the Logs API. A stale or absent heartbeat does not authorize an operation; policy decisions remain fail-closed. See [Tenant-side connector runtime](/kei/runtime/tenant-runtime) for bootstrap and heartbeat commands.

## Encrypted and digest-only arguments

When an organization has an active customer key, call arguments and payloads are encrypted to its active recipients. With no active key, the runtime stores no arguments and records only a keyed digest. Audit rows show **Encrypted** with recipient key ids or **Digest only**. The tool or skill name, decision, actor and runtime ids, timestamps, outcome, digest, and key ids stay plaintext and queryable in either state. The console does not decrypt arguments. See [Audit tool-argument encryption](/kei/audit/encryption) to register customer keys and decrypt records locally with the administrator CLI.
