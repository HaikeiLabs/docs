---
title: Use Agentware as a team
description: "Set up runtime installations and credentials for developer machines, staging, production and CI when a team builds with Agentware."
type: read-and-use
product: agentware
nav_group: Add permissions and audit
nav_order: 44
nav_parent: agentware/build/policy-and-audit
---

Part of [Policy and audit for Agentware SDK agents](/agentware/build/policy-and-audit). Give each environment its own runtime installation and credential.

## Developer machines

Use one runtime installation per developer environment. Each developer links their own external identity and uses their own runtime credential, supplied to the agent through the environment or a secret manager. Keep separate socket paths and credentials for separate local environments. Do not share one developer's credential across the team.

## Staging and production

Use a distinct installation for each deployed environment, such as staging and production. Inject that environment's runtime credential at process start from its secret manager. Keep the credential out of manifests, source control, command-line arguments, and logs.

## CI

Use a dedicated agent profile for CI instead of a developer identity. Bind the CI runtime installation and its credential to the CI environment, and keep policy scoped to the operations that the pipeline needs. The profile describes the agent; each human-triggered run should still retain the initiating user's identity where the agent provides one. Do not use CI credentials for local development.
