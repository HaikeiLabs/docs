---
title: Create Snowflake access
description: "Create the read-only role, warehouse and service user that a Kei Snowflake connector signs in with."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 73
---

# Create Snowflake access

This page continues [Connect Snowflake (preview)](/kei/connectors/connect-snowflake), part of [Set up a database connector](/kei/connectors/database-connectors).

In Snowflake, create a read-only role, an X-Small warehouse that suspends itself, and a service user that signs in with the public key:

```sql
USE ROLE SYSADMIN;
CREATE WAREHOUSE KEI_WH
  WAREHOUSE_SIZE = 'XSMALL'
  AUTO_SUSPEND = 60
  AUTO_RESUME = TRUE
  INITIALLY_SUSPENDED = TRUE;

USE ROLE SECURITYADMIN;
CREATE ROLE KEI_READER;
GRANT USAGE ON WAREHOUSE KEI_WH TO ROLE KEI_READER;
GRANT USAGE ON DATABASE ANALYTICS TO ROLE KEI_READER;
GRANT USAGE ON SCHEMA ANALYTICS.REPORTING TO ROLE KEI_READER;
GRANT SELECT ON ALL TABLES IN SCHEMA ANALYTICS.REPORTING TO ROLE KEI_READER;
GRANT SELECT ON FUTURE TABLES IN SCHEMA ANALYTICS.REPORTING TO ROLE KEI_READER;

USE ROLE USERADMIN;
CREATE USER KEI_SVC
  TYPE = SERVICE
  DEFAULT_ROLE = KEI_READER
  DEFAULT_WAREHOUSE = KEI_WH
  RSA_PUBLIC_KEY = '<public key body without the BEGIN and END lines>';

USE ROLE SECURITYADMIN;
GRANT ROLE KEI_READER TO USER KEI_SVC;
```

- `TYPE = SERVICE` means the user cannot sign in with a password or through the browser.
- Grant `SELECT` only. Do not grant `OWNERSHIP`, `INSERT`, `UPDATE`, or `DELETE`.
- Check the key: `DESC USER KEI_SVC;` shows `RSA_PUBLIC_KEY_FP`, which equals `openssl rsa -pubin -in kei_svc_key.pub -outform DER | openssl dgst -sha256 -binary | base64` with a `SHA256:` prefix.

Next: [What the agent needs for Snowflake](/kei/connectors/snowflake-agent-inputs).
