---
title: How Kei checks a connector call
description: "What happens between an agent asking for a tool and the connector operation running or being denied."
type: reference
product: kei
nav_group: Reference
nav_order: 510
---

# How Kei checks a connector call

This page shows one protected call from start to finish. To install the runtime, see [Tenant-side connector runtime](/kei/runtime/tenant-runtime).

The diagram shows the request and decision boundary. The numbered steps below it provide the same flow for screen readers.

<div class="runtime-flow" role="group" aria-label="Protected connector request flow">
  <div class="runtime-flow-node"><strong>Agent</strong><span>Requests a tool operation</span></div>
  <span class="runtime-flow-arrow" aria-hidden="true">→</span>
  <div class="runtime-flow-node"><strong>Agentware SDK middleware</strong><span>Applies agent guardrails and sends the request for a policy check</span></div>
  <span class="runtime-flow-arrow" aria-hidden="true">→</span>
  <div class="runtime-flow-node runtime-flow-runtime"><strong>Tenant-side connector runtime</strong><span>Evaluates workspace ABAC policy locally</span>
    <div class="runtime-flow-attributes"><span>Subject</span><span>Resource</span><span>Operation</span><span>Context</span></div>
  </div>
</div>
<div class="runtime-flow-outcomes" aria-hidden="true">
  <div class="runtime-flow-allow"><strong>Permit</strong><span>Run the connector operation in your environment</span></div>
  <div class="runtime-flow-deny"><strong>Deny</strong><span>Stop before the provider call</span></div>
</div>

1. The agent invokes a tool through Agentware middleware.
2. The middleware sends the caller identity and requested tool, action, and resource to the tenant-side connector runtime.
3. The runtime checks subject, resource, operation, and relevant context against workspace policy.
4. If permitted, the runtime performs the connector operation locally. If denied, stale, or out of scope, it fails closed. Redacted decision metadata is available for audit.

The check follows the attribute-based access control (ABAC) model described in [NIST SP 800-162](https://csrc.nist.gov/pubs/sp/800/162/upd2/final): authorization evaluates attributes of the subject, resource, requested operation, and, where relevant, the environment.
