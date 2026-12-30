---
id: read-the-exit-code
title: "Pass, fail, or no evidence"
description: "Read an eval gate exit code to decide what happens to a release."
lede: "The gate ends with one number that says what to do next."
---

The exit code tells the next person what happened. **0** means every scored profile met its threshold. **1** means at least one fell short: you have an answer to investigate.

**2** means a profile was blocked, or no profile ran. A model server that doesn't answer gives you no evidence about the model, so it is never a 0% score. Haikei's own gate reports it as "models unreachable". Get the missing results before you judge that run.

```python title="exit codes"
gate({"profiles": {"local": {"status": "scored", "passed": True}}}, "pr")
# (0, '[pr] pass: every profile at or above its threshold')
gate({"profiles": {"local": {"status": "scored", "passed": False}}}, "pr")
# (1, '[pr] below threshold: local')
gate({"profiles": {"local": {"status": "blocked"}}}, "pr")
# (2, '[pr] blocked: model endpoint did not answer for: local (not scored)')
```

To put this gate in your own repository, copy the [example GitHub Actions workflow](/agentware/guides/run-evals-in-ci#the-workflow). It runs your exported suite on each pull request with a 90% bar.
