---
title: What it takes to leave Kei
description: "Export your policies and audit history, remove your runtimes, and ask for your organization to be deleted."
type: reference
product: kei
nav_group: How Kei works
nav_order: 102
nav_parent: kei/reference/sovereignty-posture
---

# What it takes to leave Kei

Knowing how to leave is part of your [sovereignty posture](/kei/reference/sovereignty-posture).

An organization owner or admin can download workspace policies from **Policies → Policies as JSON → Download**. The file is HuJSON. This is a read-only workspace snapshot; there is no CLI policy export command.

An organization owner or admin can download a workspace's audit history from the **Audit logs** page (**Observability** in the sidebar): choose **Download full history**, then CSV or JSON. The download pulls the workspace's records from the S3 audit archive; the console itself shows only the last 30 days. Export what you need before you ask us to delete your organization. If audit arguments were encrypted with your public key, the export contains ciphertext; only someone with the matching private key can decrypt it.

Delete each runtime installation in Kei to revoke its credential, then run `kei runtime service uninstall` on its machine to stop and remove the service. Uninstalling the service does not erase the runtime's local state or audit spool; remove local files separately if you no longer need them.

Before you ask us to delete your organization, export your policies and audit records and remove your runtimes. To delete your organization, [contact us](https://haikeilabs.com/team#contact).
