---
title: Fix a runtime container
description: "Fix a kei-proxy container that fails with \"certificate signed by unknown authority\": install the CA bundle and check it."
type: read-and-use
product: kei
nav_group: Troubleshooting
nav_order: 22
nav_parent: kei/get-started/fix-runtime-status
---

# Fix a runtime container

Part of [Troubleshoot setup](/kei/get-started/troubleshooting). To install, see [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

## "Certificate signed by unknown authority" {#certificate-error}

`kei-proxy runtime bootstrap` fails, so the agent or server that should start after it never starts:

```text
tls: failed to verify certificate: x509: certificate signed by unknown authority
```

## Install the CA bundle

`node:22-slim` and other Debian `*-slim` images do not include `ca-certificates`, and `kei-proxy` checks server certificates against the system CA bundle. Install it in the **final** stage of the Dockerfile, where `kei-proxy` runs. An earlier build stage does not help:

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
```

`kei-proxy` 0.1.10 and later falls back to built-in root certificates. Install the package anyway: custom or enterprise CAs, such as a TLS-inspecting proxy's, are only trusted through the system store.

## Check the fix {#check-the-fix}

1. Rebuild the image. Run `docker run --rm --entrypoint ls <image> /etc/ssl/certs/ca-certificates.crt`: it prints the file path.
2. Start the container. Bootstrap should finish without the `x509` error.
3. In the console, open **Agents**, then **Installations** for the agent. The installation should show status `active` and a recent heartbeat.
