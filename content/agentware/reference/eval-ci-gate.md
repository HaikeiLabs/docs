---
title: The Haikei eval CI gate
description: "Which evals run on a pull request and at night in HaikeiLabs repositories, the score each suite needs, and how long cases are handled."
type: reference
product: agentware
nav_order: 6
nav_group: Reference
---

Part of [How Haikei evals work](/agentware/reference/how-haikei-evals-work). Each repository carries a copy of the same workflow template.

- **On a pull request:** the suites the pull request changes, once per case, a 30-minute job limit. The gate fails when a suite scores below 90% per model in the skills repo (95% in the Agentware repo). A sticky comment holds the suite-by-model table.
- **Nightly at 09:00 UTC:** every suite, 3 repeats per case, a 110-minute job limit. That averaged sweep is the record. A failing sweep opens or updates a nightly-issue; a passing one closes it.
- **The grader is pinned** to a commit, so a pull request can change its suites but not the code that grades them.
- **While a pull request carries the `evals:tuning` label, nothing runs** and the gate fails until the label is removed. Remove it only when the suite reaches the local bar on both models at 3 repeats.
- **A model server that does not answer is "models unreachable", never a score.**

Suites are split into shards so each job fits its timeout. The jobs run on self-hosted runner scale sets in the Kei cluster, on a runner image built from kei `infra/images/agent-evals-runner`: node, python with uv, opencode 1.18.32.

## Long cases

Cases marked with a `long` flag will run nightly only; a pull request opts in with the `evals:long` label. This is being added; until it lands, pull requests run long cases too.
