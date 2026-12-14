---
title: Connect Snowflake (preview)
description: "Prepare key-pair authentication for the Kei Snowflake connector, which is in preview."
type: read-and-use
product: kei
nav_group: Connect data
nav_order: 72
---

# Connect Snowflake (preview)

Snowflake does not use the connection string from [Set up a database connector](/kei/connectors/database-connectors).

> **Preview.** The Snowflake connector template ships with a catalog update that is in review. Until it is live, you cannot create a Snowflake connector. You can prepare the Snowflake side now.

Snowflake uses key-pair authentication against the [Snowflake SQL API v2](https://docs.snowflake.com/en/developer-guide/sql-api/index), not a DSN. Kei keeps the service user's private key in your secret store. On allow, the runtime releases the key to the agent, and the agent mints a short-lived JWT and calls Snowflake itself. The private key never reaches Kei.

## Generate the key pair {#generate-the-key-pair}

The Agentware helper does not accept passphrase-protected keys, so create an unencrypted PKCS#8 key and move it straight into your secret manager:

```sh
openssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -nocrypt -out kei_svc_key.p8
openssl rsa -in kei_svc_key.p8 -pubout -out kei_svc_key.pub
```

Store `kei_svc_key.p8` in your secret manager, then delete the local file. Keys must be RSA with at least 2048 bits.

Next: [Create Snowflake access](/kei/connectors/create-snowflake-access).
