---
title: Run evals with a Kei model profile
description: "Run an exported eval suite on the model your agent already uses in Kei, so there is no endpoint to configure twice."
type: read-and-use
product: agentware
nav_group: Guides
---

Part of [How to run exported evals](/agentware/guides/run-exported-evals). If your agent's model is set in Kei, the runner can use the same model profile instead of an endpoint you configure. Add a profile with `backend: kei`:

```yaml
profiles:
  team-model:
    backend: kei
    kei_model_profile: your-kei-profile-name
    concurrency: 1
    temperature: 0
```

The runner asks `kei-proxy serve` for the profile's endpoint and model over its local socket, so run it on a machine with a Kei runtime and set `KEI_RUNTIME_SOCKET_PATH` to the daemon's socket and `KEI_RUNTIME_TOKEN` from your secret store. If the profile's provider key is kept in your cloud's secret store, install the matching extra, for example `haikeilabs-agentware[evals,aws]`. Then pass `--model-profile team-model`. Any lookup failure stops the run with exit code `2` instead of scoring it. See [Choose a model for your agent](/kei/runtime/model-profiles).
