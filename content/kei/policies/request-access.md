---
title: Request access
description: "Find out what was denied, send an owner or admin what they need, and sync once access is granted."
type: read-and-use
product: kei
nav_group: Write policies
nav_order: 141
nav_parent: kei/policies/ask-for-access
---

# Request access

These are the steps you take in [Ask for access](/kei/policies/ask-for-access).

## Check what you need

When a call is denied, the audit log or coding agent output may indicate:

- Which policy matched and denied the call
- Which capability or tool was requested
- Which group (if any) would have the needed access

See [Why was this denied?](/kei/policies/why-was-this-denied) for help interpreting denials.

## Contact an owner or admin

Only organization owners and workspace admins can create policies and manage group membership. Reach out to them with:

- The specific operation you need (for example, `shell:git push` or `capability:pull_request.read`)
- The workspace you are working in
- Why you need access

## Sync your coding agent

After the policy change, run `kei harness sync` on your machine to pick up updated permissions:

```bash
kei harness sync
```

The sync writes the latest policy bundle into your desktop coding agent's native settings.
