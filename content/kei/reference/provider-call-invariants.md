---
title: Provider call invariants
description: "Step 4, continued: the rules the provider call follows: the template never holds the credential, and the credential is injected after the allow."
type: read-and-use
product: kei
nav_group: Custom connectors
nav_order: 46
nav_parent: kei/reference/write-a-connector-tool-definition
---

# Provider call invariants

These hold for step 4 of the worked example in [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware), after you [build the provider call](/kei/reference/build-a-provider-call).

Key invariants:

- The **template never holds the credential**. The `auth` block describes
  placement only (`header`, `query`, `none`) — the value comes from the
  runtime's credential release.
- The credential is injected **after** the allow decision, per ADR-039.
- `BuildRequest` returns a `ProviderRequest` with the method, URL, headers
  (from `in: header` args), and body ready. No credential is present.

Next: [the full startup flow](/kei/reference/connector-startup-flow).
