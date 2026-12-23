---
title: Run an eval suite from Pi
description: "Ask Pi to run an exported eval suite and explain the cases that fail, and allow the command in a workspace that Kei protects."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). Pi can run the suite for you and help with the cases that fail. Put the three files in your project, then ask Pi to run the command from the export's `README.md`, read `eval-out/benchmark.md`, and explain each failed case.

Two things to know:

- **The suite tests your prompt, tools and model, not Pi.** The runner plays each case with its own tool loop and stand-in tool results. Pi only starts it and reads the results.
- **Kei sees the command.** With the `kei-lime-pi` extension installed, Pi's `bash` call to `uvx` is checked like any other. If your workspace has a policy that denies it, ask an administrator for a `shell:uvx` allow. See [Set up your coding agent](/kei/connect-your-harness/harness-setup).
