---
title: Read your eval results
description: "Where the Agentware eval runner writes its results, what each exit code means, and the flags for repeats and slow models."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). The results are in `./eval-out` as `benchmark.json` and `benchmark.md`, with each failed case and its reason. The exit code tells a script what happened:

| Exit code | Meaning |
| --- | --- |
| `0` | Every suite scored at or above the threshold. |
| `1` | A suite scored below the threshold. The results are written. |
| `2` | The run could not be completed or scored, for example because the endpoint did not answer. |

`--repeats 3` runs every case three times, which gives a steadier pass rate. `--timeout` sets the per-request timeout in seconds for a slow model.
