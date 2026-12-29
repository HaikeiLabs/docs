---
title: Export the audit log
description: "Where Kei archives audit records for durable history, what they contain, and how long each copy is kept."
type: read-and-use
product: kei
nav_group: See what happened
nav_order: 22
nav_parent: kei/audit/logs
---

# Export the audit log

Use the export when you need older history than you see when you [read the audit log](/kei/audit/logs).

The console shows the last 30 days. For older history, open the **Audit logs** page (**Observability** in the sidebar), pick a workspace, and choose **Download full history**, then CSV or JSON. The download pulls that workspace's records from the S3 audit archive. You need to be an organization owner or admin.

The aggregator archives records to S3 under organization, workspace, installation, date, and record-kind partitions. Archived records contain redacted audit metadata, not provider payloads or customer content. The database retains recent records for one month, only through the archive watermark; S3 objects are retained indefinitely.

- **Audit records**: archived in batches by the aggregator to S3; database retention is one month and bounded by the archive watermark.
- **S3 audit archive**: objects are retained indefinitely.

Use NIST guidance to define your own review, access, retention, and disposal policy. Kei's audit fields can support that work, but the organization remains responsible for selecting and enforcing its retention schedule.
