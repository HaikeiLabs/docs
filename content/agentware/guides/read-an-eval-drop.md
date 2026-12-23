---
title: Read a drop in your evals
description: "Tell from the results whether a failed eval run points at the model, at your prompt, skill or tools, or at the setup."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [Catch skill regressions](/agentware/guides/catch-skill-regressions). When a run fails, the artifact for that profile tells you what changed:

- **One model dropped, the others did not.** The model or its server changed. Compare its `benchmark.md` with the last good run, then rerun the failed cases with `--case <id> --repeats 5` to see whether the failure is steady or occasional.
- **Every model dropped on the same cases.** The prompt, a skill or a tool description changed. Read the failure reasons: `invalid first call` means the agent picked a different tool or different arguments.
- **A run ended with exit code `2`.** Nothing was scored. The endpoint was unreachable, a variable was unset, or the suite did not load. Fix the setup before you read anything into the result.
