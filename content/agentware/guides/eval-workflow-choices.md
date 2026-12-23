---
title: How the eval workflow is set up
description: "Why the eval workflow runs one job per model, one request at a time, with more repeats at night, and what happens on pull requests from forks."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). This is what each choice in [the GitHub Actions workflow](/agentware/guides/eval-workflow-model-matrix) does:

- **One job per profile.** A failing model fails its own check, named after the profile, so you can see which model regressed.
- **`fail-fast: false`.** The other models still run when one fails.
- **`max-parallel: 1` and `--jobs 1`.** One request in flight at a time, which keeps a shared or rate-limited endpoint from failing cases with 429 errors.
- **Three repeats at night, one on pull requests.** Pull requests get a quick answer; the nightly run gives the steadier pass rate you compare over time.
- **Results kept for every run.** `benchmark.md` in each artifact lists the failed cases and their reasons.

Pull requests from forks get no secrets, so their eval jobs fail with exit code `2` instead of scoring anything. Run the workflow from branches in your own repository, or skip the job for forks.
