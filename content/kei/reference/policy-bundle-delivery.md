---
title: Policy bundle delivery
description: "The endpoint a Kei runtime fetches its policy bundle from, how often it refreshes, and when a bundle expires."
type: reference
product: kei
nav_group: How Kei works
nav_order: 81
nav_parent: kei/reference/how-policy-bundles-reach-a-runtime
---

# Policy bundle delivery

This page adds detail to [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime).

The catalog serves the bundle at:

```text
GET /api/v1/runtime/policy-bundles/current
```

`current` is the only bundle name. The request carries the runtime installation credential as a bearer token, and the catalog scopes the answer to that installation's organization and workspace. Revoked or inactive installations get no bundle.

`kei-proxy` keeps the bundle in its state directory, so it keeps deciding between fetches. It polls about once a minute and sends the digest it holds as `If-None-Match`; the catalog answers `304` when nothing has changed. A bundle is valid for 12 hours and is renewed at 6 hours. If a refresh fails, the runtime keeps enforcing the bundle it holds until that bundle expires. For the failure responses and log lines, see the runtime's [policy refresh](https://github.com/HaikeiLabs/kei-connector-runtime/blob/main/docs/policy-refresh.md) page. To check what a machine holds, run `kei-proxy policy show`.
