---
title: How Kei checks a connector call
description: "What happens between an agent asking for a tool and calling the data source, or being denied."
type: reference
product: kei
nav_group: Runtime
nav_order: 44
nav_parent: kei/runtime/tenant-runtime
---

# How Kei checks a connector call

This page shows one protected call from start to finish. To install the runtime, see [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

1. The agent invokes a tool through Agentware middleware.
2. The middleware sends the caller identity and requested tool, action, and resource to the runtime (`kei-proxy`) for a decision.
3. The runtime checks subject, resource, operation, and relevant context against workspace policy.
4. If the call is allowed, `kei-proxy` releases the credential when the connector needs one, and the agent or its tool calls the data source directly. The request and the response never pass through `kei-proxy`.
5. If the call is denied, stale, or out of scope, it fails closed and the data source is never called.

Redacted decision metadata is available for audit.

The check follows the attribute-based access control (ABAC) model described in [NIST SP 800-162](https://csrc.nist.gov/pubs/sp/800/162/upd2/final): authorization evaluates attributes of the subject, resource, requested operation, and, where relevant, the environment.
