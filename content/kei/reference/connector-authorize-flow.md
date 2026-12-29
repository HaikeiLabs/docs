---
title: The authorize flow
description: "The sequence for one tool call that Kei checks: the agent asks kei-proxy, builds the provider call after an allow, and Kei receives digests only."
type: reference
product: kei
nav_group: Custom connectors
nav_order: 83
nav_parent: kei/reference/agentware-connector-engine
---

# The authorize flow

This is how [the decision-only runtime](/kei/reference/decision-only-runtime) handles one call, from [Contracts, Agentware, and how to build a custom connector](/kei/reference/contracts-vs-agentware).

## The authorize flow

```mermaid
sequenceDiagram
    participant H as Agent (agentware)
    participant R as kei-proxy (runtime)
    participant C as Kei control plane
    participant P as Provider API

    H->>R: POST /v1/authorize (tool, user, args-digest)
    R->>R: Evaluate local policy bundle
    alt allow
        R->>H: {decision: allow, credential_hint, ...}
        H->>H: BuildRequest from template + args
        H->>H: Inject released credential
        H->>P: Provider call (credential in header)
        P->>H: Response
    else deny
        R->>H: {decision: deny, reason_code, hint}
    end
    R->>C: Audit event (digests only)
```

The runtime evaluates policy **locally** — it caches the signed, versioned
policy bundle and never calls the control plane for the hot-path decision.
Only credential release and audit upload are online operations.
