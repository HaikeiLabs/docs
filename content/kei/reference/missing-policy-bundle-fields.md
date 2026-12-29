---
title: Missing policy bundle fields
description: "Why an older Kei runtime gets a policy bundle without the newest fields, and how to receive them."
type: read-and-use
product: kei
nav_group: How Kei works
nav_order: 82
nav_parent: kei/reference/how-policy-bundles-reach-a-runtime
---

# Missing policy bundle fields

This page adds detail to [How policy bundles reach a runtime](/kei/reference/how-policy-bundles-reach-a-runtime).

A runtime checks every bundle against a closed schema: a field it does not know is an error, and it rejects the whole bundle. If the catalog sent a new field to an older runtime, that runtime would stop receiving policy.

So the catalog adds a new field only for runtimes that accept it. For each such field it keeps the first runtime release that understands it, and compares that with the version the installation last reported in its heartbeat. An operator switch can also turn a field off for everyone. An installation that has not reported a version gets the oldest shape of the bundle.

What this means for you:

- An older runtime keeps working with the bundle shape it understands.
- If a field is absent, the runtime uses its built-in behavior for that feature. Nothing is broken.
- To receive a newer field, update `kei-proxy` and let it send a heartbeat.

For an example, see the [planned agent kind registry](/kei/reference/planned-agent-kind-registry).
