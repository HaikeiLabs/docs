---
title: When a new tool is ready
description: "Why a newly registered tool is denied until the next policy bundle lists it, and how session identities reach the runtime."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 26
nav_parent: agentware/build/runtime-setup
---

This is part of step 4 of [Set up a local Kei runtime for an Agentware SDK agent](/agentware/build/runtime-setup), after you register tools. A registered tool does not become authorizable immediately. The runtime's policy refresher polls the control plane for a new bundle (the catalog sends a `refresh.poll_interval_seconds` of 60; the runtime clamps it to 30–300 seconds, with jitter), and the tool is authorized only once the active bundle lists it. Until then, authorize calls for the tool are denied; against kei-proxy v0.3.0 or later with a v2 bundle, for example, with `reason_code: preflight_required`.

Session-based SDK flows open a session with `PUT /v1/session` for a `(source, external_id)` pair. If that pair is not a linked identity in the active bundle, the call is denied with `reason_code: subject_unlinked`. Once the person is linked to the installation, the identity reaches the runtime with the next bundle refresh.

Next: [allow one tool and deny another](/agentware/build/test-an-allow-and-a-deny).
