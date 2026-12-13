---
title: Add a database in the console
description: "Choose PostgreSQL, MySQL or Microsoft SQL Server from the connector gallery in the Kei console."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 60
---

# Add a database in the console

This is step 4 of [Set up a database connector](/kei/connectors/database-connectors). Each console step has the matching kei CLI command, so you can use either.

Open **Connectors** in the left navigation and choose **Add connector**. The **Databases** section lists the database providers the catalog offers. Choose **PostgreSQL** (also for Supabase), **MySQL**, or **Microsoft SQL Server**.

![Add a connector page with a Databases section listing PostgreSQL, MySQL, and Microsoft SQL Server](/assets/images/connector-setup/database-gallery.png)

CLI: pick the provider with `--provider postgres`, `--provider mysql`, or `--provider mssql`. To see which providers your kei release accepts:

```bash
kei connectors create --help
```

Next: [Fill in the database form](/kei/connectors/fill-in-the-database-form).
