---
title: What an eval export contains
description: "The three files the Playground eval builder exports, what each one is for, and how to open a suite in the builder again."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). In the eval builder, select **Download as test file (.json)** to open the export panel. It shows three files, each with **Copy** and **Download**. Put all three in one folder.

| File | What it is |
| --- | --- |
| `suite.json` | The suite: schema `agentware.eval-suite.v1`, the system prompt, the tools and your cases. |
| `model-profiles.yaml` | One model profile, `my-model`, for you to point at your model. |
| `README.md` | The run command and what the result means. |

To edit the suite in the builder again later, paste `suite.json` into **Load a saved suite** in the same panel.
