---
title: Read the audit log
description: "Review Kei decision and admin records in the audit log: what each record holds, what is redacted, and how to search and filter it."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 10
---

# Read the audit log

Kei records decision and administration metadata to support review and incident investigation. The audit model is designed around NIST audit and accountability guidance; this describes product behavior and does not claim a compliance certification. See [NIST SP 800-53, Audit and Accountability controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) and the [NIST log management guide, SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final).

## Review recent activity

Open **Audit Logs** in the web app to review recent decision records and administrative events. Search the retrieved activity by action or resource, filter decision records to permit or deny, and choose the page size (25 by default, up to 200). The live database view is a short-term recent-activity window (about 30 minutes); use the durable export for investigations that need older history. The UI reads the current recent slice rather than downloading the full audit archive.

## Look up a detail {#details}

- [What the audit log records](/kei/audit/what-the-audit-log-records) {#what-is-recorded}: the fields of a decision record, what is redacted, and runtime heartbeats
- [Encrypted and digest-only arguments](/kei/audit/what-the-audit-log-records#encrypted-and-digest-only-arguments) {#encrypted-and-digest-only-arguments}: how call arguments appear
- [Export the audit log](/kei/audit/export-the-audit-log) {#export-and-retention}: the S3 archive, and how long records are kept
- [Why was this denied?](/kei/policies/why-was-this-denied): trace one denial to its policy
